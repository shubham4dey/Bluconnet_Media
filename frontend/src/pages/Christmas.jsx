/**
 * Christmas Landing Page  (file/component/route same: BlackFriday -> /blackfriday)
 * ---------------------------------------------------------
 * Theme: ultra-premium red + white + gold Christmas, 3D-style art.
 *
 * Flow:
 *  1. Hero   - fairy-light garland, swinging baubles, premium animated Santa
 *              (waves, blinks, nods, laughs "ho ho ho", click = hop + new greeting),
 *              Christmas trees, flying sleigh, shining title
 *  2. Gifts  - 5 glossy 3D gift boxes. Click -> shake, lid pops, sparkles, offer card flips in.
 *  3. Form   - Claim Your Free Blueprint (BlueprintForm) on a bright festive panel
 *              (NO black) with Santa peeking over the top edge and waving.
 *  4. A Season of Giving
 *  5. Terms & Conditions (Christmas-styled modal, opens from the form + footer)
 *  6. Per-gift OFFER modal: har unlocked gift card par click -> us gift ka apna offer,
 *     eligibility, inclusions aur offer-specific T&C. "Claim This Gift" -> form par scroll,
 *     selected gift form ke saath (BlueprintForm `gift` prop) submit hota hai.
 *
 * Form submits to POST /api/lead (reCAPTCHA action "lead") via BlueprintForm.
 * NEW: "Which service are you looking for?" dropdown (12 services, grouped like the
 *      Digital Services menu). Selected value is passed to <BlueprintForm service={...} />
 *      and is required before the form can be submitted.
 *
 * NOTE: ye file `src/pages/` me maani gayi hai. Agar aapki file
 * `src/components/` me hai to import ye kar dena:
 *   "../components/BlueprintForm" -> "./BlueprintForm"
 */

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaArrowRight,
  FaBullhorn,
  FaChartLine,
  FaCheck,
  FaChevronDown,
  FaGift,
  FaLayerGroup,
  FaTimes,
} from "react-icons/fa";
import BlueprintForm from "../components/BlueprintForm";
import useNavbarHeight from "../utils/useNavbarHeight";

const GOLD = "#f5bd55";

/* deterministic snow / confetti (no Math.random -> no flicker on re-render) */
const FLAKES = Array.from({ length: 52 }, (_, i) => ({
  left: (i * 29 + 7) % 100,
  size: 2 + (i % 4),
  dur: 9 + (i % 6) * 2.2,
  delay: -((i * 2.3) % 14),
  opacity: 0.4 + (i % 5) * 0.12,
}));

const CONFETTI = Array.from({ length: 56 }, (_, i) => ({
  left: (i * 53 + 5) % 100,
  delay: (i % 9) * 0.12,
  dur: 2.4 + (i % 5) * 0.5,
  color: ["#f5bd55", "#ffffff", "#2fa365", "#ff5a47"][i % 4],
  rot: (i * 47) % 360,
  w: 6 + (i % 3) * 3,
}));

const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  const d = 70 + (i % 3) * 28;
  return {
    x: Math.cos(a) * d,
    y: Math.sin(a) * d,
    c: ["#f5bd55", "#ffffff", "#fff2c2", "#2fa365"][i % 4],
    s: 5 + (i % 3) * 2,
  };
});

/* golden bokeh lights floating in the hero */
const BOKEH = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37 + 6) % 100,
  top: 6 + ((i * 53) % 78),
  size: 16 + (i % 4) * 14,
  dur: 6 + (i % 5) * 1.6,
  delay: -(i * 0.9),
  color: i % 3 === 0 ? "rgba(255,255,255,0.55)" : "rgba(255,214,120,0.6)",
}));

/* hanging 3D baubles (hero ke upar) */
const ORNAMENTS = [
  { left: "2%", drop: 74, size: 54, c: ["#fff0b3", "#c8871a"], delay: 0, hide: false },
  { left: "10%", drop: 124, size: 44, c: ["#4fd48f", "#0a4a2b"], delay: -1.2, hide: true },
  { left: "19%", drop: 60, size: 40, c: ["#ffffff", "#9aa3ad"], delay: -2.1, hide: true },
  { left: "78%", drop: 64, size: 42, c: ["#ffffff", "#9aa3ad"], delay: -0.6, hide: true },
  { left: "86%", drop: 130, size: 46, c: ["#fff0b3", "#c8871a"], delay: -1.7, hide: true },
  { left: "93%", drop: 78, size: 54, c: ["#4fd48f", "#0a4a2b"], delay: -2.6, hide: false },
];

/* fairy-light garland (swags with bulbs) */
const SWAG_W = 150;
const SWAG_N = 8;
const GARLAND_PATH = `M0 4 ${Array.from(
  { length: SWAG_N },
  (_, i) => `Q${i * SWAG_W + SWAG_W / 2} 52 ${(i + 1) * SWAG_W} 4`
).join(" ")}`;
const BULB_COLORS = ["#ff5a47", "#ffe08a", "#4fd48f", "#ffffff", "#ff8fa3"];
const BULBS = Array.from({ length: SWAG_N * 3 }, (_, k) => {
  const i = Math.floor(k / 3);
  const t = [0.2, 0.5, 0.8][k % 3];
  return {
    x: i * SWAG_W + SWAG_W * t,
    y: 4 * (1 - t) * (1 - t) + 2 * 52 * t * (1 - t) + 4 * t * t,
    c: BULB_COLORS[k % 5],
    tw: ["xm-tw-a", "xm-tw-b", "xm-tw-c"][k % 3],
  };
});

/* services dropdown (same groups as the Digital Services menu) */
const SERVICE_GROUPS = [
  {
    label: "Marketing Services",
    Icon: FaBullhorn,
    items: ["Email Marketing", "Lead Generation", "Content Marketing", "Affiliate Marketing"],
  },
  {
    label: "Web & Social Services",
    Icon: FaLayerGroup,
    items: ["HTML & WEB App", "Social Media Marketing", "Web Design & Development", "SEO Marketing"],
  },
  {
    label: "Business Growth Services",
    Icon: FaChartLine,
    items: ["E-Commerce Marketing", "CRM & Graphic Designing", "Data Analytics & Research", "Mobile Marketing"],
  },
];

/* Terms & Conditions content */
const TERMS = [
  {
    title: "Offer Overview",
    text: "Bluconnet Media is running a special Christmas Gift Offer for eligible visitors to its website. By participating in or claiming this offer, visitors agree to the following Terms & Conditions.",
  },
  {
    title: "Eligibility",
    points: [
      "The offer is available to eligible visitors who access the promotional landing page.",
      "Participants must provide accurate and valid information wherever required.",
      "Bluconnet Media reserves the right to verify eligibility before approving any gift or reward.",
      "The offer is not available for fraudulent, duplicate, or misleading submissions.",
    ],
  },
  {
    title: "Offer Validity",
    points: [
      "This is a limited-period Christmas promotional offer.",
      "The offer is valid only during the promotional period specified on the landing page.",
      "Bluconnet Media reserves the right to modify, extend, or withdraw the offer at its discretion.",
    ],
  },
  {
    title: "Gift & Redemption",
    points: [
      "Gifts are subject to availability and the specific conditions mentioned on the promotional landing page.",
      "Each eligible participant may claim the offer only once, unless otherwise stated.",
      "Gifts are non-transferable and cannot be exchanged for cash or alternative monetary compensation.",
      "Any additional requirements for claiming the gift will be communicated by Bluconnet Media.",
    ],
  },
  {
    title: "Limitations",
    points: [
      "Bluconnet Media reserves the right to reject entries that do not meet the eligibility criteria.",
      "The offer cannot be combined with other promotional offers unless explicitly stated.",
      "Bluconnet Media is not responsible for technical issues, incomplete submissions, or delays beyond its reasonable control.",
    ],
  },
  {
    title: "Changes & Cancellation",
    text: "Bluconnet Media reserves the right to amend, suspend, or cancel this promotion at any time where necessary, without prior notice, subject to applicable laws and regulations.",
  },
  {
    title: "Privacy & Data Protection",
    text: "Any personal information submitted while participating in this offer will be handled in accordance with Bluconnet Media's Privacy Policy. Information will be used only for the purposes disclosed during submission and other permitted purposes.",
  },
  {
    title: "Acceptance of Terms",
    text: "By participating in this Christmas Special Gift Offer, visitors acknowledge that they have read, understood, and agreed to these Terms & Conditions.",
  },
];

const HO_MSGS = [
  "Ho ho ho! Merry Christmas!",
  "Hi there! Go on, pick a gift.",
  "Ho ho ho! You're on my nice list!",
];

/* =========================================================
   STYLES
   ========================================================= */

const pageCss = `
  @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&display=swap');

  .xm-display { font-family: 'Oswald', 'Bebas Neue', Impact, 'Arial Narrow', sans-serif; }

  @keyframes xmPulseGlow { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
  @keyframes xmFloat     { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
  @keyframes xmSnowFall  { 0% { transform: translate3d(0,-5vh,0); } 100% { transform: translate3d(26px,105vh,0); } }
  @keyframes xmHint      { 0%, 100% { opacity: .6; transform: scale(1); } 50% { opacity: 1; transform: scale(1.06); } }
  @keyframes xmRing      { 0% { transform: scale(.85); opacity: .75; } 100% { transform: scale(1.4); opacity: 0; } }
  @keyframes xmSwing     { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
  @keyframes xmTwinkle   { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }
  @keyframes xmStarGlow  { 0%, 100% { opacity: .5; transform: scale(1); } 50% { opacity: 1; transform: scale(1.12); } }
  @keyframes xmSpin      { to { transform: rotate(360deg); } }
  @keyframes xmBokeh     { 0%, 100% { transform: translateY(0) scale(1); opacity: .15; } 50% { transform: translateY(-46px) scale(1.15); opacity: .65; } }
  @keyframes xmShine     { 0% { background-position: 130% 0, 0 0; } 60%, 100% { background-position: -30% 0, 0 0; } }

  /* ---- Santa ---- */
  @keyframes xmWave   { 0%, 100% { transform: rotate(14deg); } 50% { transform: rotate(-24deg); } }
  @keyframes xmWrist  { from { transform: rotate(-10deg); } to { transform: rotate(10deg); } }
  @keyframes xmNod    { 0%, 100% { transform: rotate(-1.6deg) translateY(0); } 50% { transform: rotate(2.2deg) translateY(1.5px); } }
  @keyframes xmBlink  { 0%, 91%, 100% { transform: scaleY(1); } 94% { transform: scaleY(.08); } }
  @keyframes xmMouth  { 0%, 100% { transform: scaleY(.4); } 25% { transform: scaleY(1.2); } 50% { transform: scaleY(.5); } 75% { transform: scaleY(1.2); } }
  @keyframes xmPom    { from { transform: rotate(-11deg); } to { transform: rotate(11deg); } }
  @keyframes xmBreath { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(1.012, 1.02); } }
  @keyframes xmBrow   { 0%, 40%, 60%, 100% { transform: translateY(0); } 50% { transform: translateY(-2.5px); } }
  @keyframes xmHi     { 0%, 100% { opacity: 0; transform: translateY(8px) scale(.6) rotate(-8deg); }
                        15%, 70% { opacity: 1; transform: translateY(0) scale(1) rotate(-8deg); } }

  .xm-pulse { animation: xmPulseGlow 2.6s ease-in-out infinite; }
  .xm-float { animation: xmFloat 5s ease-in-out infinite; }
  .xm-hint  { animation: xmHint 1.8s ease-in-out infinite; }
  .xm-ring  { animation: xmRing 2.2s ease-out infinite; }
  .xm-swing { transform-origin: 50% 0; animation: xmSwing 3.6s ease-in-out infinite alternate; }
  .xm-tw-a  { animation: xmTwinkle 1.8s ease-in-out infinite; }
  .xm-tw-b  { animation: xmTwinkle 1.8s ease-in-out infinite .9s; }
  .xm-tw-c  { animation: xmTwinkle 2.4s ease-in-out infinite .4s; }
  .xm-star-glow { animation: xmStarGlow 3s ease-in-out infinite; transform-origin: 200px 40px; }
  .xm-spin  { animation: xmSpin 60s linear infinite; }
  .xm-snow {
    position: absolute; top: 0; border-radius: 9999px; background: #fff;
    animation: xmSnowFall linear infinite; will-change: transform;
  }
  .xm-bokeh { position: absolute; border-radius: 9999px; filter: blur(2px); animation: xmBokeh ease-in-out infinite; }

  .xm-title {
    background-image:
      linear-gradient(105deg, transparent 38%, rgba(255,255,255,.95) 50%, transparent 62%),
      linear-gradient(to bottom, #ffffff 0%, #fff2c2 38%, #f5bd55 100%);
    background-size: 250% 100%, 100% 100%;
    background-repeat: no-repeat;
    -webkit-background-clip: text; background-clip: text;
    animation: xmShine 5s ease-in-out infinite;
  }

  .xm-wave  { transform-origin: 262px 180px; animation: xmWave 1.5s ease-in-out infinite; }
  .xm-wrist { transform-origin: 270px 118px; animation: xmWrist .75s ease-in-out infinite alternate; }
  .xm-nod   { transform-origin: 150px 210px; animation: xmNod 4.4s ease-in-out infinite; }
  .xm-blink { transform-origin: 150px 127px; animation: xmBlink 4.8s ease-in-out infinite; }
  .xm-mouth { transform-origin: 150px 170px; animation: xmMouth 2.2s ease-in-out infinite; }
  .xm-pom   { transform-origin: 60px 118px; animation: xmPom 2.2s ease-in-out infinite alternate; }
  .xm-breath{ transform-origin: 150px 360px; animation: xmBreath 3.6s ease-in-out infinite; }
  .xm-brow  { animation: xmBrow 4.4s ease-in-out infinite; }
  .xm-hi    { animation: xmHi 3s ease-in-out infinite; }

  /* ---- Rays behind Santa ---- */
  .xm-rays {
    background: repeating-conic-gradient(from 0deg, rgba(255,242,194,.26) 0deg 7deg, transparent 7deg 22deg);
    -webkit-mask-image: radial-gradient(circle, #000 12%, transparent 68%);
            mask-image: radial-gradient(circle, #000 12%, transparent 68%);
    animation: xmSpin 70s linear infinite;
  }

  /* ---- Form theming: bright Christmas inputs (overrides BlueprintForm dark style) ---- */
  .xm-form { color: #5e060b; }
  .xm-form input, .xm-form select, .xm-form textarea {
    background: #ffffff !important;
    color: #5e060b !important;
    border: 1.5px solid rgba(215,25,32,.28) !important;
    box-shadow: 0 8px 18px rgba(143,11,18,.08) !important;
  }
  .xm-form input::placeholder, .xm-form textarea::placeholder { color: #a8656a !important; opacity: 1; }
  .xm-form input:focus, .xm-form select:focus, .xm-form textarea:focus {
    border-color: #d71920 !important;
    box-shadow: 0 0 0 3px rgba(215,25,32,.18) !important;
    outline: none !important;
  }
  .xm-form option { color: #5e060b; background: #fff; }
  .xm-form *:not(button) > svg { color: #d71920 !important; }
  .xm-form [class*="text-gray"]:not(button *),
  .xm-form [class*="text-white"]:not(button):not(button *) { color: #6b2a2f !important; }
  .xm-form a { color: #d71920 !important; font-weight: 600; }

  /* ---- Services dropdown + Terms modal ---- */
  .xm-scroll { scrollbar-width: thin; scrollbar-color: #d71920 rgba(215,25,32,.08); }
  .xm-scroll::-webkit-scrollbar { width: 8px; }
  .xm-scroll::-webkit-scrollbar-track { background: rgba(215,25,32,.06); border-radius: 9999px; }
  .xm-scroll::-webkit-scrollbar-thumb { background: linear-gradient(#d71920, #f5bd55); border-radius: 9999px; }
  @keyframes xmCountPop { 0% { transform: translateY(70%) scale(.6); opacity: 0; } 60% { transform: translateY(-8%) scale(1.25); opacity: 1; } 100% { transform: translateY(0) scale(1); opacity: 1; } }
  .xm-count-pop { display: inline-block; animation: xmCountPop .5s cubic-bezier(.2,.9,.3,1.3); }

  @media (prefers-reduced-motion: reduce) {
    .xm-count-pop { animation: none !important; }
  }
  @media (prefers-reduced-motion: reduce) {
    .xm-pulse, .xm-float, .xm-hint, .xm-ring, .xm-swing, .xm-snow, .xm-spin, .xm-bokeh,
    .xm-tw-a, .xm-tw-b, .xm-tw-c, .xm-star-glow, .xm-title,
    .xm-wave, .xm-wrist, .xm-nod, .xm-blink, .xm-mouth, .xm-pom, .xm-breath, .xm-brow, .xm-hi, .xm-rays
    { animation: none !important; }
    .xm-hi { opacity: 1; }
  }
`;

/* red + white christmas background layers */
const pageBackground = {
  background:
    "radial-gradient(ellipse 90% 55% at 50% -8%, #ec3b44 0%, #c4171f 38%, #8a0b12 72%, #5e060b 100%)",
};
const candyStripes = {
  backgroundImage:
    "repeating-linear-gradient(45deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 30px, transparent 30px, transparent 60px)",
};
const topCandyBar = {
  backgroundImage:
    "repeating-linear-gradient(45deg, #ffffff 0px, #ffffff 14px, #d71920 14px, #d71920 28px)",
};

/* =========================================================
   SMALL HELPERS
   ========================================================= */

const Reveal = ({ children, delay = 0, className = "" }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.6, delay }}
  >
    {children}
  </motion.div>
);

/* full-page falling snow (fixed overlay, clicks ke aar-paar) */
const Snowfall = () => (
  <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
    {FLAKES.map((f, i) => (
      <span
        key={i}
        className="xm-snow"
        style={{
          left: `${f.left}%`,
          width: f.size,
          height: f.size,
          opacity: f.opacity,
          animationDuration: `${f.dur}s`,
          animationDelay: `${f.delay}s`,
        }}
      />
    ))}
  </div>
);

/* confetti rain jab saare gifts khul jaayein */
const ConfettiRain = () => (
  <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
    {CONFETTI.map((c, i) => (
      <motion.span
        key={i}
        className="absolute top-0 rounded-[2px]"
        style={{ left: `${c.left}%`, width: c.w, height: c.w * 1.6, background: c.color }}
        initial={{ y: -40, rotate: 0, opacity: 1 }}
        animate={{ y: "105vh", rotate: c.rot + 540, opacity: [1, 1, 0] }}
        transition={{ duration: c.dur, delay: c.delay, ease: "easeIn" }}
      />
    ))}
  </div>
);

/* sparkle burst (gift khulte waqt aur card nikalte waqt) */
const Burst = () => (
  <div className="pointer-events-none absolute left-1/2 top-1/2 z-20" aria-hidden="true">
    {SPARKS.map((p, i) => (
      <motion.span
        key={i}
        className="absolute rounded-full"
        style={{ width: p.s, height: p.s, marginLeft: -p.s / 2, marginTop: -p.s / 2, background: p.c }}
        initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
        animate={{ x: p.x, y: p.y, scale: [0, 1.4, 0.4], opacity: [1, 1, 0] }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
    ))}
  </div>
);

/* floating golden bokeh */
const Bokeh = () => (
  <div className="pointer-events-none absolute inset-x-0 top-0 h-[900px] overflow-hidden" aria-hidden="true">
    {BOKEH.map((b, i) => (
      <span
        key={i}
        className="xm-bokeh"
        style={{
          left: `${b.left}%`,
          top: b.top,
          width: b.size,
          height: b.size,
          background: b.color,
          animationDuration: `${b.dur}s`,
          animationDelay: `${b.delay}s`,
        }}
      />
    ))}
  </div>
);

/* fairy-light garland across the top of the page */
const Garland = ({ top }) => (
  <div className="pointer-events-none absolute inset-x-0 z-[12]" style={{ top }} aria-hidden="true">
    <svg
      viewBox="0 0 1200 70"
      preserveAspectRatio="xMidYMin slice"
      className="block h-[56px] w-full sm:h-[70px]"
    >
      <path d={GARLAND_PATH} fill="none" stroke="#3b0a0d" strokeOpacity="0.55" strokeWidth="2.2" />
      <path d={GARLAND_PATH} fill="none" stroke="#2b8a56" strokeWidth="1.4" strokeDasharray="3 4" />
      {BULBS.map((b, i) => (
        <g key={i} className={b.tw}>
          <circle cx={b.x} cy={b.y + 9} r="11" fill={b.c} opacity="0.28" />
          <rect x={b.x - 2.4} y={b.y} width="4.8" height="5" rx="1" fill="#c8871a" />
          <ellipse cx={b.x} cy={b.y + 10} rx="4.6" ry="6.2" fill={b.c} />
          <ellipse cx={b.x - 1.3} cy={b.y + 8} rx="1.2" ry="2" fill="#fff" opacity="0.7" />
        </g>
      ))}
    </svg>
  </div>
);

/* ---------- line icons ---------- */

const Icon = ({ children, className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L21 21" />
  </Icon>
);
const GrowthIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="14" width="4" height="7" />
    <rect x="9.5" y="10" width="4" height="11" />
    <rect x="16" y="12" width="4" height="9" />
    <path d="M3 8.5l5-3.5 4 2.5 7-5" />
    <path d="M15 2.5h4.5V7" />
  </Icon>
);
const CalendarIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="5" width="15" height="14" rx="2" />
    <path d="M3 10h15M7 3v4M14 3v4" />
    <circle cx="18" cy="17.5" r="4.5" fill="#b3121a" />
    <path d="M18 15.3v2.4l1.5 1" />
  </Icon>
);
const PeopleIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="7" r="3" />
    <circle cx="4.8" cy="9.5" r="2.2" />
    <circle cx="19.2" cy="9.5" r="2.2" />
    <path d="M7 20v-2.5A4.5 4.5 0 0 1 11.5 13h1a4.5 4.5 0 0 1 4.5 4.5V20" />
    <path d="M1.5 18v-1a3 3 0 0 1 3-3M22.5 18v-1a3 3 0 0 0-3-3" />
  </Icon>
);
const ClipboardIcon = (p) => (
  <Icon {...p}>
    <rect x="5" y="4.5" width="14" height="17" rx="2" />
    <rect x="9" y="2.5" width="6" height="4" rx="1" />
    <path d="M8.8 13.5l2.4 2.4 4.2-4.6" />
  </Icon>
);
const GiftLineIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="9" width="18" height="4" rx="1" />
    <path d="M5 13v8h14v-8" />
    <path d="M12 9v12" />
    <path d="M12 9C9 9 6.5 8 6.5 6S9 3.5 12 9zM12 9c3 0 5.5-1 5.5-3S15 3.5 12 9z" />
  </Icon>
);

/* =========================================================
   3D-STYLE ILLUSTRATIONS (inline SVG)
   ========================================================= */

/* glossy hanging bauble */
const Bauble = ({ index, c, drop, size }) => (
  <div style={{ width: size }}>
    <div
      className="mx-auto w-px bg-gradient-to-b from-[#fff2c2] to-[#c8871a]"
      style={{ height: drop }}
    />
    <svg viewBox="0 0 60 70" className="block w-full drop-shadow-[0_10px_10px_rgba(60,0,4,0.45)]" aria-hidden="true">
      <defs>
        <radialGradient id={`bb${index}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.16" stopColor={c[0]} />
          <stop offset="1" stopColor={c[1]} />
        </radialGradient>
        <linearGradient id={`bc${index}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6d0" />
          <stop offset="1" stopColor="#c8871a" />
        </linearGradient>
      </defs>
      <rect x="23" y="0" width="14" height="11" rx="2.5" fill={`url(#bc${index})`} />
      <circle cx="30" cy="41" r="28" fill={`url(#bb${index})`} />
      <path d="M4 44 Q30 57 56 44" fill="none" stroke={`url(#bc${index})`} strokeWidth="3" />
      <ellipse cx="20" cy="28" rx="6" ry="10" fill="#fff" opacity="0.42" transform="rotate(-28 20 28)" />
      <circle cx="45" cy="58" r="3" fill="#fff" opacity="0.16" />
    </svg>
  </div>
);

const Ornaments = () => (
  <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0" aria-hidden="true">
    {ORNAMENTS.map((o, i) => (
      <div
        key={i}
        className={`xm-swing absolute top-0 ${o.hide ? "hidden sm:block" : ""}`}
        style={{ left: o.left, animationDelay: `${o.delay}s` }}
      >
        <Bauble index={i} c={o.c} drop={o.drop} size={o.size} />
      </div>
    ))}
  </div>
);

/* candy cane */
const CandyCane = ({ className = "" }) => (
  <svg viewBox="0 0 60 140" className={className} aria-hidden="true">
    <defs>
      <pattern id="ccStripe" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="14" height="14" fill="#fff" />
        <rect width="7" height="14" fill="#d71920" />
      </pattern>
    </defs>
    <path
      d="M18 136 V50 C18 14 52 14 52 46"
      fill="none"
      stroke="#4a0509"
      strokeOpacity="0.35"
      strokeWidth="16"
      strokeLinecap="round"
      transform="translate(4 5)"
    />
    <path d="M18 136 V50 C18 14 52 14 52 46" fill="none" stroke="url(#ccStripe)" strokeWidth="14" strokeLinecap="round" />
    <path d="M13 130 V52 C13 22 36 18 46 34" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const TreeArt = ({ className = "" }) => (
  <svg viewBox="0 0 400 460" className={className} role="img" aria-label="Decorated Christmas tree with gifts">
    <defs>
      <linearGradient id="trGreenA" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#35b873" />
        <stop offset="1" stopColor="#0c5a35" />
      </linearGradient>
      <linearGradient id="trGreenB" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#25944f" />
        <stop offset="1" stopColor="#083f25" />
      </linearGradient>
      <linearGradient id="trGreenShade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.38" />
        <stop offset="0.35" stopColor="#000" stopOpacity="0" />
        <stop offset="0.6" stopColor="#fff" stopOpacity="0.06" />
        <stop offset="1" stopColor="#000" stopOpacity="0.5" />
      </linearGradient>
      <linearGradient id="trGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff0b3" />
        <stop offset="0.5" stopColor="#f5bd55" />
        <stop offset="1" stopColor="#b97a12" />
      </linearGradient>
      <radialGradient id="trBallRed" cx="35%" cy="30%" r="75%">
        <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
        <stop offset="0.2" stopColor="#ff5a47" />
        <stop offset="1" stopColor="#8f0b12" />
      </radialGradient>
      <radialGradient id="trBallGold" cx="35%" cy="30%" r="75%">
        <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
        <stop offset="0.2" stopColor="#ffe08a" />
        <stop offset="1" stopColor="#a96a0e" />
      </radialGradient>
      <linearGradient id="trRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff5a47" />
        <stop offset="1" stopColor="#a40f0a" />
      </linearGradient>
      <radialGradient id="trStarGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#fff2c2" stopOpacity="0.95" />
        <stop offset="1" stopColor="#f5bd55" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* floor shadow */}
    <ellipse cx="200" cy="446" rx="170" ry="12" fill="#3a0206" opacity="0.4" />

    <circle className="xm-star-glow" cx="200" cy="40" r="46" fill="url(#trStarGlow)" />
    <rect x="182" y="366" width="36" height="38" rx="3" fill="#7a4a1d" />

    {/* tiers (3D shaded) */}
    <polygon points="200,150 330,376 70,376" fill="url(#trGreenB)" />
    <polygon points="200,150 330,376 70,376" fill="url(#trGreenShade)" />
    <polygon points="200,92 306,266 94,266" fill="url(#trGreenA)" />
    <polygon points="200,92 306,266 94,266" fill="url(#trGreenShade)" />
    <polygon points="200,50 276,172 124,172" fill="url(#trGreenA)" />
    <polygon points="200,50 276,172 124,172" fill="url(#trGreenShade)" />

    {/* garlands */}
    <path d="M142 152 Q200 184 258 152" fill="none" stroke="url(#trGold)" strokeWidth="5" strokeLinecap="round" />
    <path d="M112 246 Q200 294 288 246" fill="none" stroke="url(#trGold)" strokeWidth="5" strokeLinecap="round" />
    <path d="M86 352 Q200 412 314 352" fill="none" stroke="url(#trGold)" strokeWidth="5" strokeLinecap="round" />

    {/* glossy baubles */}
    <circle cx="170" cy="132" r="9" fill="url(#trBallRed)" />
    <circle cx="226" cy="126" r="8" fill="url(#trBallGold)" />
    <circle cx="200" cy="172" r="10" fill="url(#trBallRed)" />
    <circle cx="148" cy="230" r="11" fill="url(#trBallGold)" />
    <circle cx="252" cy="224" r="11" fill="url(#trBallRed)" />
    <circle cx="200" cy="264" r="12" fill="url(#trBallGold)" />
    <circle cx="116" cy="334" r="12" fill="url(#trBallRed)" />
    <circle cx="170" cy="340" r="12" fill="url(#trBallGold)" />
    <circle cx="232" cy="344" r="12" fill="url(#trBallRed)" />
    <circle cx="286" cy="336" r="12" fill="url(#trBallGold)" />

    {/* twinkling lights */}
    <g fill="#fff6c9">
      <circle className="xm-tw-a" cx="188" cy="106" r="3" />
      <circle className="xm-tw-b" cx="214" cy="98" r="3" />
      <circle className="xm-tw-c" cx="150" cy="178" r="3" />
      <circle className="xm-tw-a" cx="250" cy="182" r="3" />
      <circle className="xm-tw-b" cx="130" cy="264" r="3" />
      <circle className="xm-tw-c" cx="272" cy="262" r="3" />
      <circle className="xm-tw-a" cx="98" cy="352" r="3" />
      <circle className="xm-tw-b" cx="206" cy="306" r="3" />
      <circle className="xm-tw-c" cx="304" cy="354" r="3" />
    </g>

    {/* star */}
    <polygon
      points="200,8 209,32 235,34 215,50 222,76 200,62 178,76 185,50 165,34 191,32"
      fill="url(#trGold)"
    />

    {/* gifts at the base */}
    <rect x="52" y="394" width="86" height="52" rx="4" fill="url(#trGold)" />
    <rect x="86" y="394" width="18" height="52" fill="url(#trRed)" />
    <rect x="52" y="414" width="86" height="11" fill="url(#trRed)" opacity="0.9" />
    <rect x="124" y="394" width="14" height="52" fill="#000" opacity="0.14" />
    <rect x="262" y="388" width="92" height="58" rx="4" fill="url(#trRed)" />
    <rect x="298" y="388" width="20" height="58" fill="url(#trGold)" />
    <rect x="262" y="410" width="92" height="11" fill="url(#trGold)" opacity="0.9" />
    <rect x="340" y="388" width="14" height="58" fill="#000" opacity="0.16" />
  </svg>
);

/* ---------------------------------------------------------
   PREMIUM SANTA
   - shared gradients live in <SantaDefs/> (render once on the page)
   - SantaHead / WavingArm are reused by the hero Santa and the
     "peeking" Santa on the form panel.
   --------------------------------------------------------- */

const SantaDefs = () => (
  <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sdCoat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff5a47" />
        <stop offset="0.45" stopColor="#d1141c" />
        <stop offset="1" stopColor="#7a0710" />
      </linearGradient>
      <linearGradient id="sdCoatSide" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.38" />
        <stop offset="0.3" stopColor="#000" stopOpacity="0" />
        <stop offset="0.62" stopColor="#fff" stopOpacity="0.09" />
        <stop offset="1" stopColor="#000" stopOpacity="0.48" />
      </linearGradient>
      <linearGradient id="sdHat" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ff6a58" />
        <stop offset="0.5" stopColor="#d1141c" />
        <stop offset="1" stopColor="#8a0b12" />
      </linearGradient>
      <radialGradient id="sdFur" cx="40%" cy="30%" r="80%">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#dde1ee" />
      </radialGradient>
      <radialGradient id="sdSkin" cx="42%" cy="35%" r="75%">
        <stop offset="0" stopColor="#ffeadb" />
        <stop offset="0.7" stopColor="#f7c6a4" />
        <stop offset="1" stopColor="#e39c7b" />
      </radialGradient>
      <radialGradient id="sdBeard" cx="50%" cy="28%" r="85%">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.65" stopColor="#f2f4fa" />
        <stop offset="1" stopColor="#c9cfe0" />
      </radialGradient>
      <radialGradient id="sdNose" cx="38%" cy="32%" r="75%">
        <stop offset="0" stopColor="#ffc2aa" />
        <stop offset="1" stopColor="#e57d68" />
      </radialGradient>
      <linearGradient id="sdGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff0b3" />
        <stop offset="0.5" stopColor="#f5bd55" />
        <stop offset="1" stopColor="#b97a12" />
      </linearGradient>
      <linearGradient id="sdBelt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a2620" />
        <stop offset="1" stopColor="#0c0706" />
      </linearGradient>
      <linearGradient id="sdGlove" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#53535f" />
        <stop offset="1" stopColor="#101015" />
      </linearGradient>
      <radialGradient id="sdGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#fff6d6" stopOpacity="0.6" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="sdLeaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3dc27c" />
        <stop offset="1" stopColor="#0a4a2b" />
      </linearGradient>
      <radialGradient id="sdBerry" cx="35%" cy="30%" r="75%">
        <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
        <stop offset="0.25" stopColor="#ff5a47" />
        <stop offset="1" stopColor="#8f0b12" />
      </radialGradient>
    </defs>
  </svg>
);

/* fluffy fur strip (soft white bumps) */
const FurLine = ({ d, w = 20 }) => (
  <g>
    <path d={d} fill="none" stroke="#dfe3ef" strokeWidth={w} strokeLinecap="round" />
    <path d={d} fill="none" stroke="#fff" strokeWidth={w + 4} strokeLinecap="round" strokeDasharray="0 10" />
    <path d={d} fill="none" stroke="#fff" strokeWidth={w - 4} strokeLinecap="round" />
  </g>
);

const Spark4 = ({ x, y, s = 1, className = "" }) => (
  <path
    className={className}
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z"
    fill="#fff6c9"
  />
);

/* head: face, beard, mustache, eyes, hat (nods, blinks, laughs, pom swings) */
const SantaHead = () => (
  <g className="xm-nod">
    {/* white hair at the sides */}
    <ellipse cx="102" cy="124" rx="11" ry="22" fill="url(#sdBeard)" />
    <ellipse cx="198" cy="124" rx="11" ry="22" fill="url(#sdBeard)" />

    {/* face */}
    <ellipse cx="150" cy="126" rx="45" ry="49" fill="url(#sdSkin)" />
    <circle cx="118" cy="144" r="11" fill="#ff7f86" opacity="0.32" />
    <circle cx="182" cy="144" r="11" fill="#ff7f86" opacity="0.32" />

    {/* beard */}
    <path
      d="M98 122 C84 192 116 248 150 252 C184 248 216 192 202 122 C194 150 176 162 150 162 C124 162 106 150 98 122 Z"
      fill="url(#sdBeard)"
    />
    <g fill="none" stroke="#c4cadc" strokeWidth="1.8" strokeLinecap="round" opacity="0.75">
      <path d="M116 176 C120 200 128 220 140 238" />
      <path d="M134 174 C136 198 140 216 146 238" />
      <path d="M184 176 C180 200 172 220 160 238" />
      <path d="M166 174 C164 198 160 216 154 238" />
      <path d="M104 150 C106 168 110 182 116 196" />
      <path d="M196 150 C194 168 190 182 184 196" />
    </g>

    {/* laughing mouth */}
    <g className="xm-mouth">
      <ellipse cx="150" cy="172" rx="10" ry="7" fill="#6b0f14" />
      <ellipse cx="150" cy="177" rx="6" ry="3" fill="#ee6a7c" />
    </g>

    {/* mustache */}
    <path
      d="M150 152 C138 146 116 148 102 160 C96 168 104 176 116 174 C130 172 144 168 150 162 Z"
      fill="url(#sdBeard)"
      stroke="#cdd3e3"
      strokeWidth="1"
    />
    <path
      d="M150 152 C162 146 184 148 198 160 C204 168 196 176 184 174 C170 172 156 168 150 162 Z"
      fill="url(#sdBeard)"
      stroke="#cdd3e3"
      strokeWidth="1"
    />
    <path d="M112 160 C124 158 138 160 146 164" fill="none" stroke="#c4cadc" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M188 160 C176 158 162 160 154 164" fill="none" stroke="#c4cadc" strokeWidth="1.4" strokeLinecap="round" />

    {/* nose */}
    <circle cx="150" cy="146" r="10" fill="url(#sdNose)" />
    <circle cx="146.5" cy="142" r="3" fill="#fff" opacity="0.55" />

    {/* eyes (blink) */}
    <g className="xm-blink">
      <ellipse cx="132" cy="127" rx="4.4" ry="5.4" fill="#24140f" />
      <circle cx="133.8" cy="125" r="1.6" fill="#fff" />
      <ellipse cx="168" cy="127" rx="4.4" ry="5.4" fill="#24140f" />
      <circle cx="169.8" cy="125" r="1.6" fill="#fff" />
    </g>
    <path d="M123 134 Q132 139 141 134" fill="none" stroke="#d58a6c" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
    <path d="M159 134 Q168 139 177 134" fill="none" stroke="#d58a6c" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />

    {/* eyebrows (lift) */}
    <g className="xm-brow" fill="none" strokeLinecap="round">
      <path d="M117 119 Q132 111 146 118" stroke="#cfd5e4" strokeWidth="8" />
      <path d="M117 117 Q132 109 146 116" stroke="#fff" strokeWidth="7" />
      <path d="M154 118 Q168 111 183 119" stroke="#cfd5e4" strokeWidth="8" />
      <path d="M154 116 Q168 109 183 117" stroke="#fff" strokeWidth="7" />
    </g>

    {/* hat */}
    <path
      d="M204 98 C204 54 174 22 130 24 C94 26 62 50 52 90 C48 106 48 118 52 130 L72 124 C76 100 86 94 98 96 Z"
      fill="url(#sdHat)"
    />
    <path d="M204 98 C204 54 174 22 130 24 C150 40 168 70 170 98 Z" fill="#000" opacity="0.13" />
    <path d="M104 54 C118 38 142 32 162 38" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="6" strokeLinecap="round" />
    <FurLine d="M208 96 Q150 108 90 95" w={20} />

    {/* swinging pom-pom */}
    <g className="xm-pom">
      <circle cx="50" cy="142" r="17" fill="#dfe3ef" />
      <circle cx="50" cy="142" r="15" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeDasharray="0 8" />
      <circle cx="50" cy="142" r="13" fill="url(#sdFur)" />
    </g>
  </g>
);

/* raised arm + gloved hand that waves "hi" */
const WavingArm = () => (
  <g>
    {/* upper arm */}
    <path d="M214 228 L260 182" stroke="#8a0b12" strokeWidth="44" strokeLinecap="round" />
    <path d="M214 228 L260 182" stroke="#d1141c" strokeWidth="40" strokeLinecap="round" />
    <path d="M208 226 L254 180" stroke="#ff6a58" strokeOpacity="0.5" strokeWidth="10" strokeLinecap="round" />

    {/* forearm + hand: rotates at the elbow */}
    <g className="xm-wave">
      <path d="M262 182 L268 120" stroke="#8a0b12" strokeWidth="40" strokeLinecap="round" />
      <path d="M262 182 L268 120" stroke="#d1141c" strokeWidth="36" strokeLinecap="round" />
      <path d="M254 178 L259 126" stroke="#ff6a58" strokeOpacity="0.5" strokeWidth="9" strokeLinecap="round" />
      <path d="M281 178 L286 126" stroke="#5e060b" strokeOpacity="0.35" strokeWidth="10" strokeLinecap="round" />
      <FurLine d="M251 118 L289 122" w={20} />

      {/* glove (wrist wiggle) */}
      <g className="xm-wrist">
        <g stroke="#17171c" strokeWidth="9" strokeLinecap="round" fill="none">
          <path d="M258 86 L252 58" />
          <path d="M266 82 L265 48" />
          <path d="M275 82 L278 49" />
          <path d="M283 86 L291 60" />
          <path d="M256 100 L238 88" strokeWidth="10" />
        </g>
        <g stroke="#6b6b7a" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6">
          <path d="M256 84 L251 62" />
          <path d="M263 80 L262 52" />
          <path d="M273 80 L275 53" />
          <path d="M281 84 L288 64" />
        </g>
        <ellipse cx="270" cy="102" rx="18" ry="20" fill="url(#sdGlove)" />
        <ellipse cx="264" cy="94" rx="6" ry="9" fill="#fff" opacity="0.14" />
      </g>
    </g>
  </g>
);

/* hero Santa: half-body, waving, laughing */
const SantaArt = ({ className = "" }) => (
  <svg viewBox="0 0 300 360" className={className} role="img" aria-label="Santa Claus waving hello" overflow="visible">
    <circle cx="150" cy="170" r="150" fill="url(#sdGlow)" />

    <g className="xm-breath">
      {/* body */}
      <path d="M46 360 C42 262 78 212 150 206 C222 212 258 262 254 360 Z" fill="url(#sdCoat)" />
      <path d="M46 360 C42 262 78 212 150 206 C222 212 258 262 254 360 Z" fill="url(#sdCoatSide)" />
      <g fill="none" stroke="#5e060b" strokeOpacity="0.22" strokeWidth="2.5" strokeLinecap="round">
        <path d="M98 250 C92 290 94 330 100 360" />
        <path d="M204 250 C210 290 208 330 202 360" />
      </g>
      <FurLine d="M150 236 L150 360" w={30} />
      <FurLine d="M46 354 L254 354" w={22} />

      {/* belt + gold buckle */}
      <rect x="44" y="294" width="212" height="30" fill="url(#sdBelt)" />
      <rect x="44" y="296" width="212" height="3" fill="#fff" opacity="0.1" />
      <rect x="126" y="288" width="48" height="42" rx="7" fill="url(#sdGold)" />
      <rect x="137" y="299" width="26" height="20" rx="4" fill="url(#sdBelt)" />
      <rect x="126" y="288" width="48" height="8" rx="4" fill="#fff" opacity="0.35" />

      {/* hanging arm (viewer's left) */}
      <path d="M88 238 C70 268 58 298 56 328" stroke="#6e0710" strokeWidth="44" strokeLinecap="round" fill="none" />
      <path d="M88 238 C70 268 58 298 56 328" stroke="url(#sdCoat)" strokeWidth="40" strokeLinecap="round" fill="none" />
      <path d="M80 238 C64 266 52 296 50 326" stroke="#ff6a58" strokeOpacity="0.4" strokeWidth="8" strokeLinecap="round" fill="none" />
      <FurLine d="M36 332 L76 334" w={20} />
      <ellipse cx="56" cy="350" rx="19" ry="15" fill="url(#sdGlove)" />
      <ellipse cx="50" cy="345" rx="6" ry="5" fill="#fff" opacity="0.14" />

      {/* raised waving arm */}
      <WavingArm />

      {/* head */}
      <SantaHead />
    </g>

    {/* sparkles around the waving hand */}
    <Spark4 className="xm-tw-a" x={296} y={44} s={0.9} />
    <Spark4 className="xm-tw-b" x={232} y={44} s={0.6} />
    <Spark4 className="xm-tw-c" x={300} y={104} s={0.55} />
  </svg>
);

/* Santa peeking from behind the form panel (waves at the visitor) */
const PeekSanta = ({ className = "" }) => (
  <svg viewBox="0 0 320 230" className={className} role="img" aria-label="Santa peeking and waving" overflow="visible">
    <circle cx="150" cy="110" r="130" fill="url(#sdGlow)" />
    {/* shoulders */}
    <path d="M14 232 C14 186 56 164 130 160 C204 164 246 186 246 232 Z" fill="url(#sdCoat)" />
    <path d="M14 232 C14 186 56 164 130 160 C204 164 246 186 246 232 Z" fill="url(#sdCoatSide)" />
    {/* waving arm */}
    <g transform="translate(40 18) scale(0.8)">
      <WavingArm />
    </g>
    {/* head */}
    <g transform="translate(26 2) scale(0.78)">
      <SantaHead />
    </g>
    <Spark4 className="xm-tw-a" x={290} y={40} s={0.9} />
    <Spark4 className="xm-tw-b" x={236} y={34} s={0.6} />
  </svg>
);

/* holly corner decoration */
const Holly = ({ className = "" }) => (
  <svg viewBox="-60 -60 120 120" className={className} aria-hidden="true">
    {[-165, -120, -70, -25].map((r) => (
      <g key={r} transform={`rotate(${r})`}>
        <path d="M0 0 C12 -15 36 -15 54 0 C36 15 12 15 0 0 Z" fill="url(#sdLeaf)" />
        <path d="M4 0 H48" stroke="#0a4a2b" strokeOpacity="0.5" strokeWidth="1.4" />
      </g>
    ))}
    <circle cx="-7" cy="3" r="8" fill="url(#sdBerry)" />
    <circle cx="7" cy="4" r="8" fill="url(#sdBerry)" />
    <circle cx="0" cy="-7" r="8" fill="url(#sdBerry)" />
  </svg>
);

const SleighArt = ({ className = "" }) => (
  <svg viewBox="0 0 240 100" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="slRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff4a3a" />
        <stop offset="1" stopColor="#8f0b12" />
      </linearGradient>
      <linearGradient id="slGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff0b3" />
        <stop offset="1" stopColor="#d9962a" />
      </linearGradient>
    </defs>
    <circle cx="62" cy="34" r="22" fill="#c98a1c" />
    <path d="M52 16 Q62 8 72 16" fill="none" stroke="url(#slGold)" strokeWidth="4" strokeLinecap="round" />
    <circle cx="124" cy="34" r="12" fill="#f7cba3" />
    <path d="M110 34 C110 14 134 10 142 22 L142 30 Z" fill="url(#slRed)" />
    <circle cx="144" cy="24" r="4" fill="#fff" />
    <path d="M114 38 C114 52 134 52 134 38 Z" fill="#fff" />
    <path d="M20 46 H196 C196 70 172 80 140 80 H56 C34 80 22 68 20 46 Z" fill="url(#slRed)" />
    <path d="M20 54 H196" stroke="url(#slGold)" strokeWidth="3" />
    <path d="M8 90 H178 C196 90 204 78 196 66" fill="none" stroke="url(#slGold)" strokeWidth="5" strokeLinecap="round" />
    <path d="M52 80 V90 M148 80 V90" stroke="url(#slGold)" strokeWidth="4" />
  </svg>
);

/* laptop (bright screen - no black) */
const LaptopArt = ({ className = "" }) => (
  <svg viewBox="0 0 400 260" className={className} role="img" aria-label="Growth chart on a laptop">
    <defs>
      <linearGradient id="lpGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe9a6" />
        <stop offset="0.55" stopColor="#f5bd55" />
        <stop offset="1" stopColor="#b97a12" />
      </linearGradient>
      <linearGradient id="lpSilver" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6f6f6" />
        <stop offset="1" stopColor="#9a9a9a" />
      </linearGradient>
      <linearGradient id="lpBezel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ececf2" />
        <stop offset="1" stopColor="#a9a9b6" />
      </linearGradient>
      <linearGradient id="lpScreen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fffdf8" />
        <stop offset="1" stopColor="#ffe6df" />
      </linearGradient>
      <linearGradient id="lpGreen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#35b873" />
        <stop offset="1" stopColor="#0a4a2b" />
      </linearGradient>
      <linearGradient id="lpRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff5a47" />
        <stop offset="1" stopColor="#a40f0a" />
      </linearGradient>
      <radialGradient id="lpGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#ff5a47" stopOpacity="0.22" />
        <stop offset="1" stopColor="#ff5a47" stopOpacity="0" />
      </radialGradient>
    </defs>

    <ellipse cx="230" cy="170" rx="190" ry="110" fill="url(#lpGlow)" />

    {/* little tree */}
    <polygon points="64,92 92,134 36,134" fill="url(#lpGreen)" />
    <polygon points="64,116 100,170 28,170" fill="url(#lpGreen)" />
    <polygon points="64,146 108,210 20,210" fill="url(#lpGreen)" />
    <rect x="58" y="210" width="12" height="16" fill="#7a4a1d" />
    <polygon points="64,70 67,80 78,81 70,88 72,99 64,93 56,99 58,88 50,81 61,80" fill="url(#lpGold)" />
    <circle cx="50" cy="150" r="4" fill="url(#lpRed)" />
    <circle cx="80" cy="168" r="4" fill="url(#lpGold)" />
    <circle cx="44" cy="192" r="4.5" fill="url(#lpGold)" />
    <circle cx="82" cy="198" r="4.5" fill="url(#lpRed)" />
    <path d="M30 250 H98" stroke="#d71920" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />

    {/* laptop */}
    <rect x="130" y="100" width="200" height="136" rx="8" fill="url(#lpBezel)" stroke="#f5bd55" strokeWidth="2.5" />
    <rect x="138" y="108" width="184" height="120" rx="3" fill="url(#lpScreen)" />
    <rect x="158" y="190" width="20" height="24" rx="2" fill="url(#lpRed)" />
    <rect x="184" y="176" width="20" height="38" rx="2" fill="url(#lpRed)" />
    <rect x="210" y="158" width="20" height="56" rx="2" fill="url(#lpRed)" />
    <rect x="236" y="138" width="20" height="76" rx="2" fill="url(#lpRed)" />
    <path d="M150 186 C196 178 240 150 287 118" fill="none" stroke="url(#lpGold)" strokeWidth="6" strokeLinecap="round" />
    <polygon points="304,108 290.5,127.9 280.1,110.9" fill="#f5bd55" />
    <path d="M108 236 H352 L344 250 H116 Z" fill="url(#lpSilver)" />
    <rect x="212" y="236" width="40" height="4" rx="2" fill="#8d8d8d" />

    {/* gift */}
    <rect x="344" y="200" width="46" height="50" rx="3" fill="url(#lpRed)" />
    <rect x="360" y="200" width="14" height="50" fill="url(#lpGold)" />
    <rect x="344" y="218" width="46" height="9" fill="url(#lpGold)" opacity="0.9" />
    <path d="M367 200 C356 182 342 190 354 200 Z" fill="url(#lpGold)" />
    <path d="M367 200 C378 182 392 190 380 200 Z" fill="url(#lpGold)" />
  </svg>
);

/* ---------- animated 3D gift box ---------- */

const PALETTES = [
  { body: "#d71920", lid: "#f0343a", rib: "#f5bd55" },
  { body: "#0e6b3e", lid: "#1a9159", rib: "#f5bd55" },
  { body: "#d99a24", lid: "#f7c95c", rib: "#d71920" },
  { body: "#f4f4f4", lid: "#ffffff", rib: "#d71920" },
  { body: "#a40f0a", lid: "#d9261b", rib: "#fff2c2" },
];

const GiftBox = ({ palette, index, opening }) => (
  <svg viewBox="0 0 140 160" className="h-full w-full overflow-visible" aria-hidden="true">
    <defs>
      <linearGradient id={`gbRib${index}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff2c2" />
        <stop offset="1" stopColor={palette.rib} />
      </linearGradient>
    </defs>

    {/* floor shadow */}
    <ellipse cx="70" cy="152" rx="52" ry="7" fill="#3a0206" opacity="0.4" />

    {/* light spilling out when opened */}
    <motion.ellipse
      cx="70"
      cy="62"
      rx="44"
      ry="28"
      fill="#fff2c2"
      style={{ filter: "blur(10px)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: opening ? [0, 1, 0.8] : 0, scale: opening ? 1.5 : 1 }}
      transition={{ duration: 0.6 }}
    />

    {/* body with 3D shading */}
    <rect x="18" y="68" width="104" height="78" rx="6" fill={palette.body} />
    <rect x="18" y="68" width="22" height="78" rx="6" fill="#fff" opacity="0.14" />
    <rect x="98" y="68" width="24" height="78" rx="6" fill="#000" opacity="0.2" />
    <rect x="60" y="68" width="20" height="78" fill={`url(#gbRib${index})`} />

    {/* lid + bow (pops open) */}
    <motion.g
      animate={opening ? { y: -48, rotate: -16 } : { y: 0, rotate: 0 }}
      transition={{ type: "spring", stiffness: 170, damping: 11 }}
      style={{ originX: 0, originY: 1 }}
    >
      <rect x="10" y="44" width="120" height="28" rx="6" fill={palette.lid} />
      <rect x="10" y="44" width="120" height="8" rx="4" fill="#fff" opacity="0.2" />
      <rect x="106" y="44" width="24" height="28" rx="6" fill="#000" opacity="0.16" />
      <rect x="60" y="44" width="20" height="28" fill={`url(#gbRib${index})`} />
      <path d="M70 44 C52 14 24 24 40 40 C48 48 64 46 70 44 Z" fill={`url(#gbRib${index})`} />
      <path d="M70 44 C88 14 116 24 100 40 C92 48 76 46 70 44 Z" fill={`url(#gbRib${index})`} />
      <path d="M70 44 C60 30 46 30 44 38" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.5" />
      <circle cx="70" cy="44" r="6" fill={palette.rib} />
    </motion.g>
  </svg>
);

/* =========================================================
   CONTENT
   ========================================================= */

/* =========================================================
   GIFT OFFERS  (yahin se har gift ka content edit karo)
   NOTE: ye copy placeholder hai - final offer/terms aap yahan badal sakte ho.
   ========================================================= */
const OFFER_VALIDITY = "Limited-period Christmas offer, valid during the promotional period on this page.";

const offerCards = [
  {
    Icon: SearchIcon,
    tag: "1 Month FREE",
    service: "Website Maintenance Service",
    formService: "Web Design & Development",
    title: "Website Maintenance and Performance Review",
    text: "One month of complimentary website maintenance with a performance review by our experts.",
    summary: "Get one month of complimentary website maintenance from our team.",
    includes: ["Website health check", "Basic maintenance for one month", "Website performance and user experience review"],
    eligibility: ["New customers only", "One offer per business", "A live website is required"],
    terms: [
      "The free month covers basic maintenance only. Additional services are charged separately.",
      "Cannot be combined with other promotional offers.",
      "Offer is subject to service availability and Bluconnet Media approval.",
    ],
  },
  {
    Icon: GrowthIcon,
    tag: "Free Strategy",
    service: "Lead Generation",
    formService: "Lead Generation",
    title: "Lead Generation Strategy",
    text: "Lead generation insights and recommendations from our marketing team.",
    summary: "A complimentary lead generation strategy tailored to your business.",
    includes: ["Review of your current lead funnel", "Channel and campaign recommendations", "Quick-win ideas to capture more leads"],
    eligibility: ["Open to eligible businesses", "One offer per business", "Accurate business details required"],
    terms: [
      "The strategy is advisory. Execution of campaigns is a separate paid service.",
      "Results and lead volumes are not guaranteed.",
      "Offer is subject to Bluconnet Media approval.",
    ],
  },
  {
    Icon: CalendarIcon,
    tag: "Free SEO Audit",
    service: "SEO Marketing",
    formService: "SEO Marketing",
    title: "SEO Improvement Opportunities",
    text: "An SEO analysis from our SEO experts, with clear improvement opportunities.",
    summary: "A complimentary SEO audit of your website by our SEO experts.",
    includes: ["On-page SEO review", "Technical SEO check", "List of improvement opportunities"],
    eligibility: ["Business with a live website", "One audit per business", "Accurate website URL required"],
    terms: [
      "The audit identifies opportunities. Implementation is a separate paid service.",
      "Search ranking improvements are not guaranteed.",
      "Offer is subject to Bluconnet Media approval.",
    ],
  },
  {
    Icon: PeopleIcon,
    tag: "Free Consultation",
    service: "Social Media Marketing",
    formService: "Social Media Marketing",
    title: "Social Media Presence Evaluation",
    text: "A social media assessment and consultation conducted by our team.",
    summary: "A complimentary social media consultation and presence evaluation.",
    includes: ["Review of your social media profiles", "Content and engagement observations", "Platform and posting recommendations"],
    eligibility: ["Business with an active social profile", "One offer per business", "Profile links required"],
    terms: [
      "The consultation is advisory. Content creation and management are charged separately.",
      "Growth in followers or engagement is not guaranteed.",
      "Offer is subject to Bluconnet Media approval.",
    ],
  },
  {
    Icon: ClipboardIcon,
    tag: "Christmas Bonus",
    service: "Exclusive Christmas Bonus",
    formService: "",
    title: "Exclusive Christmas Bonus",
    text: "A special bonus review of your advertising campaigns by our team.",
    summary: "An exclusive bonus from Bluconnet Media to wrap up your Christmas growth package.",
    includes: ["Review of your advertising campaigns", "Campaign improvement suggestions", "Bonus growth recommendations"],
    eligibility: ["Eligible businesses running or planning ads", "One bonus per business", "Accurate details required"],
    terms: [
      "The bonus review is advisory. Campaign management is a separate paid service.",
      "Cannot be exchanged for cash or alternative compensation.",
      "Offer is subject to Bluconnet Media approval.",
    ],
  },
];

// Grid spans for the bento layout (desktop: 2+2+2 / 3+3)
const cardSpans = [
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-3",
  "sm:col-span-2 lg:col-span-3",
];

const TOTAL = offerCards.length;

/* =========================================================
   GAME PIECES
   ========================================================= */

const SleighFlight = () => (
  <div className="pointer-events-none absolute inset-x-0 top-14 z-0 h-20 overflow-hidden sm:top-16 sm:h-28" aria-hidden="true">
    <motion.div
      className="absolute top-2 w-[120px] sm:w-[190px]"
      initial={{ x: "-30vw", y: 8 }}
      animate={{ x: "115vw", y: [8, -4, 12, 0] }}
      transition={{ duration: 16, ease: "linear", repeat: Infinity, repeatDelay: 5 }}
    >
      <SleighArt className="h-auto w-full drop-shadow-[0_0_18px_rgba(255,255,255,0.5)]" />
    </motion.div>
  </div>
);

const GiftSlot = ({ index, opening, onOpen }) => {
  const palette = PALETTES[index % PALETTES.length];

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={opening}
      aria-label={`Open gift ${index + 1}`}
      className="group relative flex h-full min-h-[260px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/60 bg-gradient-to-br from-white/20 to-white/5 p-5 backdrop-blur-sm transition-colors duration-300 hover:border-[#ffe08a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a]"
    >
      <span className="pointer-events-none absolute left-1/2 top-[44%] h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/15 blur-2xl transition-colors duration-500 group-hover:bg-[#ffe08a]/35" />
      {!opening && (
        <span className="xm-ring pointer-events-none absolute left-1/2 top-[44%] h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/60" />
      )}

      <div className="xm-float relative" style={{ animationDelay: `${index * 0.45}s` }}>
        <motion.div
          className="h-32 w-32 sm:h-36 sm:w-36"
          animate={opening ? { rotate: [0, -9, 9, -7, 7, -3, 0], scale: [1, 1.06, 1] } : { rotate: 0 }}
          whileHover={opening ? undefined : { scale: 1.1, rotate: -3 }}
          transition={{ duration: 0.6 }}
        >
          <GiftBox palette={palette} index={index} opening={opening} />
        </motion.div>
        {opening && <Burst />}
      </div>

      <span className="relative mt-4 text-sm font-semibold text-white">Gift {index + 1}</span>
      <span className="xm-hint relative mt-1 text-xs tracking-wide text-[#ffe08a]">
        {opening ? "Opening..." : "Tap to open"}
      </span>
    </button>
  );
};

const OfferCard = ({ index, CardIcon, title, text, tag, onView }) => (
  <motion.div
    className="group relative h-full min-h-[260px] cursor-pointer overflow-hidden rounded-2xl border border-[#f5bd55] bg-gradient-to-br from-white via-[#fff7f5] to-[#ffe3e0] p-6 shadow-[0_20px_50px_rgba(60,0,4,0.45)] sm:p-7"
    style={{ transformStyle: "preserve-3d" }}
    role="button"
    tabIndex={0}
    aria-label={`View offer details: ${title}`}
    onClick={onView}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onView();
      }
    }}
    initial={{ opacity: 0, scale: 0.45, rotateY: -85, y: 30 }}
    animate={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
    whileHover={{ rotateX: 5, rotateY: -6, y: -8, transition: { type: "spring", stiffness: 200, damping: 16 } }}
    transition={{ type: "spring", stiffness: 140, damping: 14 }}
  >
    <Burst />

    {/* shimmer sweep once on reveal */}
    <motion.span
      className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#f5bd55]/45 to-transparent"
      initial={{ x: "-120%" }}
      animate={{ x: "420%" }}
      transition={{ duration: 1.1, delay: 0.25, ease: "easeInOut" }}
    />

    {/* candy-stripe top edge */}
    <span className="pointer-events-none absolute inset-x-0 top-0 h-1.5" style={topCandyBar} />
    <span className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-[#d71920]/10 blur-2xl" />

    {/* big outlined number */}
    <span
      aria-hidden="true"
      className="xm-display pointer-events-none absolute -top-1 right-4 select-none text-[84px] font-bold leading-none text-transparent sm:text-[96px]"
      style={{ WebkitTextStroke: "1px rgba(179,18,26,0.28)" }}
    >
      {String(index + 1).padStart(2, "0")}
    </span>

    {/* icon badge */}
    <motion.div
      className="relative mt-2 grid h-14 w-14 place-items-center rounded-xl border border-[#f5bd55] bg-gradient-to-br from-[#e5262e] to-[#8f0b12] shadow-[0_8px_20px_rgba(143,11,18,0.45)]"
      initial={{ scale: 0, rotate: -40 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 12, delay: 0.25 }}
    >
      <CardIcon className="h-7 w-7 text-white" />
    </motion.div>

    <span className="relative mt-4 inline-block rounded-full bg-gradient-to-r from-[#d71920] to-[#b3121a] px-3 py-1 text-[11px] font-bold text-white shadow-[0_6px_14px_rgba(143,11,18,0.3)]">
      {tag}
    </span>

   <motion.h3
  className="relative mx-auto mt-5 max-w-[85%] text-center text-lg font-bold leading-snug text-[#7a0b10]"
>
  {title}
</motion.h3>

<motion.span
  className="relative mx-auto mt-3 block h-0.5 rounded-full bg-gradient-to-r from-[#d71920] to-[#f5bd55]"
  initial={{ width: 0 }}
  animate={{ width: 48 }}
  transition={{ delay: 0.45, duration: 0.5 }}
/>
    <motion.p
      className="relative mt-3 text-sm leading-relaxed text-gray-700"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.4 }}
    >
      {text}
    </motion.p>

    <div className="relative mt-4 flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d71920]/30 bg-[#d71920]/10 px-3 py-1 text-xs font-semibold text-[#b3121a]">
        ✦ Unlocked
      </span>
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#d71920] underline decoration-[#f5bd55] decoration-2 underline-offset-4">
        View offer details
        <FaArrowRight className="h-2.5 w-2.5 transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </div>
  </motion.div>
);

/* ---- animated gifts counter: 0 -> 1 -> 2 -> 3 ... (key change = pop animation) ---- */
const GiftCount = ({ value }) => (
  <span key={value} translate="no" className="notranslate xm-count-pop tabular-nums">
    {value}
  </span>
);

/* ---- Services dropdown (custom, Christmas styled, keyboard friendly) ---- */
const ServiceSelect = ({ value, onChange, error }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (item) => {
    onChange(item);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative z-30">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex w-full items-center gap-3 rounded-lg border-[1.5px] bg-white px-4 py-3 text-left text-sm shadow-[0_8px_18px_rgba(143,11,18,0.08)] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d71920]/40 ${
          error ? "border-[#d71920] ring-2 ring-[#d71920]/20" : open ? "border-[#d71920]" : "border-[#d71920]/30"
        }`}
      >
        <FaGift className="h-4 w-4 shrink-0 text-[#d71920]" />
        <span
          key={value || "placeholder"}
          translate={value ? "no" : undefined}
          className={`flex-1 truncate ${value ? "notranslate font-semibold text-[#5e060b]" : "text-[#a8656a]"}`}
        >
          {value || "Which service are you looking for? *"}
        </span>
        <FaChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#d71920] transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            className="xm-scroll absolute left-0 right-0 top-full mt-2 max-h-72 overflow-y-auto rounded-xl border-2 border-[#f5bd55] bg-gradient-to-b from-white to-[#fff3f1] p-2 shadow-[0_24px_60px_rgba(60,0,4,0.45)]"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
          >
            {SERVICE_GROUPS.map(({ label, Icon: GroupIcon, items }, gi) => (
              <div key={label} className={gi > 0 ? "mt-1.5 border-t border-[#d71920]/10 pt-1.5" : ""}>
                <p className="flex items-center gap-2 px-3 pb-1 pt-1.5 text-[11px] font-bold tracking-wide text-[#b3121a]">
                  <GroupIcon className="h-3.5 w-3.5" />
                  {label}
                </p>
                {items.map((item) => {
                  const active = item === value;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => pick(item)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        active
                          ? "bg-gradient-to-r from-[#d71920] to-[#b3121a] font-semibold text-white"
                          : "text-[#5e060b] hover:bg-[#d71920]/10"
                      }`}
                    >
                      {item}
                      {active && <FaCheck className="h-3 w-3 shrink-0 text-[#ffe08a]" />}
                    </button>
                  );
                })}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p className="mt-1.5 text-xs font-semibold text-[#d71920]" role="alert">
          Please select the service you are looking for.
        </p>
      )}
    </div>
  );
};

/* ---- Terms & Conditions modal (red + white + gold Christmas design) ---- */
const TermsModal = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* backdrop */}
          <div
            className="absolute inset-0 bg-[#3a0206]/80 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* dialog */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="xm-terms-title"
            className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-[#f5bd55] bg-gradient-to-br from-[#fffdf9] via-[#fff1ee] to-[#ffdcd8] shadow-[0_40px_120px_rgba(0,0,0,0.6)]"
            initial={{ opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 180, damping: 20 }}
          >
            {/* candy bar + snow dots */}
            <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-2" style={topCandyBar} />
            <span
              className="pointer-events-none absolute inset-0 opacity-50"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(215,25,32,0.10) 1.5px, transparent 1.5px), radial-gradient(rgba(245,189,85,0.22) 1.5px, transparent 1.5px)",
                backgroundSize: "34px 34px, 34px 34px",
                backgroundPosition: "0 0, 17px 17px",
              }}
            />

            {/* header */}
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-[#8f0b12] via-[#d71920] to-[#8f0b12] px-5 pb-5 pt-7 text-white sm:px-8">
              <span className="pointer-events-none absolute inset-0" style={candyStripes} />
              <Holly className="pointer-events-none absolute -left-3 -top-1 h-16 w-16 sm:h-20 sm:w-20" />
              <Holly className="pointer-events-none absolute -right-3 -bottom-4 h-16 w-16 rotate-180 sm:h-20 sm:w-20" />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close terms and conditions"
                className="absolute right-3 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/60 bg-white/15 text-white transition hover:bg-white hover:text-[#b3121a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a]"
              >
                <FaTimes className="h-4 w-4" />
              </button>

              <div className="relative flex items-center gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[#f5bd55] bg-gradient-to-br from-white to-[#ffe3e0] shadow-[0_10px_24px_rgba(60,0,4,0.4)]">
                  <GiftLineIcon className="h-8 w-8 text-[#d71920]" />
                </span>
                <div className="pr-10">
                  <p className="text-xs font-semibold text-[#ffe08a]">Christmas Special Gift Offer</p>
                  <h2
                    id="xm-terms-title"
                    className="xm-display bg-gradient-to-b from-white to-[#ffe08a] bg-clip-text text-3xl font-bold uppercase leading-tight text-transparent sm:text-4xl"
                  >
                    Terms &amp; Conditions
                  </h2>
                </div>
              </div>
            </div>

            {/* body */}
            <div className="xm-scroll relative flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6">
              <ol className="space-y-3.5">
                {TERMS.map((sec, i) => (
                  <motion.li
                    key={sec.title}
                    className="relative rounded-2xl border border-[#d71920]/15 bg-white/85 p-4 shadow-[0_8px_24px_rgba(143,11,18,0.08)] sm:p-5"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + i * 0.05, duration: 0.35 }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="xm-display grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#f5bd55] bg-gradient-to-br from-[#e5262e] to-[#8f0b12] text-base font-bold text-white shadow-[0_6px_14px_rgba(143,11,18,0.35)]">
                        {i + 1}
                      </span>
                      <h3 className="text-base font-bold text-[#8f0b12] sm:text-lg">{sec.title}</h3>
                    </div>
                    <span className="mt-2.5 block h-0.5 w-14 rounded-full bg-gradient-to-r from-[#d71920] to-[#f5bd55]" />

                    {sec.text && (
                      <p className="mt-3 text-sm leading-relaxed text-[#5b2a2e] sm:text-[15px]">{sec.text}</p>
                    )}
                    {sec.points && (
                      <ul className="mt-3 space-y-2">
                        {sec.points.map((p) => (
                          <li key={p} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#5b2a2e] sm:text-[15px]">
                            <span className="mt-[3px] shrink-0 text-xs text-[#f5bd55]">✦</span>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.li>
                ))}

                {/* contact */}
                <motion.li
                  className="relative overflow-hidden rounded-2xl border-2 border-[#f5bd55] bg-gradient-to-r from-[#b3121a] via-[#d71920] to-[#b3121a] p-4 text-white shadow-[0_14px_36px_rgba(143,11,18,0.35)] sm:p-5"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + TERMS.length * 0.05, duration: 0.35 }}
                >
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-1.5" style={topCandyBar} />
                  <div className="flex items-center gap-3 pt-1">
                    <span className="xm-display grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#f5bd55] bg-white text-base font-bold text-[#b3121a]">
                      {TERMS.length + 1}
                    </span>
                    <h3 className="text-base font-bold sm:text-lg">Contact Information</h3>
                  </div>
                  <p className="mt-3 text-sm text-white/90 sm:text-[15px]">
                    For questions or assistance regarding this promotion, please contact:
                  </p>
                  <p className="mt-2 text-sm font-bold sm:text-base">Bluconnet Media</p>
                  <div className="mt-1 flex flex-col gap-1 text-sm sm:flex-row sm:gap-6">
                    <a
                      href="https://bluconnetmedia.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#ffe08a] underline underline-offset-4 hover:text-white"
                    >
                      bluconnetmedia.com
                    </a>
                    <a
                      href="mailto:info@bluconnet.com"
                      className="font-semibold text-[#ffe08a] underline underline-offset-4 hover:text-white"
                    >
                      info@bluconnet.com
                    </a>
                  </div>
                </motion.li>
              </ol>

              <p className="mt-5 text-center text-sm italic text-[#8f0b12]">
                Thank you for celebrating Christmas with Bluconnet Media. Happy Holidays! 🎄
              </p>
            </div>

            {/* footer */}
            <div className="relative flex shrink-0 items-center justify-between gap-3 border-t border-[#d71920]/15 bg-white/80 px-4 py-3 sm:px-8">
              <span className="hidden text-xs text-[#7a3a3f] sm:block">
                By claiming the offer you agree to these terms.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="ml-auto inline-flex items-center gap-2 rounded-full border border-[#f5bd55] bg-gradient-to-b from-[#e5262e] to-[#b3121a] px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(143,11,18,0.4)] transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a]"
              >
                <FaCheck className="h-3 w-3" />
                I Understand
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* ---- Per-gift OFFER modal ---- */
const OfferModal = ({ index, onClose, onClaim, onTerms }) => {
  const open = index !== null;
  const offer = open ? offerCards[index] : null;

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && offer && (
        <motion.div
          key={`offer-${index}`}
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="absolute inset-0 bg-[#3a0206]/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="xm-offer-title"
            className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-[#f5bd55] bg-gradient-to-br from-[#fffdf9] via-[#fff1ee] to-[#ffdcd8] shadow-[0_40px_120px_rgba(0,0,0,0.6)]"
            initial={{ opacity: 0, y: 50, scale: 0.9, rotateX: 12 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 170, damping: 18 }}
          >
            <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-2" style={topCandyBar} />

            {/* header */}
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#8f0b12] via-[#d71920] to-[#8f0b12] px-5 pb-6 pt-8 text-center text-white sm:px-8">
              <span className="pointer-events-none absolute inset-0" style={candyStripes} />
              <Holly className="pointer-events-none absolute -left-3 -top-1 h-16 w-16 sm:h-20 sm:w-20" />
              <Holly className="pointer-events-none absolute -bottom-4 -right-3 h-16 w-16 rotate-180 sm:h-20 sm:w-20" />
              <Burst />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close offer details"
                className="absolute right-3 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/60 bg-white/15 text-white transition hover:bg-white hover:text-[#b3121a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a]"
              >
                <FaTimes className="h-4 w-4" />
              </button>

              <p className="relative inline-flex items-center gap-2 rounded-full border border-[#f5bd55]/70 bg-black/20 px-4 py-1 text-xs font-bold text-[#ffe08a]">
                <FaGift className="h-3 w-3" />
                Gift {String(index + 1).padStart(2, "0")} unlocked
              </p>
              <motion.h2
                id="xm-offer-title"
                className="xm-display relative mt-3 bg-gradient-to-b from-white to-[#ffe08a] bg-clip-text text-4xl font-bold uppercase leading-none text-transparent sm:text-6xl"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.2 }}
              >
                {offer.tag}
              </motion.h2>
              <p className="relative mt-2 text-sm font-semibold text-white sm:text-lg">{offer.service}</p>
              <p className="relative mx-auto mt-2 max-w-md text-xs text-white/85 sm:text-sm">{offer.summary}</p>
            </div>

            {/* body */}
            <div className="xm-scroll relative flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6">
              <section className="rounded-2xl border border-[#d71920]/15 bg-white/85 p-4 shadow-[0_8px_24px_rgba(143,11,18,0.08)] sm:p-5">
                <h3 className="text-base font-bold text-[#8f0b12] sm:text-lg">What&apos;s included</h3>
                <span className="mx-auto mt-2 block h-0.5 w-14 rounded-full bg-gradient-to-r from-[#d71920] to-[#f5bd55]" />
                <ul className="mt-3 space-y-2">
                  {offer.includes.map((t) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-[#5b2a2e] sm:text-[15px]">
                      <span className="mt-[3px] shrink-0 text-xs text-[#f5bd55]">✦</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-[#d71920]/15 bg-white/85 p-4 shadow-[0_8px_24px_rgba(143,11,18,0.08)] sm:p-5">
                <h3 className="text-base font-bold text-[#8f0b12] sm:text-lg">Eligibility</h3>
                <span className="mx-auto mt-2 block h-0.5 w-14 rounded-full bg-gradient-to-r from-[#d71920] to-[#f5bd55]" />
                <ul className="mt-3 space-y-2">
                  {offer.eligibility.map((t) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-[#5b2a2e] sm:text-[15px]">
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#e5262e] to-[#8f0b12] text-white">
                        <FaCheck className="h-2 w-2" />
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-[#d71920]/15 bg-white/85 p-4 shadow-[0_8px_24px_rgba(143,11,18,0.08)] sm:p-5">
                <h3 className="text-base font-bold text-[#8f0b12] sm:text-lg">Terms &amp; Conditions</h3>
                <span className="mx-auto mt-2 block h-0.5 w-14 rounded-full bg-gradient-to-r from-[#d71920] to-[#f5bd55]" />
                <ol className="mt-3 space-y-2">
                  {offer.terms.map((t, i) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-[#5b2a2e] sm:text-[15px]">
                      <span className="xm-display mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#f5bd55] bg-[#d71920] text-[11px] font-bold text-white">
                        {i + 1}
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 rounded-lg border border-dashed border-[#f5bd55] bg-[#fff8e6] px-3 py-2 text-xs text-[#7a3a3f]">
                  <span className="font-bold text-[#b3121a]">Validity: </span>
                  {OFFER_VALIDITY}
                </p>
                <button
                  type="button"
                  onClick={onTerms}
                  className="mt-3 text-sm font-bold text-[#d71920] underline decoration-[#f5bd55] decoration-2 underline-offset-4 transition-colors hover:text-[#8f0b12] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d71920]/40"
                >
                  View Full Terms &amp; Conditions
                </button>
              </section>
            </div>

            {/* footer */}
            <div className="relative flex shrink-0 flex-col-reverse gap-2 border-t border-[#d71920]/15 bg-white/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#d71920]/30 px-5 py-2.5 text-sm font-semibold text-[#8f0b12] transition hover:bg-[#d71920]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d71920]/40"
              >
                Back to gifts
              </button>
              <button
                type="button"
                onClick={() => onClaim(index)}
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-[#f5bd55] bg-gradient-to-b from-[#e5262e] to-[#b3121a] px-7 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(143,11,18,0.4)] transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a]"
              >
                Claim This Gift
                <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* =========================================================
   PAGE
   ========================================================= */

const Christmas = () => {
  const navHeight = useNavbarHeight();
  const stageRef = useRef(null);
  const formRef = useRef(null);
  const statusRef = useRef(Array(TOTAL).fill("closed"));
  const timersRef = useRef([]);
  const hoTimerRef = useRef(null);
  const hoIdxRef = useRef(0);

  const [status, setStatus] = useState(() => [...statusRef.current]);
  const [confetti, setConfetti] = useState(false);
  const [hoMsg, setHoMsg] = useState(null);
  const [service, setService] = useState("");
  const [serviceErr, setServiceErr] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [activeGift, setActiveGift] = useState(null); // offer modal
  const [selectedGift, setSelectedGift] = useState(null); // claimed gift (form ke saath jaata hai)

  const openCount = status.reduce((n, s) => (s === "open" ? n + 1 : n), 0);
  const allOpen = openCount === TOTAL;

  // Banner se aate hi page top se dikhe
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => {
      timersRef.current.forEach(clearTimeout);
      clearTimeout(hoTimerRef.current);
    };
  }, []);

  // saare gifts khulne par confetti
  useEffect(() => {
    if (!allOpen) return undefined;
    setConfetti(true);
    const t = setTimeout(() => setConfetti(false), 5200);
    return () => clearTimeout(t);
  }, [allOpen]);

  // auto = true -> visitor ne khud tap kiya: card khulne ke baad offer modal bhi khulta hai
  // (Open all me modal nahi khulta, warna 5 popup aa jaate)
  const openGift = (i, auto = false) => {
    if (statusRef.current[i] !== "closed") return;
    statusRef.current[i] = "opening";
    setStatus([...statusRef.current]);

    const t = setTimeout(() => {
      statusRef.current[i] = "open";
      setStatus([...statusRef.current]);
      if (auto) {
        const t2 = setTimeout(() => setActiveGift(i), 650);
        timersRef.current.push(t2);
      }
    }, 750);
    timersRef.current.push(t);
  };

  // "Claim This Gift": modal band, gift select, service pre-fill, form par scroll
  const claimGift = (i) => {
    setSelectedGift(i);
    setActiveGift(null);
    const mapped = offerCards[i].formService;
    if (mapped && !service) {
      setService(mapped);
      setServiceErr(false);
    }
    const t = setTimeout(() => scrollTo(formRef), 260);
    timersRef.current.push(t);
  };

  const openTermsFromOffer = () => setTermsOpen(true);

  const openAll = () => {
    let k = 0;
    statusRef.current.forEach((s, i) => {
      if (s !== "closed") return;
      const t = setTimeout(() => openGift(i), k * 450);
      timersRef.current.push(t);
      k += 1;
    });
  };

  const handleServiceChange = (v) => {
    setService(v);
    setServiceErr(false);
  };

  // service select nahi kiya to form submit hone se pehle roko
  const guardSubmit = (e) => {
    if (!service) {
      e.preventDefault();
      e.stopPropagation();
      setServiceErr(true);
    }
  };

  const scrollTo = (ref) => {
    if (ref.current) ref.current.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Santa pe click -> hop + naya greeting
  const sayHo = () => {
    setHoMsg(HO_MSGS[hoIdxRef.current % HO_MSGS.length]);
    hoIdxRef.current += 1;
    clearTimeout(hoTimerRef.current);
    hoTimerRef.current = setTimeout(() => setHoMsg(null), 3200);
  };

  const progressMsg =
    openCount === 0
      ? "Ho ho ho! Tap a gift to unlock your offer."
      : allOpen
      ? "All gifts unlocked! Claim your blueprint below."
      : `Nice pick! ${TOTAL - openCount} more gift${TOTAL - openCount > 1 ? "s" : ""} waiting.`;
  const santaSays = hoMsg || progressMsg;

  return (
    <main
      className="relative min-h-screen overflow-hidden text-white"
      style={{ paddingTop: navHeight, ...pageBackground }}
    >
      <style>{pageCss}</style>
      <SantaDefs />

      <Snowfall />
      {confetti && <ConfettiRain />}

      {/* candy-stripe sheen + white glows */}
      <div className="pointer-events-none absolute inset-0" style={candyStripes} />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[820px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.35),transparent_62%)]" />
      <div className="pointer-events-none absolute -left-40 top-[900px] h-[460px] w-[460px] rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-[1400px] h-[460px] w-[460px] rounded-full bg-[#f5bd55]/15 blur-3xl" />
      <Bokeh />

      {/* top candy-cane bar + fairy lights */}
      <div className="absolute inset-x-0 top-0 z-10 h-2.5" style={{ ...topCandyBar, marginTop: navHeight }} aria-hidden="true" />
      <Garland top={navHeight + 10} />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-32 sm:px-6 sm:pb-40">
        {/* =================================================
            1. HERO - baubles, Santa, trees, sleigh
        ================================================= */}
        <section className="relative pt-32 text-center sm:pt-40">
          <SleighFlight />
          <Ornaments />

          <motion.div
            className="relative z-[5]"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-end justify-center gap-4 lg:gap-8">
              <TreeArt className="xm-float hidden w-[190px] shrink-0 drop-shadow-[0_18px_22px_rgba(60,0,4,0.45)] lg:block xl:w-[230px]" />

              <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-end sm:gap-4">
                {/* Santa stage */}
                <div className="relative w-[230px] sm:w-[310px]">
                  {/* rotating light rays + golden halo */}
                  <div
                    className="xm-rays pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[600px] sm:w-[600px]"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute left-1/2 top-[48%] h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff2c2]/30 blur-3xl"
                    aria-hidden="true"
                  />

                  <motion.div
                    className="relative"
                    animate={{ y: [0, -8, 0], rotate: [0, 1.6, -1.6, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <motion.button
                      type="button"
                      onClick={sayHo}
                      aria-label="Say hi to Santa"
                      className="relative block w-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a]"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ y: -26, scale: 1.07 }}
                      transition={{ type: "spring", stiffness: 320, damping: 12 }}
                    >
                      <SantaArt className="h-auto w-full drop-shadow-[0_22px_26px_rgba(60,0,4,0.55)]" />
                      <span
                        className="xm-hi xm-display pointer-events-none absolute -right-3 -top-2 rounded-full border border-[#f5bd55] bg-white px-3 py-1 text-sm font-bold uppercase tracking-wide text-[#b3121a] shadow-[0_8px_20px_rgba(60,0,4,0.4)] sm:-right-5 sm:text-base"
                        aria-hidden="true"
                      >
                        Hi!
                      </span>
                    </motion.button>
                  </motion.div>
                </div>

                {/* speech bubble */}
                <motion.div
                  key={santaSays}
                  initial={{ opacity: 0, scale: 0.85, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 220, damping: 16 }}
                  className="relative z-10 mb-2 max-w-[260px] rounded-2xl border border-[#f5bd55] bg-white px-4 py-3 text-left text-sm font-semibold text-[#8f0b12] shadow-[0_12px_30px_rgba(60,0,4,0.4)] sm:mb-14 sm:max-w-[280px] sm:text-base"
                >
                  {santaSays}
                  <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-l border-t border-[#f5bd55] bg-white sm:-left-1.5 sm:top-auto sm:bottom-6 sm:translate-x-0 sm:-rotate-45" />
                </motion.div>
              </div>

              <TreeArt className="xm-float hidden w-[190px] shrink-0 -scale-x-100 drop-shadow-[0_18px_22px_rgba(60,0,4,0.45)] lg:block xl:w-[230px]" />
            </div>

            <h1 className="xm-display xm-title relative z-10 mt-4 text-[clamp(2.6rem,10.5vw,8rem)] font-bold uppercase leading-[1] tracking-tight text-transparent drop-shadow-[0_8px_0_rgba(90,0,6,0.55)] sm:mt-6">
              Merry Christmas
            </h1>

            <div className="mt-6 flex items-center justify-center gap-3 sm:mt-10 sm:gap-5">
              <span className="h-px w-8 bg-white/60 sm:w-24" />
              <p className="xm-display text-xl font-semibold uppercase tracking-wide sm:text-4xl">
                <span className="text-[#ffe08a]">Limited</span>{" "}
                <span className="text-white">Time Offer</span>
              </p>
              <span className="h-px w-8 bg-white/60 sm:w-24" />
            </div>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/90 sm:mt-5 sm:text-lg">
              A limited-time Christmas gift from BluConnet Media to help you
              grow your business with exclusive savings on our digital
              marketing and performance solutions.
            </p>

            <div className="relative mt-8 inline-block sm:mt-10">
              <div className="xm-pulse pointer-events-none absolute -bottom-3 left-1/2 h-6 w-[85%] -translate-x-1/2 rounded-full bg-white/70 blur-xl" />
              <button
                type="button"
                onClick={() => scrollTo(stageRef)}
                className="group relative inline-flex items-center gap-3 rounded-full border border-[#f5bd55] bg-gradient-to-b from-white to-[#ffe3e0] px-9 py-3.5 text-base font-bold text-[#b3121a] shadow-[0_10px_30px_rgba(60,0,4,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_44px_rgba(255,255,255,0.7)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a] sm:px-12 sm:py-4 sm:text-lg"
              >
                Open Your Gifts
                <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          </motion.div>
        </section>

        {/* =================================================
            2. GIFT GAME - What You Receive
        ================================================= */}
        <section ref={stageRef} className="mt-16 scroll-mt-28 sm:mt-24">
          <Reveal className="text-center">
            <div className="flex items-center justify-center gap-4 sm:gap-6">
              <CandyCane className="hidden h-16 w-auto drop-shadow-[0_6px_6px_rgba(60,0,4,0.4)] sm:block" />
              <h2 className="text-2xl font-bold sm:text-4xl">What You Receive</h2>
              <CandyCane className="hidden h-16 w-auto -scale-x-100 drop-shadow-[0_6px_6px_rgba(60,0,4,0.4)] sm:block" />
            </div>
            <span className="mx-auto mt-2 block h-0.5 w-28 rounded-full bg-gradient-to-r from-transparent via-white to-transparent" />
            <p className="mt-4 text-sm text-white/90 sm:text-base">
              A complimentary Christmas growth package. Tap each gift to unlock it.
            </p>

            {/* progress */}
            <div className="mx-auto mt-6 max-w-md">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold sm:text-sm">
                <span className="inline-flex items-baseline gap-1 text-[#ffe08a]" aria-live="polite">
                  <GiftCount value={openCount} />
                  <span>/ {TOTAL} gifts opened</span>
                </span>
                {!allOpen && (
                  <button
                    type="button"
                    onClick={openAll}
                    className="text-white/90 underline decoration-white/60 underline-offset-4 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a]"
                  >
                    Open all
                  </button>
                )}
              </div>
              <div className="h-2.5 overflow-hidden rounded-full border border-white/40 bg-black/30">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#f5bd55] via-white to-[#f5bd55]"
                  initial={false}
                  animate={{ width: `${Math.round((openCount / TOTAL) * 100)}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 18 }}
                />
              </div>
            </div>
          </Reveal>

          {/* Bento layout: 3 on top, 2 wider below */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6">
            {offerCards.map(({ Icon: CardIcon, title, text, tag }, index) => (
              <div
                key={title}
                className={`relative ${cardSpans[index] || ""}`}
                style={{ perspective: 900 }}
              >
                {status[index] === "open" ? (
                  <OfferCard
                    index={index}
                    CardIcon={CardIcon}
                    title={title}
                    text={text}
                    tag={tag}
                    onView={() => setActiveGift(index)}
                  />
                ) : (
                  <GiftSlot
                    index={index}
                    opening={status[index] === "opening"}
                    onOpen={() => openGift(index, true)}
                  />
                )}
              </div>
            ))}
          </div>

          {/* all unlocked */}
          {allOpen && (
            <motion.div
              className="relative mx-auto mt-8 max-w-2xl overflow-hidden rounded-2xl border-2 border-[#f5bd55] bg-gradient-to-r from-[#b3121a] via-[#d71920] to-[#b3121a] p-5 text-center shadow-[0_20px_60px_rgba(60,0,4,0.5)] sm:p-7"
              initial={{ opacity: 0, y: 30, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 140, damping: 15, delay: 0.3 }}
            >
              <span className="pointer-events-none absolute inset-x-0 top-0 h-1.5" style={topCandyBar} />
              <h3 className="xm-display mt-1 bg-gradient-to-b from-white to-[#ffe08a] bg-clip-text text-2xl font-bold uppercase text-transparent sm:text-4xl">
                All 5 gifts unlocked
              </h3>
              <p className="mt-2 text-sm text-white/90 sm:text-base">
                Your complete Christmas growth package is ready. Tap an offer to see its details, or tell us where to send it.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {offerCards.map((o, i) => (
                  <button
                    key={o.tag}
                    type="button"
                    onClick={() => setActiveGift(i)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#f5bd55]/70 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#b3121a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a]"
                  >
                    <span className="xm-display text-[#ffe08a]">{String(i + 1).padStart(2, "0")}</span>
                    {o.tag}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => scrollTo(formRef)}
                className="group mt-5 inline-flex items-center gap-3 rounded-full border border-[#f5bd55] bg-gradient-to-b from-white to-[#ffe3e0] px-8 py-3 text-base font-bold text-[#b3121a] shadow-[0_10px_30px_rgba(60,0,4,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_44px_rgba(255,255,255,0.6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a]"
              >
                Claim My Free Blueprint
                <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </motion.div>
          )}
        </section>

        {/* =================================================
            3. CLAIM YOUR FREE BLUEPRINT (form)
               bright festive panel + Santa peeking & waving
        ================================================= */}
        <section ref={formRef} id="claim" className="mt-36 scroll-mt-28 sm:mt-44">
          <Reveal>
            <div className="relative">
              {/* Santa peeking from behind the panel */}
              <motion.div
                className="pointer-events-none absolute -top-[104px] right-3 z-0 w-[200px] sm:-top-[148px] sm:right-14 sm:w-[270px]"
                initial={{ y: 70, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ type: "spring", stiffness: 90, damping: 12, delay: 0.3 }}
              >
                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                >
                  <PeekSanta className="h-auto w-full drop-shadow-[0_14px_16px_rgba(60,0,4,0.4)]" />
                </motion.div>
              </motion.div>

              {/* panel */}
              <div className="relative z-10 overflow-hidden rounded-3xl border-2 border-[#f5bd55] bg-gradient-to-br from-[#fffdf9] via-[#fff1ee] to-[#ffdcd8] p-5 shadow-[0_28px_80px_rgba(60,0,4,0.55)] sm:p-8 lg:p-10">
                {/* candy-stripe top, snow pattern, glows */}
                <span className="pointer-events-none absolute inset-x-0 top-0 h-2" style={topCandyBar} />
                <span
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(215,25,32,0.10) 1.5px, transparent 1.5px), radial-gradient(rgba(245,189,85,0.22) 1.5px, transparent 1.5px)",
                    backgroundSize: "34px 34px, 34px 34px",
                    backgroundPosition: "0 0, 17px 17px",
                  }}
                />
                <span className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-[#ff5a47]/15 blur-3xl" />
                <span className="pointer-events-none absolute -right-20 bottom-10 h-64 w-64 rounded-full bg-[#f5bd55]/25 blur-3xl" />

                {/* holly corners */}
                <Holly className="pointer-events-none absolute -left-3 top-1 h-20 w-20 sm:h-28 sm:w-28" />
                <Holly className="pointer-events-none absolute -bottom-3 -right-3 h-20 w-20 rotate-180 sm:h-28 sm:w-28" />

                {/* snow drift at the bottom */}
                <svg
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-9 w-full"
                  viewBox="0 0 1200 60"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M0 34 C150 6 300 56 450 30 C600 6 750 54 900 28 C1050 6 1130 40 1200 24 V60 H0 Z" fill="#ffffff" opacity="0.9" />
                </svg>

                <div className="relative grid items-center gap-8 pt-3 pb-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
                  <div className="order-2 mx-auto w-full max-w-[340px] lg:order-1 lg:max-w-none">
                    <div className="xm-float relative">
                      <LaptopArt className="relative h-auto w-full drop-shadow-[0_18px_20px_rgba(143,11,18,0.25)]" />
                      <span className="xm-tw-b pointer-events-none absolute left-[12%] top-[6%] text-2xl text-[#f5bd55]">✦</span>
                      <span className="xm-tw-c pointer-events-none absolute right-[8%] top-[18%] text-xl text-[#d71920]">✦</span>
                      <span className="xm-tw-a pointer-events-none absolute bottom-[10%] left-[44%] text-lg text-[#f5bd55]">✦</span>
                    </div>
                  </div>

                  <div className="order-1 lg:order-2 lg:border-l lg:border-[#d71920]/15 lg:pl-10">
                    <h2 className="xm-display text-3xl font-bold uppercase leading-tight text-[#8f0b12] sm:text-5xl">
                      Claim Your{" "}
                      <span className="bg-gradient-to-r from-[#d71920] to-[#ff5a47] bg-clip-text text-transparent">
                        Free Blueprint
                      </span>
                    </h2>
                    <span className="mx-auto mt-2 block h-1 w-20 rounded-full bg-gradient-to-r from-[#d71920] to-[#f5bd55]" />
                    <p className="mt-3 text-sm text-[#7a3a3f] sm:text-base">
                      Fill in your details and our team will get in touch shortly.
                    </p>

                    {/* selected gift */}
                    {selectedGift !== null && (
                      <div
                        key={`gift-${selectedGift}`}
                        className="mt-4 flex items-center gap-3 rounded-xl border border-[#f5bd55] bg-gradient-to-r from-[#fff8e6] to-white px-3 py-2.5 shadow-[0_8px_18px_rgba(143,11,18,0.08)]"
                      >
                        <FaGift className="h-4 w-4 shrink-0 text-[#d71920]" />
                        <p className="min-w-0 flex-1 text-sm text-[#5e060b]">
                          <span className="font-bold">Gift {selectedGift + 1} selected:</span>{" "}
                          <span className="notranslate" translate="no">
                            {offerCards[selectedGift].tag} - {offerCards[selectedGift].service}
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelectedGift(null)}
                          aria-label="Remove selected gift"
                          className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[#d71920] transition hover:bg-[#d71920]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d71920]/40"
                        >
                          <FaTimes className="h-3 w-3" />
                        </button>
                      </div>
                    )}

                    {/* service dropdown */}
                    <div className="xm-form relative z-30 mt-4">
                      <ServiceSelect value={service} onChange={handleServiceChange} error={serviceErr} />
                    </div>

                    <div className="xm-form relative z-10 mt-2" onSubmitCapture={guardSubmit}>
                      <BlueprintForm
                        service={service}
                        gift={
                          selectedGift !== null
                            ? `Gift ${selectedGift + 1}: ${offerCards[selectedGift].tag} - ${offerCards[selectedGift].service}`
                            : ""
                        }
                      />
                    </div>

                    {/* terms link (privacy policy ke saath) */}
                    <p className="mt-3 text-center text-xs text-[#7a3a3f] sm:text-left">
                      By claiming this offer you agree to our{" "}
                      <button
                        type="button"
                        onClick={() => setTermsOpen(true)}
                        className="font-bold text-[#d71920] underline decoration-[#f5bd55] decoration-2 underline-offset-4 transition-colors hover:text-[#8f0b12] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d71920]/40"
                      >
                        Terms &amp; Conditions
                      </button>
                      .
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* =================================================
            4. A SEASON OF GIVING
        ================================================= */}
        <section className="mt-6 sm:mt-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-2xl border border-[#f5bd55] bg-gradient-to-r from-white via-[#fff7f5] to-[#ffe3e0] p-5 shadow-[0_20px_60px_rgba(60,0,4,0.4)] sm:p-8">
              <span className="pointer-events-none absolute inset-x-0 top-0 h-1.5" style={topCandyBar} />

              {/* gold swoosh, bottom-right */}
              <svg
                viewBox="0 0 320 110"
                className="pointer-events-none absolute -bottom-2 right-0 h-24 w-64 opacity-80 sm:h-28 sm:w-80"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="xmSwoosh" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0" stopColor={GOLD} stopOpacity="0" />
                    <stop offset="0.7" stopColor={GOLD} stopOpacity="0.9" />
                    <stop offset="1" stopColor="#d71920" />
                  </linearGradient>
                </defs>
                <path d="M0 108 C110 100 220 70 320 8" fill="none" stroke="url(#xmSwoosh)" strokeWidth="2.5" />
                <path d="M40 110 C140 104 240 76 320 28" fill="none" stroke="url(#xmSwoosh)" strokeWidth="1.2" opacity="0.7" />
              </svg>

              <div className="relative flex items-center gap-4 pt-1 sm:gap-6">
                <GiftLineIcon className="h-12 w-12 shrink-0 text-[#d71920] sm:h-16 sm:w-16" />
                <span className="hidden h-14 w-px shrink-0 bg-[#d71920]/30 sm:block" />
                <div>
                  <h3 className="text-xl font-bold text-[#8f0b12] sm:text-3xl">A Season of Giving</h3>
                  <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-gray-700 sm:text-base">
                    This Christmas, we're giving businesses something more valuable than a discount. Get expert insights, discover new opportunities and unlock your next stage of business growth. Happy Holidays from all of us at BluConnet Media!
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* terms strip */}
        <p className="relative z-20 mt-6 text-center text-xs text-white/85 sm:text-sm">
          Christmas Special Gift Offer &middot;{" "}
          <button
            type="button"
            onClick={() => setTermsOpen(true)}
            className="font-bold text-[#ffe08a] underline underline-offset-4 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a]"
          >
            Terms &amp; Conditions apply
          </button>
        </p>
      </div>

      <OfferModal
        index={activeGift}
        onClose={() => setActiveGift(null)}
        onClaim={claimGift}
        onTerms={openTermsFromOffer}
      />
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />

      {/* snowy hills at the bottom of the page */}
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 w-full sm:h-32"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 62 C240 14 480 104 720 56 C960 8 1200 96 1440 44 V120 H0 Z" fill="#ffd9d9" opacity="0.75" />
        <path d="M0 84 C260 40 520 116 760 78 C1000 40 1220 110 1440 70 V120 H0 Z" fill="#ffffff" />
      </svg>
    </main>
  );
};

export default Christmas;