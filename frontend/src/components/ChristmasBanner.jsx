/**

* Christmas Premium Banner  (file/component name same: ChristmasBanner)

* ---------------------------------------------------------

* - Red + gold + white premium look, soft falling snow, golden light streaks

* - Left: 3D-style Christmas tree icon (gold star, baubles, twinkling lights)

* - Center: seamless greetings marquee (hover par pause)

*     MERRY CHRISTMAS 2026 ✦ SEASON'S GREETINGS FROM BLUCONNET MEDIA ✦ ...

* - Right: white pill button "Explore the Offer →"

* - Poora banner click karne par /blackfriday khulta hai (route same)

*

* Banner navbar ke neeche FIXED rehta hai. Navbar ki asli height

* `useNavbarHeight` se aati hai, isliye overlap nahi hota. Neeche ek khali

* spacer banner ki jagah reserve karta hai.

*/

import React from "react";

import { Link } from "react-router-dom";

import { FaArrowRight } from "react-icons/fa";

import useNavbarHeight from "../utils/useNavbarHeight";

/* marquee greetings - yahan se text badal sakte ho */

const GREETINGS = [

  "🎄 MERRY CHRISTMAS 2026",

  "🎁 CLAIM YOUR OFFER",

  "SEASON’S GREETINGS FROM BLUCONNET MEDIA",

  "WISHING YOU JOY, SUCCESS & NEW OPPORTUNITIES",

  "CELEBRATE THE SEASON",

  "LET’S GROW TOGETHER IN 2027",

  "HAPPY HOLIDAYS!",
];

/* deterministic snowflakes (no Math.random -> no flicker on re-render) */

const FLAKES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37 + 11) % 100,

  size: 2 + (i % 3),

  dur: 5 + (i % 5) * 1.4,

  delay: -((i * 1.7) % 9),

  opacity: 0.45 + (i % 4) * 0.14,
}));

const bannerCss = `

  @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&display=swap');
 
  .xm-font { font-family: 'Oswald', 'Bebas Neue', Impact, 'Arial Narrow', sans-serif; }
 
  @keyframes xmMarquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }

  @keyframes xmShine   { 0%, 55% { transform: translateX(-120%); } 100% { transform: translateX(120%); } }

  @keyframes xmTreeFloat { 0%, 100% { transform: translateY(0) rotate(-1.5deg); } 50% { transform: translateY(-3px) rotate(1.5deg); } }

  @keyframes xmSnow    { 0% { top: -8%; transform: translateX(0); } 100% { top: 108%; transform: translateX(14px); } }

  @keyframes xmTwinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
 
  .xm-track {

    display: flex;

    width: max-content;

    animation: xmMarquee 70s linear infinite;

    will-change: transform;

  }

  .xm-group { display: flex; flex-shrink: 0; align-items: center; }

  .xm-item  { display: inline-flex; align-items: center; white-space: nowrap; }
 
  .xm-banner:hover .xm-track { animation-play-state: paused; }
 
  .xm-shine {

    position: absolute; inset: 0; pointer-events: none;

    background: linear-gradient(105deg, transparent 42%, rgba(255,255,255,0.16) 50%, transparent 58%);

    animation: xmShine 7s ease-in-out infinite;

  }

  .xm-tree { animation: xmTreeFloat 3.6s ease-in-out infinite; transform-origin: 50% 90%; }

  .xm-flake {

    position: absolute; top: -8%;

    border-radius: 9999px; background: #fff;

    animation: xmSnow linear infinite;

    pointer-events: none;

  }

  .xm-light-a { animation: xmTwinkle 1.6s ease-in-out infinite; }

  .xm-light-b { animation: xmTwinkle 1.6s ease-in-out infinite 0.8s; }
 
  @media (prefers-reduced-motion: reduce) {

    .xm-track, .xm-shine, .xm-tree, .xm-flake, .xm-light-a, .xm-light-b { animation: none !important; }

  }

`;

const TreeIcon = () => (
  <svg viewBox="0 0 64 64" className="xm-tree h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="xmGreenA" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#35b873" />
        <stop offset="1" stopColor="#0d5a35" />
      </linearGradient>
      <linearGradient id="xmGreenB" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#26944f" />
        <stop offset="1" stopColor="#083f25" />
      </linearGradient>
      <linearGradient id="xmGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff0b3" />
        <stop offset="1" stopColor="#d9962a" />
      </linearGradient>
      <radialGradient id="xmBall" cx="35%" cy="30%" r="75%">
        <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
        <stop offset="0.25" stopColor="#ff5a47" />
        <stop offset="1" stopColor="#8f0b12" />
      </radialGradient>
    </defs>

    <ellipse cx="32" cy="62" rx="20" ry="2.4" fill="#000" opacity="0.28" />
    <rect x="28" y="54" width="8" height="8" rx="1.5" fill="#7a4a1d" />

    <polygon points="32,30 55,56 9,56" fill="url(#xmGreenB)" />
    <polygon points="32,19 51,42 13,42" fill="url(#xmGreenA)" />
    <polygon points="32,8 46,28 18,28" fill="url(#xmGreenA)" />

    {/* 3D side shade */}
    <polygon points="32,30 55,56 32,56" fill="#000" opacity="0.18" />
    <polygon points="32,19 51,42 32,42" fill="#000" opacity="0.16" />
    <polygon points="32,8 46,28 32,28" fill="#000" opacity="0.14" />

    <path
      d="M20 26 Q32 31 44 26"
      fill="none"
      stroke="url(#xmGold)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M15 40 Q32 47 49 40"
      fill="none"
      stroke="url(#xmGold)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M11 54 Q32 62 53 54"
      fill="none"
      stroke="url(#xmGold)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />

    <circle cx="26" cy="35" r="2.8" fill="url(#xmBall)" />
    <circle cx="39" cy="34" r="2.4" fill="url(#xmGold)" />
    <circle cx="22" cy="49" r="2.8" fill="url(#xmGold)" />
    <circle cx="33" cy="50" r="3" fill="url(#xmBall)" />
    <circle cx="44" cy="49" r="2.6" fill="url(#xmBall)" />
    <circle cx="32" cy="22" r="2" fill="url(#xmBall)" />

    <circle className="xm-light-a" cx="28" cy="16" r="1.1" fill="#fff6c9" />
    <circle className="xm-light-b" cx="37" cy="14" r="1.1" fill="#fff6c9" />
    <circle className="xm-light-b" cx="17" cy="46" r="1.1" fill="#fff6c9" />
    <circle className="xm-light-a" cx="48" cy="45" r="1.1" fill="#fff6c9" />

    <polygon
      points="32,0.5 34.1,5.4 39.4,5.8 35.4,9.2 36.6,14.4 32,11.7 27.4,14.4 28.6,9.2 24.6,5.8 29.9,5.4"
      fill="url(#xmGold)"
    />
  </svg>
);

const MarqueeSet = () => (
  <>
    {GREETINGS.map((text, i) => (
      <span
        key={text}
        className="xm-item xm-font text-[17px] font-bold uppercase leading-none tracking-wide sm:text-2xl lg:text-[34px]"
      >
        {i === 0 ? (
          <span className="bg-gradient-to-b from-[#fff6d6] to-[#f5bd55] bg-clip-text text-transparent">
            {text}
          </span>
        ) : (
          <span className="text-white">{text}</span>
        )}
        <span className="mx-4 text-[#f5bd55] sm:mx-8">✦</span>
      </span>
    ))}
  </>
);

const ChristmasBanner = () => {
  const navHeight = useNavbarHeight();

  return (
    <>
      <style>{bannerCss}</style>

      {/* Spacer: navbar ki height + banner ki height ki jagah reserve karta hai */}
      <div style={{ paddingTop: navHeight }} aria-hidden="true">
        <div className="h-[66px] sm:h-[78px] lg:h-[98px]" />
      </div>

      <Link
        to="/christmas"
        aria-label="Merry Christmas 2026 - Explore the offer"
        style={{ top: navHeight }}
        className="xm-banner group fixed inset-x-0 z-30 block h-[66px] overflow-hidden border-y border-[#f5bd55]/80 bg-gradient-to-r from-[#7a0a10] via-[#b3121a] to-[#7a0a10] shadow-[0_0_30px_rgba(179,18,26,0.55)] sm:h-[78px] lg:h-[98px]"
      >
        {/* glows: white/gold (left) + gold (right) + deep red depth (bottom) */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_7%_50%,rgba(255,255,255,0.28),transparent_42%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_93%_50%,rgba(245,189,85,0.28),transparent_42%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_130%,rgba(0,0,0,0.45),transparent_60%)]" />

        {/* candy-cane diagonal stripes */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(115deg, transparent 0px, transparent 90px, rgba(255,255,255,0.07) 90px, rgba(255,255,255,0.07) 120px)",
          }}
        />

        {/* falling snow */}
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          {FLAKES.map((f, i) => (
            <span
              key={i}
              className="xm-flake"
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

        <div className="xm-shine" />

        {/* glowing hairlines (top & bottom) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#fff2c2] to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#fff2c2] to-transparent" />

        <div className="relative z-10 mx-auto flex h-full max-w-[1920px] items-center gap-2.5 px-3 sm:gap-5 sm:px-6 lg:gap-8 lg:px-12">
          {/* LEFT - tree */}
          <div className="h-11 w-11 shrink-0 drop-shadow-[0_0_14px_rgba(255,255,255,0.45)] sm:h-14 sm:w-14 lg:h-[74px] lg:w-[74px]">
            <TreeIcon />
          </div>

          {/* CENTER - greetings marquee */}
          <div
            className="min-w-0 flex-1 overflow-hidden"
            style={{
              WebkitMaskImage:
                "linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent)",

              maskImage:
                "linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent)",
            }}
          >
            <div className="xm-track">
              {[0, 1].map((group) => (
                <div className="xm-group" key={group} aria-hidden={group === 1}>
                  <MarqueeSet />
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT - CTA */}
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#f5bd55] bg-gradient-to-b from-white to-[#ffe9e6] px-3.5 py-2 text-[11px] font-bold text-[#b3121a] shadow-[0_0_22px_rgba(255,255,255,0.45)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_0_34px_rgba(255,255,255,0.8)] sm:gap-2 sm:px-6 sm:py-3 sm:text-sm lg:px-8 lg:py-3.5 lg:text-base">
            Celebrate With Us
            <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </>
  );
};

export default ChristmasBanner;
