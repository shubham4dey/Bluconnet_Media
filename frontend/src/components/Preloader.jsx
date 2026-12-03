// import React, { useEffect, useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";

// const Preloader = ({ setIsLoading }) => {
//   const [loadingProgress, setLoadingProgress] = useState(0);

//   useEffect(() => {
//     // ⚡ ULTRA-FAST: Sirf 4 stages, 80ms ke interval par (Total ~320ms)
//     const STAGES = [30, 60, 85, 100];
//     let index = 0;

//     const timer = setInterval(() => {
//       setLoadingProgress(STAGES[index]);
//       index += 1;
//       if (index >= STAGES.length) clearInterval(timer);
//     }, 80); // ⚡ 180ms se gira kar 80ms kar diya

//     return () => clearInterval(timer);
//   }, []);

//   // ⚡ Jaise hi 100% hua, turant (50ms mein) website reveal karega
//   useEffect(() => {
//     if (loadingProgress < 100) return undefined;
//     const hideTimer = setTimeout(() => setIsLoading(false), 50); // ⚡ 200ms se gira kar 50ms
//     return () => clearTimeout(hideTimer);
//   }, [loadingProgress, setIsLoading]);

//   return (
//     <AnimatePresence>
//       <motion.div
//         className="fixed inset-0 z-[9999] bg-[#0a0e27] flex flex-col items-center justify-center"
//         exit={{ opacity: 0, scale: 1.05, filter: "blur(6px)" }}
//         transition={{ duration: 0.25, ease: "easeInOut" }} // ⚡ Exit animation bhi fast (0.45s → 0.25s)
//       >
//         {/* ===== 3D RINGS WITH BRAND COLORS ===== */}
//         <div className="relative w-48 h-48 flex items-center justify-center">
//           {/* Ring 1 – Yellow */}
//           <div
//             className="absolute w-48 h-48 rounded-full border-b-8"
//             style={{
//               borderBottomColor: "#d4e157",
//               animation: "rotate1 0.8s linear infinite", // ⚡ 1.2s → 0.8s
//             }}
//           />
//           {/* Ring 2 – Cyan */}
//           <div
//             className="absolute w-48 h-48 rounded-full border-b-8"
//             style={{
//               borderBottomColor: "#06b6d4",
//               animation: "rotate2 0.8s linear infinite", // ⚡ 1.2s → 0.8s
//             }}
//           />
//           {/* Ring 3 – Lighter Yellow */}
//           <div
//             className="absolute w-48 h-48 rounded-full border-b-8"
//             style={{
//               borderBottomColor: "#c4d94b",
//               animation: "rotate3 0.8s linear infinite", // ⚡ 1.2s → 0.8s
//             }}
//           />
//           {/* Ring 4 – Lighter Cyan */}
//           <div
//             className="absolute w-48 h-48 rounded-full border-b-8"
//             style={{
//               borderBottomColor: "#2db4d4",
//               animation: "rotate4 0.8s linear infinite", // ⚡ 1.2s → 0.8s
//             }}
//           />

//           {/* Center Text */}
//           <span className="text-white text-xs font-bold uppercase tracking-wider z-10">
//             Loading
//           </span>
//         </div>

//         {/* ===== BRAND NAME ===== */}
//         <motion.h1
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.05 }} // ⚡ 0.15s → 0.05s
//           className="text-white text-lg font-bold mt-6 tracking-tight"
//         >
//           Blu<span className="text-[#d4e157]">Connet</span>
//           <span className="text-[#06b6d4]"> Media</span>
//         </motion.h1>

//         {/* ===== PROGRESS PERCENTAGE ===== */}
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.1 }} // ⚡ 0.25s → 0.1s
//           data-i18n-skip=""
//           className="mt-2 text-[#d4e157] font-mono font-bold text-sm tabular-nums"
//         >
//           {loadingProgress}%
//         </motion.div>

//         {/* ===== INLINE KEYFRAMES ===== */}
//         <style>{`
//           @keyframes rotate1 {
//             from { transform: rotateX(50deg) rotateZ(110deg); }
//             to { transform: rotateX(50deg) rotateZ(470deg); }
//           }
//           @keyframes rotate2 {
//             from { transform: rotateX(20deg) rotateY(50deg) rotateZ(20deg); }
//             to { transform: rotateX(20deg) rotateY(50deg) rotateZ(380deg); }
//           }
//           @keyframes rotate3 {
//             from { transform: rotateX(40deg) rotateY(130deg) rotateZ(450deg); }
//             to { transform: rotateX(40deg) rotateY(130deg) rotateZ(90deg); }
//           }
//           @keyframes rotate4 {
//             from { transform: rotateX(70deg) rotateZ(270deg); }
//             to { transform: rotateX(70deg) rotateZ(630deg); }
//           }
//         `}</style>
//       </motion.div>
//     </AnimatePresence>
//   );
// };


// export default Preloader;

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

/* ------------------------------------------------------------------ */
/*  CHRISTMAS PRELOADER – Santa flies across and delivers gifts        */
/*  Usage in parent:                                                   */
/*    <AnimatePresence>                                                */
/*      {isLoading && <Preloader setIsLoading={setIsLoading} />}       */
/*    </AnimatePresence>                                               */
/*  Optional: <Preloader duration={2600} .../>  (ms, default 3400)     */
/* ------------------------------------------------------------------ */

const HOUSES = [
  { x: 12, roof: "#c62828" },
  { x: 32, roof: "#2e7d32" },
  { x: 54, roof: "#1565c0" },
  { x: 76, roof: "#8e24aa" },
];
const GIFT_COLORS = ["#e53935", "#43a047", "#fdd835", "#06b6d4"];

const SLEIGH_START_VW = -20;
const SLEIGH_END_VW = 120;
const SLEIGH_SHARE = 0.82; // sleigh finishes at 82% of the duration, rest = finale
const GIFT_FALL = 0.7; // seconds
const CHIMNEY_OFFSET = 20; // px from house centre
const GROUND = 24;
const CHIMNEY_TOP_FROM_BOTTOM = GROUND - 6 + 88;

const rand = (i, s) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ------------------------------ Reindeer ------------------------------ */
const Reindeer = ({ x, y, scale = 1, delay = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* far legs */}
    <g>
      <line className="leg leg2" style={{ animationDelay: `${delay - 0.25}s` }} x1="-12" y1="8" x2="-12" y2="32" stroke="#6d4420" strokeWidth="4" strokeLinecap="round" />
      <line className="leg" style={{ animationDelay: `${delay}s` }} x1="14" y1="8" x2="14" y2="32" stroke="#6d4420" strokeWidth="4" strokeLinecap="round" />
    </g>
    {/* tail */}
    <circle cx="-22" cy="-4" r="4" fill="#f5f5f5" />
    {/* body */}
    <ellipse cx="0" cy="0" rx="24" ry="11" fill="#8d5a2b" />
    <ellipse cx="0" cy="5" rx="18" ry="5" fill="#b9854d" opacity="0.8" />
    {/* neck + head */}
    <path d="M12 -6 L26 -26 L34 -20 L22 4 Z" fill="#8d5a2b" />
    <ellipse cx="33" cy="-27" rx="10" ry="7.5" transform="rotate(-18 33 -27)" fill="#9c6733" />
    <ellipse cx="29" cy="-34" rx="3" ry="5" transform="rotate(-30 29 -34)" fill="#6d4420" />
    <circle cx="35" cy="-30" r="1.4" fill="#111" />
    {/* nose */}
    <circle cx="42" cy="-25" r="6" fill="#ff1744" opacity="0.35" className="nose-glow" />
    <circle cx="42" cy="-25" r="3.4" fill="#ff1744" className="nose-glow" />
    {/* antlers */}
    <g stroke="#e0c08a" strokeWidth="2.2" strokeLinecap="round" fill="none">
      <path d="M30 -33 L27 -48 M27 -43 L20 -47 M27 -46 L33 -51" />
      <path d="M36 -33 L38 -47 M38 -42 L45 -45 M38 -46 L34 -52" />
    </g>
    {/* harness */}
    <path d="M-6 -10 Q4 -4 8 8" stroke="#ffd54f" strokeWidth="2" fill="none" />
    <circle cx="2" cy="-5" r="2" fill="#ffd54f" />
    {/* near legs */}
    <line className="leg" style={{ animationDelay: `${delay - 0.12}s` }} x1="-6" y1="8" x2="-6" y2="33" stroke="#7a4d24" strokeWidth="4.5" strokeLinecap="round" />
    <line className="leg leg2" style={{ animationDelay: `${delay - 0.37}s` }} x1="20" y1="8" x2="20" y2="33" stroke="#7a4d24" strokeWidth="4.5" strokeLinecap="round" />
  </g>
);

/* ------------------------------ Sleigh + Santa ------------------------------ */
const SantaSleigh = () => (
  <svg viewBox="0 0 360 140" width="340" height="132" xmlns="http://www.w3.org/2000/svg" style={{ overflow: "visible" }}>
    <defs>
      <linearGradient id="sleighRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff5252" />
        <stop offset="1" stopColor="#b71c1c" />
      </linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#ffe082" />
        <stop offset="1" stopColor="#ffb300" />
      </linearGradient>
    </defs>

    {/* reins & traces */}
    <path d="M100 68 Q170 46 232 44" stroke="#ffd54f" strokeWidth="1.6" fill="none" opacity="0.9" />
    <path d="M150 82 Q175 70 200 66" stroke="#ffd54f" strokeWidth="2" fill="none" />
    <path d="M222 62 Q240 60 262 58" stroke="#ffd54f" strokeWidth="2" fill="none" />

    {/* reindeer */}
    <Reindeer x={205} y={66} scale={0.86} delay={0.15} />
    <Reindeer x={285} y={62} scale={0.95} />

    {/* gift sack */}
    <g>
      <path d="M26 66 Q8 30 40 24 Q62 22 62 50 Q64 68 52 76 Z" fill="#8d6e63" />
      <path d="M26 66 Q40 60 52 76" stroke="#6d4c41" strokeWidth="2" fill="none" />
      <rect x="30" y="16" width="14" height="12" rx="2" fill="#43a047" />
      <rect x="35" y="16" width="4" height="12" fill="#fff59d" />
      <rect x="44" y="10" width="13" height="12" rx="2" fill="#06b6d4" transform="rotate(10 50 16)" />
      <rect x="49" y="10" width="3.5" height="12" fill="#fff" transform="rotate(10 50 16)" />
      <rect x="18" y="22" width="12" height="11" rx="2" fill="#fdd835" transform="rotate(-14 24 28)" />
    </g>

    {/* Santa */}
    <path d="M70 92 Q66 58 88 56 Q110 58 106 92 Z" fill="#d32f2f" />
    <rect x="70" y="76" width="36" height="6" fill="#212121" />
    <rect x="83" y="75" width="10" height="8" rx="1.5" fill="url(#gold)" />
    <circle cx="88" cy="46" r="11.5" fill="#f6c9a3" />
    <circle cx="94" cy="49" r="2" fill="#f48fb1" opacity="0.8" />
    <circle cx="92" cy="43" r="1.4" fill="#222" />
    <path d="M76 48 Q88 72 100 48 Q88 56 76 48 Z" fill="#fafafa" />
    <path d="M80 56 Q88 60 96 56" stroke="#e0e0e0" strokeWidth="1.5" fill="none" />
    <path d="M75 42 Q88 14 106 36 L100 44 Q88 36 75 42 Z" fill="#e53935" />
    <rect x="73" y="38" width="30" height="7" rx="3.5" fill="#fff" />
    <circle cx="108" cy="38" r="5" fill="#fff" />
    {/* arm holding reins */}
    <path d="M98 64 Q108 68 106 70" stroke="#c62828" strokeWidth="8" strokeLinecap="round" fill="none" />
    <circle cx="106" cy="70" r="4" fill="#212121" />

    {/* sleigh body */}
    <path d="M20 66 Q16 102 56 106 L134 106 Q160 102 162 74 L144 80 Q140 94 124 94 L60 94 Q44 92 42 66 Z" fill="url(#sleighRed)" />
    <path d="M24 72 Q24 98 58 101 L132 101 Q154 98 157 79" stroke="url(#gold)" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M162 74 Q176 66 172 56" stroke="url(#gold)" strokeWidth="5" fill="none" strokeLinecap="round" />
    {/* runners */}
    <path d="M6 116 Q70 122 160 114 Q180 112 178 98" stroke="url(#gold)" strokeWidth="4.5" fill="none" strokeLinecap="round" />
    <line x1="62" y1="106" x2="62" y2="117" stroke="#ffca28" strokeWidth="3" />
    <line x1="128" y1="106" x2="128" y2="115" stroke="#ffca28" strokeWidth="3" />
  </svg>
);

/* ------------------------------ Gift ------------------------------ */
const Gift = ({ color }) => (
  <svg width="26" height="26" viewBox="0 0 26 26">
    <rect x="2" y="9" width="22" height="15" rx="2" fill={color} />
    <rect x="11" y="9" width="4" height="15" fill="#fff8e1" />
    <rect x="2" y="14" width="22" height="3" fill="#fff8e1" opacity="0.85" />
    <path d="M13 9 C6 0 1 8 13 9 C25 8 20 0 13 9" stroke="#fff8e1" strokeWidth="2" fill="none" />
  </svg>
);

/* ------------------------------ House ------------------------------ */
const House = ({ x, roof, litAt }) => (
  <div
    className="absolute"
    style={{ left: `${x}vw`, bottom: GROUND - 6, width: 84, height: 100, marginLeft: -42 }}
  >
    {/* chimney */}
    <div className="absolute rounded-t-sm" style={{ left: 54, top: 12, width: 16, height: 34, background: "#6d4c41" }}>
      <div className="absolute -top-1 -left-0.5 h-2 rounded-sm" style={{ width: 20, background: "#f5f5f5" }} />
    </div>
    {/* roof */}
    <div
      className="absolute"
      style={{
        left: -5,
        top: 24,
        width: 0,
        height: 0,
        borderLeft: "47px solid transparent",
        borderRight: "47px solid transparent",
        borderBottom: `40px solid ${roof}`,
        marginLeft: 0,
        filter: "drop-shadow(0 -3px 0 #f5f5f5)",
      }}
    />
    {/* body */}
    <div className="absolute rounded-sm" style={{ left: 5, top: 60, width: 74, height: 40, background: "#1b2450", boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.08)" }}>
      {[10, 46].map((l) => (
        <motion.div
          key={l}
          className="absolute rounded-[2px]"
          style={{ left: l, top: 10, width: 18, height: 18 }}
          initial={{ backgroundColor: "#2a3470", boxShadow: "0 0 0px rgba(255,213,79,0)" }}
          animate={{ backgroundColor: "#ffd54f", boxShadow: "0 0 14px rgba(255,213,79,0.9)" }}
          transition={{ delay: litAt, duration: 0.35 }}
        />
      ))}
    </div>
  </div>
);

/* ------------------------------ Preloader ------------------------------ */
const Preloader = ({ setIsLoading, duration = 3400 }) => {
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [H] = useState(() => (typeof window !== "undefined" ? window.innerHeight : 800));

  /* progress timer – linear, synced with the sleigh */
  useEffect(() => {
    let raf;
    let doneTimer;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      setLoadingProgress(Math.round(t * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else doneTimer = setTimeout(() => setIsLoading(false), 250);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(doneTimer);
    };
  }, [duration, setIsLoading]);

  const sleighSecs = (duration * SLEIGH_SHARE) / 1000;
  const sleighTop = Math.max(Math.round(H * 0.3), 250);
  const giftStartY = sleighTop + 100;
  const giftEndY = H - CHIMNEY_TOP_FROM_BOTTOM - 22;
  const travel = Math.max(40, giftEndY - giftStartY);
  const sweep = SLEIGH_END_VW - SLEIGH_START_VW;

  const deliveries = useMemo(
    () =>
      HOUSES.map((h, i) => {
        const f = (h.x - SLEIGH_START_VW) / sweep;
        const release = f * sleighSecs;
        return { ...h, release, land: release + GIFT_FALL, color: GIFT_COLORS[i % GIFT_COLORS.length] };
      }),
    [sleighSecs, sweep]
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 55 }, (_, i) => ({
        left: rand(i, 1) * 100,
        top: rand(i, 2) * 70,
        size: 1 + rand(i, 3) * 2.2,
        dur: 1.6 + rand(i, 4) * 2.4,
        delay: rand(i, 5) * 3,
      })),
    []
  );

  const flakes = useMemo(
    () =>
      Array.from({ length: 38 }, (_, i) => ({
        left: rand(i, 6) * 100,
        size: 2 + rand(i, 7) * 4,
        dur: 4 + rand(i, 8) * 5,
        delay: -rand(i, 9) * 8,
        drift: (rand(i, 10) - 0.5) * 80,
        opacity: 0.4 + rand(i, 11) * 0.6,
      })),
    []
  );

  const trailDots = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        left: -20 - i * 18,
        top: 104 + (rand(i, 12) - 0.5) * 26,
        size: 3 + rand(i, 13) * 4,
        delay: i * 0.08,
      })),
    []
  );

  const message =
    loadingProgress < 25
      ? "Wrapping the gifts…"
      : loadingProgress < 55
      ? "Loading the sleigh…"
      : loadingProgress < 90
      ? "Delivering the magic…"
      : "Ho ho ho! Ready 🎁";

  return (
    <motion.div
      className="fixed inset-0 z-[9999] overflow-hidden flex flex-col items-center"
      style={{ background: "linear-gradient(180deg,#050a24 0%,#0a0e27 45%,#14234f 100%)" }}
      exit={{ opacity: 0, scale: 1.05, filter: "blur(6px)" }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
    >
      {/* ===== AURORA / GLOW ===== */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(60% 40% at 20% 20%, rgba(6,182,212,0.16), transparent 70%), radial-gradient(50% 35% at 85% 30%, rgba(212,225,87,0.10), transparent 70%), radial-gradient(70% 30% at 50% 100%, rgba(229,57,53,0.14), transparent 70%)",
        }}
      />

      {/* ===== STARS ===== */}
      {stars.map((s, i) => (
        <span
          key={`star-${i}`}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animation: `xTwinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
          }}
        />
      ))}

      {/* ===== MOON ===== */}
      <div
        className="absolute rounded-full"
        style={{
          top: "5%",
          right: "7%",
          width: 52,
          height: 52,
          background: "radial-gradient(circle at 35% 35%, #fffde7, #ffe9a8 70%)",
          boxShadow: "0 0 40px 10px rgba(255,236,170,0.35)",
        }}
      >
        <span className="absolute rounded-full" style={{ left: 30, top: 12, width: 9, height: 9, background: "rgba(0,0,0,0.07)" }} />
        <span className="absolute rounded-full" style={{ left: 14, top: 28, width: 12, height: 12, background: "rgba(0,0,0,0.06)" }} />
      </div>

      {/* ===== SNOWFALL ===== */}
      {flakes.map((f, i) => (
        <span
          key={`flake-${i}`}
          className="absolute rounded-full bg-white pointer-events-none"
          style={{
            left: `${f.left}%`,
            top: -10,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            filter: f.size > 4 ? "blur(0.6px)" : undefined,
            "--drift": `${f.drift}px`,
            animation: `xSnow ${f.dur}s linear ${f.delay}s infinite`,
          }}
        />
      ))}

      {/* ===== TITLE + PROGRESS ===== */}
      <div className="relative z-10 flex flex-col items-center text-center px-4" style={{ paddingTop: "5vh" }}>
        <h2
          className="font-extrabold tracking-tight text-3xl sm:text-5xl"
          style={{
            backgroundImage: "linear-gradient(100deg,#fff 20%,#ffe082 40%,#ff8a80 50%,#ffe082 60%,#fff 80%)",
            backgroundSize: "250% 100%",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            animation: "xShine 2.6s linear infinite",
            textShadow: "0 0 30px rgba(255,255,255,0.15)",
          }}
        >
          Merry Christmas
        </h2>

        <motion.h1
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="text-white text-lg font-bold mt-2 tracking-tight"
        >
          Blu<span className="text-[#d4e157]">Connet</span>
          <span className="text-[#06b6d4]"> Media</span>
        </motion.h1>

        {/* candy cane progress bar */}
        <div
          className="relative mt-4 h-3 rounded-full overflow-hidden"
          style={{
            width: "min(280px, 70vw)",
            background: "rgba(255,255,255,0.1)",
            boxShadow: "0 0 0 1px rgba(255,255,255,0.18)",
          }}
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${loadingProgress}%`,
              backgroundImage: "repeating-linear-gradient(45deg,#e53935 0 8px,#ffffff 8px 16px)",
              backgroundSize: "22.6px 22.6px",
              animation: "xStripes 0.7s linear infinite",
              boxShadow: "0 0 14px rgba(229,57,53,0.7)",
              transition: "width 80ms linear",
            }}
          />
        </div>

        <div
          data-i18n-skip=""
          className="mt-2 text-[#d4e157] font-mono font-bold text-sm tabular-nums"
        >
          {loadingProgress}%
        </div>
        <div className="mt-1 text-white/70 text-xs tracking-wide">{message}</div>
      </div>

      {/* ===== SANTA SLEIGH ===== */}
      <motion.div
        className="absolute z-20 pointer-events-none"
        style={{ top: sleighTop, left: 0, marginLeft: -170, width: 340 }}
        initial={{ x: `${SLEIGH_START_VW}vw` }}
        animate={{ x: `${SLEIGH_END_VW}vw` }}
        transition={{ duration: sleighSecs, ease: "linear" }}
      >
        <motion.div
          animate={{ y: [0, -16, 8, -12, 0], rotate: [0, -2.5, 1.5, -1.5, 0] }}
          transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity }}
          style={{ position: "relative" }}
        >
          {/* magic trail */}
          <div
            className="absolute"
            style={{
              right: 330,
              top: 108,
              width: 260,
              height: 7,
              borderRadius: 999,
              background: "linear-gradient(90deg, transparent, rgba(255,213,79,0.15), rgba(255,236,170,0.8))",
              filter: "blur(2px)",
            }}
          />
          {trailDots.map((d, i) => (
            <span
              key={i}
              className="absolute rounded-full"
              style={{
                right: 330 - d.left * -1 - 20,
                top: d.top,
                width: d.size,
                height: d.size,
                background: i % 2 ? "#ffe082" : "#fff",
                boxShadow: "0 0 8px 2px rgba(255,224,130,0.9)",
                animation: `xTwinkle 0.7s ease-in-out ${d.delay}s infinite`,
              }}
            />
          ))}
          <SantaSleigh />
        </motion.div>
      </motion.div>

      {/* ===== FALLING GIFTS + LANDING SPARKLES ===== */}
      {deliveries.map((d, i) => (
        <React.Fragment key={`drop-${i}`}>
          <motion.div
            className="absolute z-[15] pointer-events-none"
            style={{
              left: `calc(${d.x}vw + ${CHIMNEY_OFFSET}px)`,
              marginLeft: -13,
              top: giftStartY,
              opacity: 0,
            }}
            animate={{
              opacity: [0, 1, 1, 0],
              x: [-30, -16, -4, 0],
              y: [0, travel * 0.12, travel * 0.8, travel],
              scale: [0.5, 1.1, 1, 0.4],
              rotate: [-14, 12, -6, 18],
            }}
            transition={{ duration: GIFT_FALL, delay: d.release, times: [0, 0.15, 0.85, 1], ease: "easeIn" }}
          >
            <Gift color={d.color} />
          </motion.div>

          {/* burst ring */}
          <motion.div
            className="absolute z-[16] rounded-full pointer-events-none"
            style={{
              left: `calc(${d.x}vw + ${CHIMNEY_OFFSET}px)`,
              top: H - CHIMNEY_TOP_FROM_BOTTOM,
              width: 34,
              height: 34,
              marginLeft: -17,
              marginTop: -17,
              border: "2px solid #ffe082",
              boxShadow: "0 0 18px rgba(255,224,130,0.9)",
              opacity: 0,
            }}
            animate={{ scale: [0.2, 1.8], opacity: [0.95, 0] }}
            transition={{ duration: 0.55, delay: d.land - 0.05, ease: "easeOut" }}
          />
          {/* burst stars */}
          {Array.from({ length: 6 }, (_, k) => {
            const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
            return (
              <motion.span
                key={k}
                className="absolute z-[16] rounded-full pointer-events-none"
                style={{
                  left: `calc(${d.x}vw + ${CHIMNEY_OFFSET}px)`,
                  top: H - CHIMNEY_TOP_FROM_BOTTOM,
                  width: 5,
                  height: 5,
                  background: k % 2 ? "#fff" : "#ffd54f",
                  boxShadow: "0 0 8px 2px rgba(255,224,130,0.9)",
                  opacity: 0,
                }}
                animate={{ x: Math.cos(a) * 34, y: Math.sin(a) * 34 - 6, opacity: [1, 0], scale: [1, 0.2] }}
                transition={{ duration: 0.6, delay: d.land - 0.05, ease: "easeOut" }}
              />
            );
          })}
        </React.Fragment>
      ))}

      {/* ===== TOWN ===== */}
      <div className="absolute inset-x-0 bottom-0 z-[12] pointer-events-none" style={{ height: 130 }}>
        {deliveries.map((d, i) => (
          <House key={`house-${i}`} x={d.x} roof={d.roof} litAt={d.land} />
        ))}
      </div>

      {/* ===== SNOWY GROUND ===== */}
      <div
        className="absolute inset-x-0 bottom-0 z-[13] pointer-events-none"
        style={{
          height: GROUND,
          background: "linear-gradient(180deg,#ffffff,#cfe4ff)",
          borderTopLeftRadius: "50% 14px",
          borderTopRightRadius: "50% 14px",
          boxShadow: "0 -6px 24px rgba(255,255,255,0.25)",
        }}
      />

      {/* ===== KEYFRAMES ===== */}
      <style>{`
        @keyframes xTwinkle { 0%,100% { opacity: .25; transform: scale(.8); } 50% { opacity: 1; transform: scale(1.3); } }
        @keyframes xSnow {
          0% { transform: translate3d(0,-10px,0); }
          100% { transform: translate3d(var(--drift),110vh,0); }
        }
        @keyframes xShine { from { background-position: 150% 0; } to { background-position: -100% 0; } }
        @keyframes xStripes { from { background-position: 0 0; } to { background-position: 22.6px 0; } }
        @keyframes xGallop { from { transform: rotate(-30deg); } to { transform: rotate(30deg); } }
        @keyframes xNose { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
        .leg { transform-box: fill-box; transform-origin: 50% 0%; animation: xGallop .45s ease-in-out infinite alternate; }
        .leg2 { animation-direction: alternate-reverse; }
        .nose-glow { animation: xNose .6s ease-in-out infinite; }
      `}</style>
    </motion.div>
  );
};

export default Preloader;
