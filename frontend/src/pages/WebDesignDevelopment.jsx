import React, { useState, useRef, useEffect, useId } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
  FaArrowRight,
  FaCheck,
  FaMobileAlt,
  FaLaptopCode,
  FaReact,
  FaFigma,
  FaServer,
  FaCloud,
  FaShoppingCart,
  FaPlane,
  FaStar,
  FaHeart,
  FaGraduationCap,
  FaBuilding,
  FaBolt,
  FaUsers,
  FaLock,
  FaUtensils,
  FaSearch,
  FaPalette,
  FaCode,
  FaClipboardCheck,
  FaRocket,
  FaShieldAlt,
  FaHeadset,
  FaAndroid,
  FaApple,
  FaUser,
  FaEnvelope,
  FaPhoneAlt,
  FaEdit,
  FaGooglePlay,
  FaAppStoreIos,
  FaDesktop,
  FaLaptop,
} from "react-icons/fa";
import { useTheme } from "../context/ThemeContext";
import { getRecaptchaToken } from "../components/RecaptchaProtection";
import API_BASE from "../services/apiConfig";

/* =========================================================
   OUR SERVICES — fan / overlap card interaction
   (Aceternity "Interface Crafts Cards" behaviour, 6 services)
   ========================================================= */
const SERVICE_SPRING = { type: "spring", visualDuration: 0.6, bounce: 0.25 };

// One colour per card (matched by index).
const SERVICE_PALETTE = [
  { bg: "#10b981", from: "#059669" }, // emerald
  { bg: "#0ea5e9", from: "#0284c7" }, // sky
  { bg: "#8b5cf6", from: "#7c3aed" }, // violet
  { bg: "#d97706", from: "#b45309" }, // amber
  { bg: "#e11d48", from: "#be123c" }, // rose
  { bg: "#1e293b", from: "#0f172a" }, // slate
];

// Per-card fan position: y offset, rotation, stacking order (x comes from spacing).
const SERVICE_FAN = [
  { y: -20, rotate: -15, zIndex: 2 },
  { y: 20, rotate: 8, zIndex: 3 },
  { y: -80, rotate: -5, zIndex: 4 },
  { y: 20, rotate: 12, zIndex: 5 },
  { y: -50, rotate: -8, zIndex: 6 },
  { y: 20, rotate: 6, zIndex: 7 },
];

const getServiceDims = (w) => {
  if (w >= 1024)
    return {
      cardW: 300,
      cardH: 480,
      skel: 110,
      title: 24,
      desc: 13.5,
      feat: 12.5,
      pad: 16,
      peek: 230,
      maxSpacing: 165,
      minSpacing: 90,
      activeScale: 1.15,
      fan: 1,
      icon: 42,
    };
  if (w >= 640)
    return {
      cardW: 260,
      cardH: 470,
      skel: 100,
      title: 21,
      desc: 13,
      feat: 12,
      pad: 14,
      peek: 200,
      maxSpacing: 120,
      minSpacing: 60,
      activeScale: 1.1,
      fan: 0.9,
      icon: 38,
    };
  return {
    cardW: Math.round(Math.min(210, Math.max(180, w * 0.6))),
    cardH: 430,
    skel: 70,
    title: 19,
    desc: 12,
    feat: 11.5,
    pad: 12,
    peek: 140,
    minSpacing: 24,
    maxSpacing: 60,
    activeScale: 1.04,
    fan: 0.55,
    icon: 30,
  };
};

// Height of the whole stage changes smoothly (no bounce) between fan and selected state
const HEIGHT_SPRING = { type: "spring", visualDuration: 0.5, bounce: 0 };

const ServicesCardFan = ({ services, isDarkMode }) => {
  const [active, setActive] = useState(null); // index of the selected card
  const [width, setWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1200
  );
  const wrapperRef = useRef(null);
  const containerRef = useRef(null);
  const inView = useInView(wrapperRef, { once: true, amount: 0.25 });

  // Responsive dimensions from the available width
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth || window.innerWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Click / tap outside the cards, or Escape -> back to the fan
  useEffect(() => {
    const onDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setActive(null);
      }
    };
    const onKey = (e) => e.key === "Escape" && setActive(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const d = getServiceDims(width);
  const count = services.length;
  const middle = (count - 1) / 2;
  const available = Math.min(width, 1100) - d.cardW - 16;
  const spacing = Math.max(
    d.minSpacing,
    Math.min(d.maxSpacing, available / Math.max(count - 1, 1)),
  );
  // On phones, replace the overlapping desktop fan with a clean swipeable
  // card rail. This prevents cards from being clipped or squeezed on narrow screens.
  if (width < 640) {
    return (
      <div ref={wrapperRef} className="w-full">
        <div
          className="flex w-full snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-6 pt-3"
          style={{ WebkitOverflowScrolling: "touch", scrollbarWidth: "thin" }}
          aria-label="Swipe to explore our mobile app development services"
        >
          {services.map((service, index) => {
            const color = SERVICE_PALETTE[index % SERVICE_PALETTE.length];
            const Icon = service.icon;
            const selected = active === index;
            return (
              <motion.button
                key={service.title}
                type="button"
                aria-pressed={selected}
                onClick={() => setActive(selected ? null : index)}
                whileTap={{ scale: 0.98 }}
                className="relative flex min-h-[340px] w-[min(82vw,290px)] shrink-0 snap-center flex-col overflow-hidden rounded-[26px] p-5 text-left text-white shadow-xl"
                style={{
                  background: `linear-gradient(155deg, ${color.bg} 0%, ${color.from} 100%)`,
                  boxShadow: selected
                    ? "0 18px 38px -14px rgba(16,185,129,.55)"
                    : "0 14px 30px -18px rgba(15,23,42,.45)",
                  outline: selected ? "3px solid rgba(16,185,129,.35)" : "none",
                  outlineOffset: 3,
                }}
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-bold tracking-[0.16em]">
                    SERVICE 0{index + 1}
                  </span>
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                    <Icon size={27} color="#fff" />
                  </span>
                </div>
                <h3 className="mb-3 text-[21px] font-bold leading-tight">
                  {service.title}
                </h3>
                <p className="text-sm leading-relaxed text-white/90">
                  {service.body}
                </p>
                <ul className="mt-5 space-y-2.5">
                  {service.features.slice(0, selected ? service.features.length : 3).map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-xs leading-snug text-white/95">
                      <FaCheck className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <span className="mt-auto pt-5 text-xs font-semibold text-white/80">
                  {selected ? "Selected" : "Tap to highlight"} · Swipe for more
                </span>
              </motion.button>
            );
          })}
        </div>
        <div className="mt-1 flex justify-center gap-1.5" aria-hidden="true">
          {services.map((service, index) => (
            <span
              key={service.title}
              className={`h-1.5 rounded-full transition-all ${active === index ? "w-6 bg-emerald-500" : "w-1.5 bg-emerald-300/70"}`}
            />
          ))}
        </div>
      </div>
    );
  }

  const anyActive = active !== null;

  // ---- Stage geometry (all in px, measured from the top of the stage) ----
  const bulge = d.cardW * 0.105; // extra width/height caused by card rotation
  const cy = d.cardH / 2 + 80 * d.fan + bulge + 12; // vertical centre of every card
  const fanH = Math.round(cy + d.cardH / 2 + 20 * d.fan + bulge + 16); // stage height in fan state
  // Keep the expanded card below the fixed site navbar when selected.
  const activeOffsetY = width >= 1024 ? 72 : width >= 640 ? 64 : 56;
  const activeBottom = cy + activeOffsetY + (d.cardH * d.activeScale) / 2; // bottom edge of the selected card
  const stackTop = activeBottom + 28; // where the shrunk stack starts
  const activeH = Math.round(stackTop + d.peek); // stage height when a card is selected
  const otherY = stackTop + (d.cardH * 0.7) / 2 - cy; // y offset of the shrunk stack

  return (
    <div ref={wrapperRef} className="w-full">
      <motion.div
        initial={false}
        animate={{ height: anyActive ? activeH : fanH }}
        transition={HEIGHT_SPRING}
        style={{ position: "relative", width: "100%", overflow: "hidden" }}
      >
      <div
        ref={containerRef}
        onClick={() => setActive(null)}
        style={{
          position: "relative",
          margin: "0 auto",
          width: "100%",
          maxWidth: 1152,
          height: "100%",
        }}
      >
        {services.map((service, index) => {
          const fan = SERVICE_FAN[index % SERVICE_FAN.length];
          const color = SERVICE_PALETTE[index % SERVICE_PALETTE.length];
          const isActive = active === index;
          const offsetX = (index - middle) * spacing;
          const Icon = service.icon;

          const target = !inView
            ? { x: 0, y: 0, rotate: 0, scale: 0 }
            : {
                y: isActive
                  ? activeOffsetY
                  : anyActive
                    ? otherY
                    : fan.y * d.fan,
                x: isActive ? 0 : anyActive ? offsetX * 0.4 : offsetX,
                rotate: isActive
                  ? 0
                  : anyActive
                    ? 0.2 * fan.rotate
                    : fan.rotate * d.fan,
                scale: isActive ? d.activeScale : anyActive ? 0.7 : 1,
              };

          return (
            <motion.button
              key={service.title}
              type="button"
              aria-pressed={isActive}
              aria-label={service.title}
              initial={{ x: 0, y: 0, rotate: 0, scale: 0 }}
              onClick={(e) => {
                e.stopPropagation();
                setActive(index);
              }}
              animate={target}
              whileHover={
                inView
                  ? { scale: isActive ? d.activeScale : anyActive ? 0.7 : 1.05 }
                  : undefined
              }
              transition={SERVICE_SPRING}
              style={{
                position: "absolute",
                top: cy,
                left: "50%",
                width: d.cardW,
                height: d.cardH,
                marginLeft: -d.cardW / 2,
                marginTop: -d.cardH / 2,
                zIndex: isActive ? 0 : fan.zIndex,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                justifyContent: "space-between",
                overflow: "hidden",
                padding: d.pad,
                borderRadius: 24,
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                color: "#fff",
                background: color.bg,
                boxShadow: isDarkMode
                  ? "0 24px 50px -14px rgba(0,0,0,0.75), inset 0 0 0 1px rgba(255,255,255,0.08)"
                  : "0 24px 50px -14px rgba(15,23,42,0.35)",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              {/* Skeleton / icon block */}
              <div
                style={{
                  width: "100%",
                  height: d.skel,
                  flexShrink: 0,
                  borderRadius: 14,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: `linear-gradient(to right, ${color.from}, ${color.from}66)`,
                }}
              >
                <Icon size={d.icon} color="#fff" />
              </div>

              <div
                style={{ position: "relative", width: "100%", marginTop: 12 }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    opacity: 0.8,
                    marginBottom: 4,
                  }}
                >
                  Service 0{index + 1}
                </div>
                <motion.h3
                  layoutId={`${service.title}-title`}
                  style={{
                    margin: 0,
                    maxWidth: "94%",
                    fontSize: d.title,
                    lineHeight: 1.15,
                    fontWeight: 500,
                    color: "#fff",
                  }}
                >
                  {service.title}
                </motion.h3>

                <AnimatePresence mode="popLayout">
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, x: 20, y: 20, height: 0 }}
                      animate={{ opacity: 1, x: 0, y: 0, height: "auto" }}
                      exit={{ opacity: 0, x: 40, y: 40 }}
                      transition={SERVICE_SPRING}
                      style={{ overflow: "hidden" }}
                    >
                      <p
                        style={{
                          margin: "10px 0 0",
                          fontSize: d.desc,
                          lineHeight: 1.4,
                          color: "rgba(255,255,255,0.85)",
                        }}
                      >
                        {service.body}
                      </p>
                      <ul
                        style={{
                          listStyle: "none",
                          margin: "10px 0 0",
                          padding: 0,
                        }}
                      >
                        {service.features.map((feature, i) => (
                          <motion.li
                            key={feature}
                            initial={{ opacity: 0, x: 12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              ...SERVICE_SPRING,
                              delay: 0.08 + i * 0.05,
                            }}
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 8,
                              fontSize: d.feat,
                              lineHeight: 1.3,
                              color: "rgba(255,255,255,0.95)",
                              marginTop: i ? 4 : 0,
                            }}
                          >
                            <FaCheck
                              size={10}
                              color="#fff"
                              style={{
                                flexShrink: 0,
                                marginTop: 3,
                                opacity: 0.9,
                              }}
                            />
                            {feature}
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.button>
          );
        })}
      </div>
      </motion.div>
    </div>
  );
};

/* =========================================================
   CAPABILITIES — expandable cards (Aceternity "Expandable Card Standard")
   ========================================================= */
const useOutsideClick = (ref, callback) => {
  useEffect(() => {
    const listener = (event) => {
      // Do nothing if the click is on the target element or its children
      if (!ref.current || ref.current.contains(event.target)) return;
      callback(event);
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, callback]);
};

const CloseIcon = () => (
  <motion.svg
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0, transition: { duration: 0.05 } }}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4 text-black"
  >
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </motion.svg>
);

// Shows the Cloudinary image when a URL is set; falls back to the icon tile.
const CapabilityVisual = ({ item, className, iconClass, tile }) => {
  const [failed, setFailed] = useState(false);
  const Icon = item.icon;
  if (item.image && !failed) {
    return (
      <img
        src={item.image}
        alt={item.title}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`${className} object-cover`}
      />
    );
  }
  return (
    <div className={`${className} flex items-center justify-center ${tile}`}>
      <Icon className={iconClass} />
    </div>
  );
};

const CapabilitiesExpandable = ({ items, isDarkMode, onCta }) => {
  const [active, setActive] = useState(null);
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") setActive(null);
    };
    document.body.style.overflow = active ? "hidden" : "";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [active]);

  useOutsideClick(ref, () => setActive(null));

  const tile = isDarkMode
    ? "bg-gradient-to-br from-[#d4e157] to-[#06b6d4] text-[#0a0e27]"
    : "bg-gradient-to-br from-emerald-500 to-cyan-600 text-white";
  const ctaModal = isDarkMode
    ? "bg-gradient-to-r from-[#d4e157] to-[#06b6d4] text-[#0a0e27]"
    : "bg-gradient-to-r from-emerald-500 to-cyan-600 text-white";
  const ctaRow = isDarkMode
    ? "bg-white/10 text-white hover:bg-[#d4e157] hover:text-[#0a0e27]"
    : "bg-gray-100 text-gray-900 hover:bg-emerald-500 hover:text-white";
  const rowCard = isDarkMode
    ? "border-white/10 bg-[#0b0d18]/90 hover:border-[#d4e157]/30 hover:shadow-black/40"
    : "border-gray-200 bg-white hover:border-emerald-200 hover:shadow-gray-200/80";
  const titleText = isDarkMode ? "text-white" : "text-gray-950";
  const mutedText = isDarkMode ? "text-gray-400" : "text-gray-600";
  const surface = isDarkMode
    ? "bg-[#0b0d18] border border-white/10"
    : "bg-white";
  const check = isDarkMode ? "text-[#d4e157]" : "text-emerald-600";

  return (
    <>
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] h-full w-full bg-black/40"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {active ? (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.button
              key={`button-${active.title}-${id}`}
              type="button"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.05 } }}
              className="absolute right-5 top-5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-md lg:hidden"
              onClick={() => setActive(null)}
              aria-label="Close"
            >
              <CloseIcon />
            </motion.button>

            <motion.div
              layoutId={`card-${active.title}-${id}`}
              ref={ref}
              className={`flex h-fit max-h-[88dvh] w-full max-w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl sm:max-w-[560px] sm:rounded-3xl ${surface}`}
            >
              <motion.div
                layoutId={`image-${active.title}-${id}`}
                className="shrink-0 overflow-hidden"
              >
                <CapabilityVisual
                  item={active}
                  className="h-36 w-full sm:h-64"
                  iconClass="h-16 w-16 sm:h-20 sm:w-20"
                  tile={tile}
                />
              </motion.div>

              <div className="min-h-0 overflow-y-auto">
                <div className="flex items-start justify-between gap-3 p-4 sm:p-5">
                  <div className="min-w-0 flex-1 text-left">
                    <motion.h3
                      layoutId={`title-${active.title}-${id}`}
                      className={`text-base font-bold text-left sm:text-lg ${titleText}`}
                    >
                      {active.title}
                    </motion.h3>
                    <motion.p
                      layoutId={`description-${active.title}-${id}`}
                      className={`mt-1 text-xs leading-relaxed text-left sm:text-sm ${mutedText}`}
                    >
                      {active.desc}
                    </motion.p>
                  </div>

                  <motion.button
                    layoutId={`button-${active.title}-${id}`}
                    type="button"
                    onClick={() => {
                      setActive(null);
                      setTimeout(() => onCta && onCta(), 350);
                    }}
                    className={`shrink-0 rounded-full px-3 py-2 text-xs font-bold sm:px-5 sm:py-3 sm:text-sm ${ctaModal}`}
                  >
                    Get a Quote
                  </motion.button>
                </div>

                <div className="relative px-4 pb-4 pt-1 sm:px-5 sm:pb-5">
                  <motion.div
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={`flex max-h-40 flex-col items-start gap-2 overflow-auto text-xs sm:max-h-48 sm:gap-3 sm:text-sm [scrollbar-width:none] [-ms-overflow-style:none] [-webkit-overflow-scrolling:touch] ${mutedText}`}
                  >
                    <p
                      className={`text-[11px] font-bold uppercase tracking-wider sm:text-xs ${titleText}`}
                    >
                      What we typically build
                    </p>
                    <ul className="space-y-2">
                      {active.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-left">
                          <FaCheck
                            className={`mt-1 h-3 w-3 shrink-0 ${check}`}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Two cards per row on tablet/desktop, one on mobile */}
      <ul className="mx-auto grid w-full max-w-6xl list-none grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
        {items.map((item) => (
          <motion.li
            layoutId={`card-${item.title}-${id}`}
            key={`card-${item.title}-${id}`}
            role="button"
            tabIndex={0}
            onClick={() => setActive(item)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActive(item);
              }
            }}
            className={`flex h-full cursor-pointer items-start gap-5 rounded-2xl border p-5 text-left shadow-sm transition-shadow duration-300 hover:shadow-xl sm:gap-6 sm:p-6 ${rowCard}`}
          >
            <motion.div
              layoutId={`image-${item.title}-${id}`}
              className="shrink-0 overflow-hidden rounded-2xl"
            >
              <CapabilityVisual
                item={item}
                className="h-20 w-20 sm:h-28 sm:w-28"
                iconClass="h-8 w-8 sm:h-10 sm:w-10"
                tile={tile}
              />
            </motion.div>

            <div className="flex min-w-0 flex-1 flex-col items-start">
              <motion.h3
                layoutId={`title-${item.title}-${id}`}
                className={`text-lg font-semibold leading-snug sm:text-xl ${titleText}`}
              >
                {item.title}
              </motion.h3>
              <motion.p
                layoutId={`description-${item.title}-${id}`}
                className={`mt-1.5 text-sm leading-relaxed sm:text-[15px] ${mutedText}`}
              >
                {item.desc}
              </motion.p>
              <motion.button
                layoutId={`button-${item.title}-${id}`}
                type="button"
                tabIndex={-1}
                className={`mt-4 rounded-full px-5 py-2.5 text-sm font-bold ${ctaRow}`}
              >
                Explore
              </motion.button>
            </div>
          </motion.li>
        ))}
      </ul>
    </>
  );
};

/* =========================================================
   HERO — floating 3D-style phone illustration (theme aware)
   ========================================================= */
const HeroPhoneIllustration = ({ isDarkMode }) => {
  const card = isDarkMode
    ? "bg-[#0b0d18] border border-white/10 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.7)]"
    : "bg-white border border-emerald-100 shadow-[0_18px_40px_-10px_rgba(16,185,129,0.35)]";
  const accentIcon = isDarkMode ? "text-[#d4e157]" : "text-emerald-600";
  const androidIcon = isDarkMode ? "text-[#a5d83d]" : "text-emerald-500";
  const ring = isDarkMode ? "border-[#d4e157]/25" : "border-emerald-300/60";
  const ring2 = isDarkMode ? "border-[#06b6d4]/30" : "border-teal-300/60";

  const float = (duration, delay = 0, amp = 10) => ({
    animate: { y: [0, -amp, 0] },
    transition: { duration, delay, repeat: Infinity, ease: "easeInOut" },
  });

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex h-[420px] w-[320px] items-center justify-center md:h-[460px] md:w-[360px]"
    >
      {/* Soft glowing circle */}
      <div
        className={`absolute h-[300px] w-[300px] rounded-full blur-2xl md:h-[340px] md:w-[340px] ${
          isDarkMode
            ? "bg-gradient-to-br from-[#d4e157]/20 to-[#06b6d4]/20"
            : "bg-gradient-to-br from-emerald-200/80 to-teal-100/40"
        }`}
      />

      {/* Orbit rings */}
      <motion.div
        className={`absolute h-[290px] w-[290px] rounded-full border md:h-[330px] md:w-[330px] ${ring}`}
        animate={{ scale: [1, 1.05, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className={`absolute h-[130px] w-[330px] -rotate-[18deg] rounded-[50%] border-2 md:w-[360px] ${ring2}`}
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Ground shadow */}
      <div
        className={`absolute bottom-6 h-5 w-40 rounded-[50%] blur-md ${
          isDarkMode ? "bg-[#d4e157]/20" : "bg-emerald-500/30"
        }`}
      />

      {/* Phone */}
      <div className="relative rotate-[8deg]">
        <motion.div
          {...float(6, 0, 8)}
          className={`relative h-[360px] w-[178px] rounded-[2.4rem] p-[7px] md:h-[390px] md:w-[192px] ${
            isDarkMode
              ? "bg-gradient-to-b from-[#1b2030] to-[#0b0d18] ring-1 ring-white/15 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)]"
              : "bg-gradient-to-b from-teal-800 to-emerald-950 ring-1 ring-emerald-900/30 shadow-[0_30px_60px_-15px_rgba(6,95,70,0.55)]"
          }`}
        >
          <div
            className={`relative h-full w-full overflow-hidden rounded-[2rem] bg-gradient-to-br ${
              isDarkMode
                ? "from-[#a5d83d] via-[#10b981] to-[#06b6d4]"
                : "from-emerald-300 via-emerald-500 to-teal-600"
            }`}
          >
            {/* notch */}
            <div className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black/80" />
            {/* glossy highlight */}
            <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
            {/* faint app UI */}
            <div className="absolute inset-x-4 top-12 space-y-3">
              <div className="h-3 w-1/2 rounded-full bg-white/30" />
              <div className="h-20 rounded-2xl bg-white/20" />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-14 rounded-xl bg-white/15" />
                <div className="h-14 rounded-xl bg-white/15" />
              </div>
              <div className="h-8 rounded-xl bg-white/25" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Floating icon cards */}
      <motion.div
        {...float(4.5, 0.2, 12)}
        className={`absolute left-1 top-[96px] flex h-16 w-16 items-center justify-center rounded-2xl ${card}`}
      >
        <FaAndroid className={`h-8 w-8 ${androidIcon}`} />
      </motion.div>

      <motion.div
        {...float(5.2, 0.8, 10)}
        className={`absolute right-0 top-[130px] flex h-[72px] w-[72px] items-center justify-center rounded-2xl ${card}`}
      >
        <FaRocket className={`h-8 w-8 ${accentIcon}`} />
      </motion.div>

      <motion.div
        {...float(5.8, 0.4, 9)}
        className={`absolute bottom-[64px] left-[74px] flex h-[68px] w-[68px] items-center justify-center rounded-2xl ${card}`}
      >
        <FaApple className={`h-8 w-8 ${accentIcon}`} />
      </motion.div>
    </div>
  );
};

/* =========================================================
   BUILT TO PERFORM ON EVERY DEVICE — feature card + device showcase
   (theme aware via isDarkMode; devices are built with React + CSS)
   ========================================================= */
const SHOWCASE_W = 560;
const SHOWCASE_H = 450;

const getScreenPalette = (isDarkMode) =>
  isDarkMode
    ? {
        bg: "linear-gradient(140deg,#0b0d18 0%,#0f2f26 32%,#0e8a63 70%,#06b6d4 112%)",
        waveA: "rgba(212,225,87,0.20)",
        waveB: "rgba(6,182,212,0.30)",
        mark: "#d4e157",
        title: "#ffffff",
        sub: "#d4e157",
      }
    : {
        bg: "linear-gradient(140deg,#ffffff 0%,#e3fbee 26%,#7ee2b0 58%,#12b981 100%)",
        waveA: "rgba(255,255,255,0.40)",
        waveB: "rgba(4,120,87,0.30)",
        mark: "#0f9d6b",
        title: "#064e3b",
        sub: "#047857",
      };

const BluMark = ({ size, color }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    stroke={color}
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M41 24a17 17 0 1 1-7-13.8" />
    <path d="M14 24.5l8 8L41 12" />
  </svg>
);

const BluLogo = ({ s, vertical, mark, title, sub }) => (
  <div
    className={`flex items-center ${
      vertical
        ? "flex-col gap-[3px] text-center"
        : "flex-row gap-[10px] text-left"
    }`}
  >
    <BluMark size={mark} color={s.mark} />
    <div className="leading-none">
      <div
        style={{
          fontSize: title,
          fontWeight: 800,
          letterSpacing: "-0.02em",
          color: s.title,
        }}
      >
        BluConnet
      </div>
      <div
        style={{
          fontSize: sub,
          fontWeight: 700,
          letterSpacing: "0.32em",
          color: s.sub,
          marginTop: Math.max(2, title * 0.18),
          paddingLeft: vertical ? "0.32em" : 0,
        }}
      >
        MEDIA
      </div>
    </div>
  </div>
);

const DeviceScreen = ({ s, children }) => (
  <div
    className="relative h-full w-full overflow-hidden"
    style={{ background: s.bg }}
  >
    <svg
      viewBox="0 0 200 120"
      preserveAspectRatio="none"
      className="absolute inset-x-0 bottom-0 h-[58%] w-full"
      aria-hidden="true"
    >
      <path
        d="M0 70 C30 50 60 50 95 66 C130 82 160 90 200 62 V120 H0 Z"
        fill={s.waveA}
      />
      <path
        d="M0 92 C35 76 70 80 105 94 C140 108 170 104 200 84 V120 H0 Z"
        fill={s.waveB}
      />
    </svg>
    <div className="absolute inset-0 flex items-center justify-center pb-[6%]">
      {children}
    </div>
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          "linear-gradient(115deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 38%)",
      }}
    />
  </div>
);

// Entrance + gentle float + hover wrapper for any absolutely placed item
const FloatIn = ({
  children,
  style,
  amp = 8,
  duration = 6,
  delay = 0,
  enterDelay = 0,
  hoverScale = 1.03,
}) => (
  <motion.div
    className="absolute"
    style={style}
    initial={{ opacity: 0, y: 24, scale: 0.94 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true }}
    transition={{ delay: enterDelay, duration: 0.7, ease: "easeOut" }}
  >
    <motion.div
      animate={{ y: [0, -amp, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
      whileHover={{ scale: hoverScale }}
    >
      {children}
    </motion.div>
  </motion.div>
);

const ShowcaseLaptop = ({ s, isDarkMode }) => (
  <div className="relative" style={{ width: 330, height: 224 }}>
    {/* Lid */}
    <div className="absolute left-[20px] top-0 h-[192px] w-[290px] rounded-t-[14px] bg-gradient-to-b from-[#2b3038] to-[#0f1216] p-[6px] shadow-[0_20px_40px_-14px_rgba(0,0,0,0.55)] ring-1 ring-white/20">
      <div className="relative h-full w-full overflow-hidden rounded-[7px]">
        <DeviceScreen s={s}>
          <BluLogo s={s} mark={40} title={22} sub={10} />
        </DeviceScreen>
        <span className="absolute left-1/2 top-[3px] z-10 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-black/60" />
      </div>
    </div>
    {/* Keyboard deck */}
    <div
      className="absolute left-0 top-[192px] h-[22px] w-full"
      style={{
        clipPath: "polygon(6% 0, 94% 0, 100% 100%, 0 100%)",
        background: isDarkMode
          ? "linear-gradient(180deg,#3b4152 0%,#1f2433 60%,#121522 100%)"
          : "linear-gradient(180deg,#f1f5f9 0%,#cbd5e1 55%,#94a3b8 100%)",
      }}
    >
      <div
        className="absolute inset-x-[10%] inset-y-[3px] opacity-70"
        style={{
          background: isDarkMode
            ? "repeating-linear-gradient(90deg, rgba(255,255,255,0.10) 0 3px, transparent 3px 7px)"
            : "repeating-linear-gradient(90deg, rgba(15,23,42,0.18) 0 3px, transparent 3px 7px)",
        }}
      />
    </div>
    {/* Front lip */}
    <div
      className="absolute left-0 top-[214px] h-[8px] w-full rounded-b-[14px]"
      style={{
        background: isDarkMode
          ? "linear-gradient(180deg,#2a2f40,#0f121c)"
          : "linear-gradient(180deg,#cbd5e1,#64748b)",
      }}
    >
      <span className="absolute left-1/2 top-0 h-[4px] w-14 -translate-x-1/2 rounded-b-md bg-black/25" />
    </div>
  </div>
);

const ShowcasePhone = ({ s }) => (
  <div
    className="relative rounded-[20px] bg-gradient-to-b from-[#4b5563] via-[#111827] to-[#374151] p-[4px] shadow-[0_24px_40px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/25"
    style={{ width: 100, height: 196 }}
  >
    <div className="relative h-full w-full overflow-hidden rounded-[16px]">
      <DeviceScreen s={s}>
        <BluLogo s={s} vertical mark={26} title={11} sub={6} />
      </DeviceScreen>
      <span className="absolute left-1/2 top-[5px] z-10 h-[10px] w-10 -translate-x-1/2 rounded-full bg-black/85" />
    </div>
    <span className="absolute -left-[2px] top-[44px] h-6 w-[2px] rounded-l bg-[#6b7280]" />
    <span className="absolute -right-[2px] top-[60px] h-9 w-[2px] rounded-r bg-[#6b7280]" />
  </div>
);

const ShowcaseTablet = ({ s }) => (
  <div
    className="relative rounded-[16px] bg-gradient-to-b from-[#4b5563] via-[#111827] to-[#374151] p-[5px] shadow-[0_24px_40px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/25"
    style={{ width: 122, height: 166 }}
  >
    <div className="relative h-full w-full overflow-hidden rounded-[11px]">
      <DeviceScreen s={s}>
        <BluLogo s={s} vertical mark={30} title={13} sub={6.5} />
      </DeviceScreen>
      <span className="absolute left-1/2 top-[3px] z-10 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-black/70" />
    </div>
  </div>
);

const DeviceShowcase = ({ isDarkMode }) => {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(null);

  // Scale the fixed-size illustration to whatever width the column gives us
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () =>
      setScale(Math.min(el.clientWidth / SHOWCASE_W, 1.2) || 1);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const s = getScreenPalette(isDarkMode);
  const card = isDarkMode
    ? "bg-[#0b0d18] border border-white/10 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.7)]"
    : "bg-white border border-emerald-100 shadow-[0_18px_40px_-10px_rgba(16,185,129,0.35)]";
  const androidIcon = isDarkMode ? "text-[#a5d83d]" : "text-emerald-500";
  const appleIcon = isDarkMode ? "text-white" : "text-gray-900";
  const accentIcon = isDarkMode ? "text-[#d4e157]" : "text-emerald-600";

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label="A laptop, smartphone and tablet showing a BluConnet Media app"
      className="relative w-full"
      style={{ height: SHOWCASE_H * (scale || 1) }}
    >
      <div
        className="absolute left-1/2 top-0"
        style={{
          width: SHOWCASE_W,
          height: SHOWCASE_H,
          transform: `translateX(-50%) scale(${scale || 1})`,
          transformOrigin: "top center",
          visibility: scale ? "visible" : "hidden",
        }}
      >
        {/* Ambient glow */}
        <div
          aria-hidden="true"
          className={`absolute rounded-full blur-3xl ${
            isDarkMode
              ? "bg-gradient-to-br from-[#d4e157]/10 to-[#06b6d4]/10"
              : "bg-gradient-to-br from-emerald-200/70 to-teal-100/30"
          }`}
          style={{ left: 80, top: 60, width: 400, height: 340 }}
        />

        {/* Dotted orbit */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${SHOWCASE_W} ${SHOWCASE_H}`}
          className="absolute inset-0 h-full w-full"
        >
          <motion.path
            d="M30 300 A250 250 0 0 1 530 300"
            fill="none"
            stroke={isDarkMode ? "rgba(212,225,87,0.45)" : "rgba(16,185,129,0.55)"}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="2 7"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          />
        </svg>

        {/* Glowing platform */}
        <motion.div
          aria-hidden="true"
          className={`absolute rounded-full blur-2xl ${
            isDarkMode ? "bg-[#d4e157]/25" : "bg-emerald-400/40"
          }`}
          style={{ left: 60, top: 352, width: 440, height: 64 }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          aria-hidden="true"
          className="absolute"
          style={{ left: 30, top: 295, width: 500, height: 118 }}
        >
          <div
            className={`absolute inset-x-0 rounded-[50%] ${
              isDarkMode ? "bg-[#070912]" : "bg-emerald-100"
            }`}
            style={{ top: 14, height: 100 }}
          />
          <div
            className={`absolute inset-x-0 top-0 rounded-[50%] border ${
              isDarkMode
                ? "border-white/10 bg-gradient-to-b from-[#161b2e] to-[#0b0d18]"
                : "border-emerald-100 bg-gradient-to-b from-white to-emerald-50"
            }`}
            style={{ height: 100 }}
          >
            <div
              className={`absolute rounded-[50%] ring-2 ${
                isDarkMode
                  ? "bg-[#0b0d18] ring-[#d4e157]/40"
                  : "bg-emerald-50/70 ring-emerald-300/60"
              }`}
              style={{ inset: "12px 20px" }}
            />
          </div>
        </div>

        {/* Laptop */}
        <FloatIn
          style={{ left: 115, top: 108, zIndex: 10 }}
          amp={6}
          duration={6.5}
          enterDelay={0.1}
          hoverScale={1.02}
        >
          <ShowcaseLaptop s={s} isDarkMode={isDarkMode} />
        </FloatIn>

        {/* Smartphone */}
        <FloatIn
          style={{ left: 76, top: 170, zIndex: 20, rotate: -8 }}
          amp={8}
          duration={5.4}
          delay={0.4}
          enterDelay={0.25}
        >
          <ShowcasePhone s={s} />
        </FloatIn>

        {/* Tablet */}
        <FloatIn
          style={{ left: 388, top: 196, zIndex: 20, rotate: 8 }}
          amp={7}
          duration={6}
          delay={0.8}
          enterDelay={0.35}
        >
          <ShowcaseTablet s={s} />
        </FloatIn>

        {/* Floating platform cards */}
        <FloatIn
          style={{ left: 71, top: 98, zIndex: 30 }}
          amp={10}
          duration={4.6}
          delay={0.2}
          enterDelay={0.45}
          hoverScale={1.08}
        >
          <div
            className={`flex h-[58px] w-[58px] items-center justify-center rounded-2xl ${card}`}
          >
            <FaAndroid className={`h-8 w-8 ${androidIcon}`} />
          </div>
        </FloatIn>
        <FloatIn
          style={{ left: 441, top: 109, zIndex: 30 }}
          amp={9}
          duration={5.2}
          delay={0.7}
          enterDelay={0.55}
          hoverScale={1.08}
        >
          <div
            className={`flex h-[58px] w-[58px] items-center justify-center rounded-2xl ${card}`}
          >
            <FaApple className={`h-8 w-8 ${appleIcon}`} />
          </div>
        </FloatIn>
        <FloatIn
          style={{ left: 249, top: 376, zIndex: 30 }}
          amp={5}
          duration={5.8}
          delay={0.5}
          enterDelay={0.65}
          hoverScale={1.08}
        >
          <div
            className={`flex h-[62px] w-[62px] items-center justify-center rounded-2xl ${card}`}
          >
            <FaDesktop className={`h-8 w-8 ${accentIcon}`} />
          </div>
        </FloatIn>
      </div>
    </div>
  );
};

const BuiltForEveryDevice = ({ isDarkMode, theme }) => {
  const tone = {
    android: isDarkMode ? "text-[#a5d83d]" : "text-emerald-500",
    apple: isDarkMode ? "text-white" : "text-gray-900",
    accent: isDarkMode ? "text-[#d4e157]" : "text-emerald-600",
    blue: isDarkMode ? "text-[#06b6d4]" : "text-sky-500",
  };

  const benefits = [
    {
      text: "Native performance on both platforms",
      icons: [
        { Icon: FaAndroid, cls: tone.android },
        { Icon: FaApple, cls: tone.apple },
      ],
    },
    {
      text: "Secure, scalable architecture",
      icons: [{ Icon: FaShieldAlt, cls: tone.accent }],
    },
    {
      text: "App Store & Play Store ready",
      icons: [
        { Icon: FaGooglePlay, cls: tone.android },
        { Icon: FaAppStoreIos, cls: tone.blue },
      ],
    },
    {
      text: "Ongoing support and growth",
      icons: [{ Icon: FaHeadset, cls: tone.accent }],
    },
  ];

  const cardSurface = isDarkMode
    ? "border-white/10 bg-[#0b0d18]/90 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
    : "border-emerald-100 bg-white shadow-[0_30px_80px_-30px_rgba(16,185,129,0.4)]";
  const ringGlow = isDarkMode
    ? "from-[#d4e157]/30 via-[#06b6d4]/10 to-[#06b6d4]/30"
    : "from-emerald-300/70 via-teal-100/50 to-emerald-300/60";
  const rowBg = isDarkMode
    ? "bg-white/[0.04] hover:bg-white/[0.08]"
    : "bg-emerald-50/70 hover:bg-emerald-50";
  const checkBg = isDarkMode
    ? "bg-gradient-to-br from-[#d4e157] to-[#06b6d4] text-[#0a0e27] shadow-[0_6px_14px_rgba(212,225,87,0.3)]"
    : "bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-[0_6px_14px_rgba(16,185,129,0.35)]";
  const underline = isDarkMode ? "stroke-[#d4e157]" : "stroke-emerald-500";

  return (
    <div className="relative mx-auto mt-20 max-w-6xl">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-8">
        {/* ---------- Left: feature card ---------- */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          whileHover={{ y: -4 }}
          className="group relative"
        >
          <div
            aria-hidden="true"
            className={`absolute -inset-1 rounded-[2.2rem] bg-gradient-to-br ${ringGlow} opacity-50 blur-md transition duration-700 group-hover:opacity-90`}
          />
          <div
            className={`relative rounded-[2rem] border p-6 sm:p-9 ${cardSurface}`}
          >
            <div
              className={`mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold sm:text-sm ${theme.accentBorder} ${theme.accentBg} ${theme.accent}`}
            >
              <FaLaptop className="h-4 w-4" />
              Cross-Platform Performance
            </div>

            <h3
              className={`mb-5 text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.6rem] ${theme.text}`}
            >
              Built to perform on{" "}
              <br className="hidden sm:block" />
              <span className="relative inline-block">
                <span
                  className={`bg-clip-text text-transparent bg-gradient-to-r ${theme.gradientText}`}
                >
                  every device
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 14"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full"
                >
                  <motion.path
                    d="M4 10 C 50 2, 120 2, 196 8"
                    fill="none"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className={underline}
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
                  />
                </svg>
              </span>
            </h3>

            <p
              className={`mb-7 text-sm leading-relaxed sm:text-base ${theme.muted}`}
            >
              Whether your users are on Android or iOS, phone or tablet, we
              deliver consistent, responsive experiences that feel native
              everywhere.
            </p>

            <ul className="space-y-3">
              {benefits.map((item, i) => (
                <motion.li
                  key={item.text}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + i * 0.08, duration: 0.45 }}
                  whileHover={{ x: 4 }}
                  className={`flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors duration-300 sm:gap-4 sm:px-4 ${rowBg}`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${checkBg}`}
                  >
                    <FaCheck className="h-3.5 w-3.5" />
                  </span>
                  <span
                    className={`min-w-0 flex-1 text-sm font-semibold sm:text-base ${theme.text}`}
                  >
                    {item.text}
                  </span>
                  <span className="flex shrink-0 items-center gap-2.5">
                    {item.icons.map(({ Icon, cls }, k) => (
                      <Icon
                        key={k}
                        aria-hidden="true"
                        className={`h-5 w-5 sm:h-6 sm:w-6 ${cls}`}
                      />
                    ))}
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>
        </motion.div>

        {/* ---------- Right: device showcase ---------- */}
        <DeviceShowcase isDarkMode={isDarkMode} />
      </div>
    </div>
  );
};

const WebDesignDevelopment = () => {
  const { isDarkMode } = useTheme();
  const formRef = useRef(null);

  // Match the Email Marketing reference page palette exactly.
  // Layout, sections, component structure and interactions remain unchanged.
  const theme = {
    bg: isDarkMode ? "bg-[#050508]" : "bg-white",
    text: isDarkMode ? "text-white" : "text-gray-950",
    muted: isDarkMode ? "text-gray-400" : "text-gray-600",
    subtle: isDarkMode ? "text-gray-500" : "text-gray-500",
    border: isDarkMode ? "border-white/10" : "border-gray-200",
    card: isDarkMode ? "bg-[#0b0d18]/90 backdrop-blur-2xl" : "bg-white",
    softCard: isDarkMode ? "bg-white/[0.035]" : "bg-white",
    gradientText: isDarkMode
      ? "from-[#d4e157] via-[#a5d83d] to-[#06b6d4]"
      : "from-emerald-500 via-teal-500 to-cyan-600",
    gradientBtn: isDarkMode
      ? "bg-gradient-to-r from-[#d4e157] to-[#06b6d4] text-[#0a0e27] shadow-[0_8px_30px_rgba(212,225,87,0.3)] hover:shadow-[0_15px_40px_rgba(212,225,87,0.5)]"
      : "bg-gradient-to-r from-emerald-500 to-cyan-600 text-white shadow-[0_8px_30px_rgba(16,185,129,0.3)] hover:shadow-[0_15px_40px_rgba(16,185,129,0.5)]",
    accent: isDarkMode ? "text-[#d4e157]" : "text-emerald-600",
    accentBg: isDarkMode ? "bg-[#d4e157]/10" : "bg-emerald-50",
    accentBorder: isDarkMode ? "border-[#d4e157]/20" : "border-emerald-200",
    inner: isDarkMode ? "bg-white/[0.035]" : "bg-gray-50",
    glowOne: isDarkMode ? "bg-[#d4e157]/10" : "bg-emerald-400/[0.08]",
    glowTwo: isDarkMode ? "bg-[#06b6d4]/10" : "bg-cyan-400/[0.08]",
    input: isDarkMode
      ? "bg-[#0b0d18] text-white border-white/10 placeholder:text-gray-500 focus:bg-[#0b0d18]"
      : "bg-white text-gray-950 border-gray-200 placeholder:text-gray-400 focus:bg-white",
    inputFocus: isDarkMode
      ? "focus:border-[#d4e157]/50 focus:ring-4 focus:ring-[#d4e157]/10"
      : "focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10",
  };

  /* =========================================================
     HERO CONTACT FORM — STATE & SUBMISSION
     ========================================================= */
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    projectDetails: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [status, setStatus] = useState(null);
  const [serverMessage, setServerMessage] = useState("");
  const [openIndex, setOpenIndex] = useState(null);

  const CONTACT_ENDPOINT = `${API_BASE}/contact`;

  const NAME_RE = /.{2,}/;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_RE = /^\+?[\d\s\-().]{7,18}$/;

  const handleChange = (e) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const validateForm = () => {
    const next = {};
    if (!formData.name.trim()) {
      next.name = "Please enter your name.";
    } else if (!NAME_RE.test(formData.name.trim())) {
      next.name = "Please enter your full name.";
    }
    if (!formData.email.trim()) {
      next.email = "Please enter your email address.";
    } else if (!EMAIL_RE.test(formData.email.trim())) {
      next.email = "Please provide a valid email address.";
    }
    if (formData.phone.trim() && !PHONE_RE.test(formData.phone.trim())) {
      next.phone = "Please provide a valid phone number.";
    }
    if (!formData.projectDetails.trim()) {
      next.projectDetails = "Please tell us about your project.";
    } else if (formData.projectDetails.trim().length < 10) {
      next.projectDetails = "Please share a bit more detail about your idea.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;
    if (!validateForm()) return;

    submittingRef.current = true;
    setSubmitting(true);
    setStatus(null);
    setServerMessage("");

    try {
      const recaptchaToken = await getRecaptchaToken("contact_form");
      const nameParts = formData.name.trim().split(/\s+/);
      const firstName = nameParts[0] || "";
      const lastName =
        nameParts.length > 1 ? nameParts.slice(1).join(" ") : firstName;
      const message = formData.phone.trim()
        ? `Phone: ${formData.phone.trim()}\n\n${formData.projectDetails.trim()}`
        : formData.projectDetails.trim();

      const response = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email: formData.email.trim().toLowerCase(),
          companyName: "Not specified",
          helpWith: "Mobile App Development",
          country: "Not specified",
          message,
          hearAbout: "Website",
          agreeToContact: true,
          source: "hero",
          recaptchaToken: recaptchaToken || undefined,
        }),
      });

      let detail = "";
      if (response.status !== 204) {
        try {
          const payload = await response.json();
          detail =
            payload.message ||
            (payload.errors && payload.errors.join(" ")) ||
            "";
        } catch {}
      }

      if (!response.ok) {
        throw new Error(detail || "Submission failed. Please try again.");
      }

      setStatus("success");
      setFormData({ name: "", email: "", phone: "", projectDetails: "" });
    } catch (err) {
      setStatus("error");
      setServerMessage(
        err.message || "Something went wrong. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const scrollToForm = () => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* =========================================================
     SECTION DATA
     ========================================================= */
  const mobileServices = [
    {
      icon: FaMobileAlt,
      title: "Android App Development",
      lead: "Native Android application development.",
      body: "High-performance, scalable native Android applications built with modern UI/UX, API integrations and Play Store deployment support.",
      features: [
        "Native Android development",
        "High-performance & scalable",
        "Modern Android UI/UX",
        "API & third-party integrations",
        "Play Store deployment",
      ],
    },
    {
      icon: FaLaptopCode,
      title: "iOS App Development",
      lead: "Native iPhone and iPad applications.",
      body: "Premium Apple-inspired user experiences with secure architecture, Apple ecosystem integrations and App Store deployment support.",
      features: [
        "Native iPhone & iPad apps",
        "Premium Apple-inspired UX",
        "Secure application architecture",
        "Apple ecosystem integrations",
        "App Store deployment",
      ],
    },
    {
      icon: FaReact,
      title: "Cross-Platform Development",
      lead: "React Native development.",
      body: "A shared codebase for Android and iOS that delivers consistent user experiences, reduced development complexity and scalable architecture.",
      features: [
        "React Native development",
        "Shared codebase (Android & iOS)",
        "Consistent user experiences",
        "Reduced development complexity",
        "Scalable architecture",
      ],
    },
    {
      icon: FaFigma,
      title: "UI/UX Design",
      lead: "User research and wireframing.",
      body: "Modern mobile interface design with interactive prototypes and user-friendly navigation backed by deep user research.",
      features: [
        "User research & wireframing",
        "Modern mobile interface design",
        "Interactive prototypes",
        "User-friendly navigation",
      ],
    },
    {
      icon: FaServer,
      title: "Backend & API Development",
      lead: "REST API development.",
      body: "Secure, scalable backends with REST APIs, database architecture, authentication, cloud integration and secure data management.",
      features: [
        "REST API development",
        "Database architecture",
        "Authentication & authorization",
        "Cloud integration",
        "Secure data management",
      ],
    },
    {
      icon: FaCloud,
      title: "App Maintenance & Support",
      lead: "Bug fixes and improvements.",
      body: "Ongoing performance optimization, security updates, feature enhancements and continuous monitoring to keep your app growing.",
      features: [
        "Bug fixes & improvements",
        "Performance optimization",
        "Security updates",
        "Feature enhancements",
      ],
    },
  ];

  const appTypes = [
    {
      icon: FaShoppingCart,
      title: "E-commerce & Shopping",
      desc: "Online stores with product catalogues, carts, secure checkout and order management built to convert.",
      image: "", // paste Cloudinary URL here (leave "" to show the icon)
      highlights: [
        "Product catalogues & search",
        "Shopping carts & secure checkout",
        "Order management",
        "Conversion-focused experience",
      ],
    },
    {
      icon: FaPlane,
      title: "Travel & Booking",
      desc: "Travel planning, flight discovery, hotel booking and experience marketplaces for modern travellers.",
      image: "", // paste Cloudinary URL here (leave "" to show the icon)
      highlights: [
        "Travel planning tools",
        "Flight discovery",
        "Hotel booking",
        "Experience marketplaces",
      ],
    },
    {
      icon: FaStar,
      title: "Astrology & Horoscope",
      desc: "Personalised horoscopes, Kundli generation and astrologer consultation platforms for spiritual guidance.",
      image: "", // paste Cloudinary URL here (leave "" to show the icon)
      highlights: [
        "Personalised horoscopes",
        "Kundli generation",
        "Astrologer consultations",
        "Spiritual guidance platforms",
      ],
    },
    {
      icon: FaHeart,
      title: "Healthcare & Wellness",
      desc: "Telemedicine, appointment booking, fitness tracking and wellness platforms designed around patient care.",
      image: "", // paste Cloudinary URL here (leave "" to show the icon)
      highlights: [
        "Telemedicine",
        "Appointment booking",
        "Fitness tracking",
        "Patient-care focused design",
      ],
    },
    {
      icon: FaGraduationCap,
      title: "Education & E-learning",
      desc: "Virtual classrooms, course marketplaces and learning management systems that make education accessible.",
      image: "", // paste Cloudinary URL here (leave "" to show the icon)
      highlights: [
        "Virtual classrooms",
        "Course marketplaces",
        "Learning management systems",
        "Accessible education",
      ],
    },
    {
      icon: FaBuilding,
      title: "Business & Enterprise",
      desc: "Internal tools, CRM, dashboards and productivity platforms that streamline operations at scale.",
      image: "", // paste Cloudinary URL here (leave "" to show the icon)
      highlights: [
        "Internal tools",
        "CRM",
        "Dashboards",
        "Productivity platforms at scale",
      ],
    },
    {
      icon: FaBolt,
      title: "On-Demand Services",
      desc: "Home services, ride booking and delivery platforms that connect users with providers in real time.",
      image: "", // paste Cloudinary URL here (leave "" to show the icon)
      highlights: [
        "Home services",
        "Ride booking",
        "Delivery platforms",
        "Real-time user–provider connection",
      ],
    },
    {
      icon: FaUsers,
      title: "Social Networking",
      desc: "Community platforms, feeds, messaging and live interaction tools that bring people together.",
      image: "", // paste Cloudinary URL here (leave "" to show the icon)
      highlights: [
        "Community platforms",
        "Feeds",
        "Messaging",
        "Live interaction tools",
      ],
    },
    {
      icon: FaLock,
      title: "Finance & Fintech",
      desc: "Secure banking, payments, investing and personal-finance tools built on reliable architecture.",
      image: "", // paste Cloudinary URL here (leave "" to show the icon)
      highlights: [
        "Secure banking",
        "Payments",
        "Investing",
        "Personal-finance tools",
      ],
    },
    {
      icon: FaUtensils,
      title: "Food Delivery",
      desc: "Restaurant discovery, ordering, live delivery tracking and payment platforms for the on-demand food economy.",
      image: "", // paste Cloudinary URL here (leave "" to show the icon)
      highlights: [
        "Restaurant discovery",
        "Ordering",
        "Live delivery tracking",
        "Payments",
      ],
    },
  ];

  const processSteps = [
    {
      number: "01",
      title: "Discovery & Strategy",
      desc: "Understanding business goals, target users, requirements and project scope.",
      icon: FaSearch,
    },
    {
      number: "02",
      title: "UI/UX Design",
      desc: "Creating wireframes, user journeys, prototypes and polished mobile interfaces.",
      icon: FaPalette,
    },
    {
      number: "03",
      title: "Development",
      desc: "Building secure, scalable, high-performance Android and iOS applications.",
      icon: FaCode,
    },
    {
      number: "04",
      title: "Testing & QA",
      desc: "Testing functionality, compatibility, performance, security and user experience.",
      icon: FaClipboardCheck,
    },
    {
      number: "05",
      title: "Deployment & Launch",
      desc: "Preparing and publishing applications on Google Play Store and Apple App Store.",
      icon: FaRocket,
    },
    {
      number: "06",
      title: "Support & Growth",
      desc: "Continuous maintenance, monitoring, optimization and future feature development.",
      icon: FaCloud,
    },
  ];

  const portfolio = [
    {
      id: "plutoastro",
      category: "Astrology & Horoscope",
      title: "PlutoAstro",
      website: "https://plutoastro.com",
      desc: "A digital astrology platform offering personalised horoscope experiences, Kundli generation, astrological consultations and related features.",
      showcase: [
        "Astrology dashboard",
        "Kundli generation interface",
        "Horoscope screens",
        "Astrologer consultation",
      ],
    },
    {
      id: "travel",
      category: "Travel & Booking",
      title: "Travel Application",
      website: null,
      desc: "A modern travel application concept designed to simplify travel planning, flight discovery, hotel booking and travel experiences.",
      showcase: [
        "Travel discovery screen",
        "Flight search interface",
        "Hotel booking screen",
        "Travel booking dashboard",
      ],
    },
    {
      id: "ecommerce",
      category: "E-commerce & Shopping",
      title: "E-commerce Application",
      website: null,
      desc: "A modern shopping application experience designed to help customers explore products, manage shopping carts and complete secure purchases.",
      showcase: [
        "Shopping home screen",
        "Product listing",
        "Product details",
        "Shopping cart & checkout",
      ],
    },
  ];

  const differentiators = [
    {
      icon: FaBuilding,
      title: "Business-Focused",
      desc: "Applications designed around actual business goals, not just features.",
    },
    {
      icon: FaCode,
      title: "Modern Tech Stack",
      desc: "Reliable, modern development technologies chosen for performance and longevity.",
    },
    {
      icon: FaPalette,
      title: "User-Centric Design",
      desc: "Intuitive interfaces and smooth user experiences that engage and retain users.",
    },
    {
      icon: FaBolt,
      title: "Scalable Architecture",
      desc: "Applications designed to grow with your business and handle increasing load.",
    },
    {
      icon: FaRocket,
      title: "End-to-End Dev",
      desc: "From planning and design to deployment and ongoing support.",
    },
    {
      icon: FaUsers,
      title: "Transparent Comms",
      desc: "Clear project updates and collaborative development at every stage.",
    },
    {
      icon: FaShieldAlt,
      title: "Performance & Security",
      desc: "Focus on application speed, reliability and secure architecture.",
    },
    {
      icon: FaHeadset,
      title: "Long-Term Support",
      desc: "Ongoing improvements, maintenance and technical assistance after launch.",
    },
  ];

  const faqs = [
    {
      q: "How much does it cost to develop an Android or iOS application?",
      a: "Cost depends on the features, platforms, complexity and design requirements. We provide a detailed, transparent quote after understanding your goals and project scope.",
    },
    {
      q: "How long does mobile app development take?",
      a: "Timelines vary by app complexity and scope. A typical MVP takes several weeks, while full-featured enterprise applications take longer. We set clear milestones before development begins.",
    },
    {
      q: "Can you develop applications for both Android and iOS?",
      a: "Yes. We build native Android and iOS applications as well as cross-platform React Native apps with a shared codebase, depending on your needs and budget.",
    },
    {
      q: "Do you provide UI/UX design services?",
      a: "Yes. Our design process includes user research, wireframing, interactive prototypes and polished mobile interfaces before any development begins.",
    },
    {
      q: "Can you integrate payment gateways and third-party APIs?",
      a: "Yes. We integrate secure payment gateways and third-party APIs such as maps, analytics, CRM and communication services as required by your product.",
    },
    {
      q: "Will you help publish my application on Google Play and Apple App Store?",
      a: "Yes. We handle store listing preparation, assets, submission and review support for both Google Play Store and Apple App Store.",
    },
    {
      q: "Can you develop an application based on my existing business idea?",
      a: "Yes. We work from your idea, validate requirements, define scope and guide you through discovery, design, development and launch.",
    },
    {
      q: "Do you provide post-launch maintenance and support?",
      a: "Yes. We offer ongoing maintenance, bug fixes, performance optimization, security updates and feature enhancements after launch.",
    },
    {
      q: "Can you upgrade or redesign my existing mobile application?",
      a: "Yes. We can audit, upgrade, redesign and modernise your existing mobile application to improve performance, security and user experience.",
    },
    {
      q: "Will I own the source code of my application?",
      a: "Yes. Upon project completion and final payment, you own the source code and all intellectual property for the application we build for you.",
    },
  ];

  // Hero-only style tokens (every value switches on isDarkMode)
  const hero = {
    headingGradient: isDarkMode
      ? theme.gradientText
      : "from-emerald-600 via-emerald-500 to-teal-500",
    pill: isDarkMode
      ? "border-[#d4e157]/25 bg-[#d4e157]/10 text-[#d4e157]"
      : "border-emerald-200 bg-white text-emerald-700 shadow-[0_6px_20px_-6px_rgba(16,185,129,0.35)]",
    underline: isDarkMode
      ? "from-[#d4e157] to-[#06b6d4]"
      : "from-emerald-500 to-teal-500",
    check: isDarkMode
      ? "bg-[#d4e157]/15 text-[#d4e157]"
      : "bg-emerald-100 text-emerald-700",
    fieldIcon: isDarkMode
      ? "text-gray-500 group-focus-within:text-[#d4e157]"
      : "text-gray-400 group-focus-within:text-emerald-500",
    cardRing: isDarkMode
      ? "from-[#d4e157]/40 via-[#06b6d4]/20 to-[#06b6d4]/40"
      : "from-emerald-300/80 via-teal-100/60 to-emerald-400/70",
    cardShadow: isDarkMode
      ? "shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]"
      : "shadow-[0_30px_80px_-20px_rgba(16,185,129,0.35)]",
    waveA: isDarkMode ? "fill-[#d4e157]/[0.05]" : "fill-emerald-200/50",
    waveB: isDarkMode ? "fill-[#06b6d4]/[0.06]" : "fill-teal-200/50",
    meshBg: isDarkMode
      ? ""
      : "bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50",
    blobA: isDarkMode ? "bg-[#d4e157]/10" : "bg-emerald-300/30",
    blobB: isDarkMode ? "bg-[#06b6d4]/10" : "bg-teal-300/25",
  };

  return (
    <section
      className={`relative overflow-hidden ${theme.bg} min-h-screen transition-colors duration-500`}
    >
      {/* Ambient Background Glows */}
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] ${theme.glowBg} rounded-full blur-[120px] pointer-events-none`}
      />
      <div
        className={`absolute top-40 right-0 w-[400px] h-[400px] ${theme.secondaryGlowBg} rounded-full blur-[100px] pointer-events-none`}
      />

      {/* =========================================================
          HERO SECTION
          ========================================================= */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative z-10"
      >
        {/* Hero background decoration (theme aware) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className={`absolute inset-0 ${hero.meshBg}`} />
          <div
            className={`absolute left-[28%] top-24 h-[420px] w-[420px] rounded-full blur-[110px] ${hero.blobA}`}
          />
          <div
            className={`absolute -right-20 bottom-10 h-[360px] w-[360px] rounded-full blur-[100px] ${hero.blobB}`}
          />
          <svg
            viewBox="0 0 600 300"
            className="absolute -bottom-10 -left-24 w-[420px] sm:w-[560px]"
            preserveAspectRatio="none"
          >
            <path
              className={hero.waveA}
              d="M0 300 V110 C90 130 160 260 330 250 C430 244 520 290 600 300 Z"
            />
          </svg>
          <svg
            viewBox="0 0 400 300"
            className="absolute -right-10 -top-10 w-[260px] sm:w-[380px]"
          >
            <path
              className={hero.waveB}
              d="M400 0 V220 C340 200 300 110 220 70 C170 45 90 40 40 0 Z"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 sm:pt-28 lg:pt-36 pb-16 sm:pb-24 lg:pb-28">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-12 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.8fr)_minmax(0,480px)] xl:gap-4">
            {/* ---------- Left: hero content ---------- */}
            <div className="relative z-10 flex flex-col text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={`mb-6 inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold sm:mb-8 sm:text-sm ${hero.pill}`}
              >
                <FaAndroid className="h-4 w-4" />
                Android &amp; iOS App Development
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className={`relative text-4xl sm:text-5xl lg:text-6xl xl:text-[3.5rem] 2xl:text-6xl font-black tracking-tight leading-[1.08] ${theme.text} mb-4`}
              >
                Have an Idea?
                <br />
                Let&rsquo;s Build
                <br />
                <span
                  className={`block bg-clip-text text-transparent bg-gradient-to-r ${hero.headingGradient}`}
                >
                  Something
                  <br />
                  Powerful.
                </span>
                {/* idea sparks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 right-0 hidden sm:block xl:-right-6"
                >
                  <span
                    className={`absolute left-0 top-3 block h-5 w-[3px] -rotate-12 rounded-full bg-gradient-to-b ${hero.underline}`}
                  />
                  <span
                    className={`absolute left-5 top-0 block h-5 w-[3px] rotate-[30deg] rounded-full bg-gradient-to-b ${hero.underline}`}
                  />
                  <span
                    className={`absolute left-10 top-4 block h-4 w-[3px] rotate-[65deg] rounded-full bg-gradient-to-b ${hero.underline}`}
                  />
                </span>
              </motion.h1>

              {/* gradient underline */}
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                whileInView={{ width: 200, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, duration: 0.7, ease: "easeOut" }}
                className={`mb-6 h-1 rounded-full bg-gradient-to-r ${hero.underline} sm:mb-8`}
              />

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className={`mb-8 max-w-md text-left text-base leading-relaxed sm:mb-10 md:text-lg ${theme.muted}`}
              >
                Bluconnet Media helps businesses transform ideas into powerful
                digital experiences with reliable, scalable, and
                high-performance mobile app development solutions tailored to
                their goals.
              </motion.p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-4 text-left">
                {[
                  "Native Android & iOS apps",
                  "Play Store & App Store ready",
                  "Secure, scalable architecture",
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className={`flex items-center gap-2.5 text-sm font-semibold ${theme.text}`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${hero.check}`}
                    >
                      <FaCheck className="h-3 w-3" />
                    </div>
                    <span>{item}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* ---------- Center: phone illustration ---------- */}
            {/* md: shown between content and form; lg: hidden (2 columns); xl: centre column */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25, duration: 0.7 }}
              className="hidden md:flex lg:hidden xl:flex items-center justify-center xl:-ml-4"
            >
              <HeroPhoneIllustration isDarkMode={isDarkMode} />
            </motion.div>

            {/* ---------- Right: premium contact form ---------- */}
            <div className="w-full">
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                ref={formRef}
                className="relative group"
              >
                {/* Glowing border */}
                <div
                  className={`absolute -inset-1 rounded-[2.2rem] bg-gradient-to-br ${hero.cardRing} opacity-60 blur-md transition duration-700 group-hover:opacity-90`}
                />
                <div
                  className={`relative rounded-[2rem] border ${theme.border} ${theme.card} p-6 sm:p-8 ${hero.cardShadow}`}
                >
                  <div className="mb-7 text-center">
                    <h2
                      className={`mb-2 text-2xl font-bold sm:text-3xl lg:text-4xl ${theme.text}`}
                    >
                      Let&rsquo;s start a{" "}
                      <span
                        className={`bg-clip-text text-transparent bg-gradient-to-r ${hero.headingGradient}`}
                      >
                        Project
                      </span>
                    </h2>
                    <p className={`text-sm ${theme.muted}`}>
                      Get a free consultation for your app idea.
                    </p>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    {status === "error" && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-xl border px-4 py-3 text-sm ${isDarkMode ? "border-red-400/20 bg-red-400/[0.08] text-red-300" : "border-red-200 bg-red-50 text-red-600"}`}
                      >
                        {serverMessage}
                      </motion.div>
                    )}
                    {status === "success" && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-xl border px-4 py-3 text-sm ${isDarkMode ? "border-[#d4e157]/25 bg-[#d4e157]/[0.08] text-[#d4e157]" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}
                      >
                        Thank you! Your consultation request has been sent.
                        We&rsquo;ll be in touch soon.
                      </motion.div>
                    )}

                    {[
                      {
                        id: "name",
                        label: "Name",
                        type: "text",
                        placeholder: "Your full name",
                        required: true,
                        icon: FaUser,
                      },
                      {
                        id: "email",
                        label: "Email",
                        type: "email",
                        placeholder: "you@company.com",
                        required: true,
                        icon: FaEnvelope,
                      },
                      {
                        id: "phone",
                        label: "Phone",
                        type: "tel",
                        placeholder: "+1 (555) 000-0000",
                        required: false,
                        icon: FaPhoneAlt,
                      },
                    ].map((field) => {
                      const FieldIcon = field.icon;
                      return (
                        <div key={field.id} className="space-y-1.5">
                          <label
                            htmlFor={field.id}
                            className={`block text-left text-sm font-semibold ${theme.text}`}
                          >
                            {field.label}
                            {field.required && (
                              <span className="ml-1 font-normal text-red-500">
                                *
                              </span>
                            )}
                          </label>
                          <div className="group relative">
                            <FieldIcon
                              className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${hero.fieldIcon}`}
                            />
                            <input
                              id={field.id}
                              name={field.id}
                              autoComplete={field.id}
                              type={field.type}
                              value={formData[field.id]}
                              onChange={handleChange}
                              placeholder={field.placeholder}
                              className={`w-full rounded-2xl border py-3.5 pl-11 pr-4 text-left shadow-sm ${theme.border} ${theme.input} ${theme.inputFocus} focus:outline-none transition-all duration-200`}
                            />
                          </div>
                          {errors[field.id] && (
                            <p className="mt-1 text-left text-xs text-red-500">
                              {errors[field.id]}
                            </p>
                          )}
                        </div>
                      );
                    })}

                    <div className="space-y-1.5">
                      <label
                        htmlFor="projectDetails"
                        className={`block text-left text-sm font-semibold ${theme.text}`}
                      >
                        Project Details
                        <span className="ml-1 font-normal text-red-500">
                          *
                        </span>
                      </label>
                      <div className="group relative">
                        <FaEdit
                          className={`pointer-events-none absolute left-4 top-4 h-4 w-4 transition-colors duration-200 ${hero.fieldIcon}`}
                        />
                        <textarea
                          id="projectDetails"
                          name="projectDetails"
                          rows={4}
                          value={formData.projectDetails}
                          onChange={handleChange}
                          placeholder="Tell us about your app idea, target platforms and goals."
                          className={`w-full resize-none rounded-2xl border py-3.5 pl-11 pr-4 text-left shadow-sm ${theme.border} ${theme.input} ${theme.inputFocus} focus:outline-none transition-all duration-200`}
                        />
                      </div>
                      {errors.projectDetails && (
                        <p className="mt-1 text-left text-xs text-red-500">
                          {errors.projectDetails}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className={`group/btn w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-bold shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 ${theme.gradientBtn}`}
                    >
                      {submitting ? (
                        <span className="flex items-center gap-2">
                          <svg
                            className="animate-spin h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Sending…
                        </span>
                      ) : (
                        <>
                          Get Free Consultation{" "}
                          <FaArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                        </>
                      )}
                    </button>

                    <p
                      className={`mt-4 flex items-center justify-center gap-1.5 text-center text-xs ${theme.subtle}`}
                    >
                      <FaShieldAlt
                        className={`h-3 w-3 shrink-0 ${theme.accent}`}
                      />
                      <span>
                        Protected by reCAPTCHA &middot; We never share your
                        details.
                      </span>
                    </p>
                  </form>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* =========================================================
          SERVICES SECTION
          ========================================================= */}
      <section
        id="services"
        className={`py-24 sm:py-32 px-4 sm:px-6 ${theme.bg} relative`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center mx-auto max-w-3xl mb-16 sm:mb-20">
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${theme.accentBorder} ${theme.accentBg} ${theme.accent} text-xs sm:text-sm font-semibold mb-6`}
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span
                  className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
              </span>
              Our Services
            </div>
            <h2
              className={`text-3xl sm:text-3xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight ${theme.text} mb-6`}
            >
              Android &amp; iOS{" "}
              <span
                className={`bg-clip-text text-transparent bg-gradient-to-r ${theme.gradientText}`}
              >
                Development Services
              </span>
            </h2>
            <p
              className={`text-base md:text-xl ${theme.muted} leading-relaxed`}
            >
              From your first idea to a fully functional mobile application, we
              build innovative experiences designed to simplify operations,
              engage customers, and accelerate business growth.
            </p>
          </div>

          <ServicesCardFan services={mobileServices} isDarkMode={isDarkMode} />
          <p className={"mt-6 text-center text-xs sm:text-sm " + theme.subtle}>
             Building powerful mobile experiences that turn your business vision into reality.
          </p>
        </div>
      </section>

      {/* =========================================================
          APP TYPES SECTION (Expandable cards)
          ========================================================= */}
      <section
        id="app-types"
        className={`py-24 sm:py-32 px-4 sm:px-6 ${theme.softCard}`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center mx-auto max-w-4xl mb-12 sm:mb-16">
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${theme.accentBorder} ${theme.accentBg} ${theme.accent} text-xs sm:text-sm font-semibold mb-5`}
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span
                  className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
              </span>
              Capabilities
            </div>
            <h2
              className={`text-3xl sm:text-3xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight leading-tight ${theme.text} mb-4`}
            >
              <span className="block">Types of Applications</span>
              <span
                className={`block bg-clip-text text-transparent bg-gradient-to-r ${theme.gradientText}`}
              >
                You Can Build
              </span>
            </h2>
            <p
              className={`text-base sm:text-base md:text-xl ${theme.muted} leading-relaxed max-w-3xl mx-auto`}
              style={{ textWrap: "balance" }}
            >
              We develop mobile products across industries, from consumer-facing
              apps to enterprise-grade platforms.
            </p>
          </div>

          <CapabilitiesExpandable
            items={appTypes}
            isDarkMode={isDarkMode}
            onCta={scrollToForm}
          />
        </div>
      </section>

      {/* =========================================================
          DEVELOPMENT PROCESS  (redesigned: six-stage wave timeline)
          ========================================================= */}
      <section
        id="process"
        className={`relative overflow-hidden py-24 sm:py-32 px-4 sm:px-6 ${theme.bg}`}
      >
        {/* Decorative mint waves + ambient glows (theme aware) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <svg
            viewBox="0 0 400 300"
            className="absolute -left-10 -top-10 w-[240px] sm:w-[380px]"
          >
            <path
              className={
                isDarkMode ? "fill-[#d4e157]/[0.05]" : "fill-emerald-200/60"
              }
              d="M0 0 H400 C340 60 280 100 200 150 C120 200 40 230 0 300 Z"
            />
          </svg>
          <svg
            viewBox="0 0 400 300"
            className="absolute -bottom-10 -right-10 w-[260px] sm:w-[420px]"
          >
            <path
              className={
                isDarkMode ? "fill-[#06b6d4]/[0.07]" : "fill-teal-200/60"
              }
              d="M400 300 V60 C330 80 300 150 220 200 C160 238 80 250 0 300 Z"
            />
          </svg>
          <div
            className={`absolute left-1/2 top-24 h-[320px] w-[620px] -translate-x-1/2 rounded-full blur-[120px] ${
              isDarkMode ? "bg-[#d4e157]/[0.06]" : "bg-emerald-300/20"
            }`}
          />
        </div>

        <div className="relative mx-auto max-w-7xl">
          {/* ---------- Heading ---------- */}
          <div className="text-center mx-auto max-w-4xl mb-16 sm:mb-20">
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${theme.accentBorder} ${theme.accentBg} ${theme.accent} text-xs sm:text-sm font-semibold mb-6`}
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span
                  className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
              </span>
              Our Process
            </div>
            <h2
              className={`text-3xl sm:text-3xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight ${theme.text} mb-8`}
            >
              From Idea to{" "}
              <span className="relative inline-block">
                <span
                  className={`bg-clip-text text-transparent bg-gradient-to-r ${theme.gradientText}`}
                >
                  Launch
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 20"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full sm:-bottom-3 sm:h-4"
                >
                  <motion.path
                    d="M4 14 C 60 2, 140 2, 196 11"
                    fill="none"
                    strokeWidth="4"
                    strokeLinecap="round"
                    className={isDarkMode ? "stroke-[#d4e157]" : "stroke-emerald-500"}
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
                  />
                </svg>
              </span>
            </h2>
            <p
              className={`mx-auto max-w-3xl text-base md:text-xl ${theme.muted} leading-relaxed`}
            >
              A proven, transparent six-stage process that takes your mobile
              application from concept to live on the stores and beyond.
            </p>
          </div>

          {/* ---------- Wave timeline ---------- */}
          {(() => {
            // Theme tokens for this section only
            const cardCls = isDarkMode
              ? "border-white/10 bg-[#0b0d18] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.85)] hover:border-[#d4e157]/30"
              : "border-emerald-100/80 bg-white shadow-[0_24px_50px_-22px_rgba(16,185,129,0.4)] hover:border-emerald-300";
            const pointerCls = isDarkMode
              ? "border-white/10 bg-[#0b0d18]"
              : "border-emerald-100/80 bg-white";
            const iconCls = isDarkMode
              ? "bg-gradient-to-br from-[#d4e157]/20 to-[#06b6d4]/20 text-[#d4e157]"
              : "bg-gradient-to-br from-emerald-100 to-teal-50 text-emerald-600";
            const badgeCls = isDarkMode
              ? "bg-gradient-to-br from-[#d4e157] to-[#06b6d4] text-[#0a0e27] shadow-[0_6px_18px_rgba(212,225,87,0.35)]"
              : "bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-[0_6px_18px_rgba(16,185,129,0.4)]";
            const dotCls = isDarkMode
              ? "border-[#d4e157] bg-[#050508] shadow-[0_0_14px_rgba(212,225,87,0.55)]"
              : "border-emerald-500 bg-white shadow-[0_0_14px_rgba(16,185,129,0.5)]";
            const lineGrad = isDarkMode
              ? "from-[#d4e157]/60 to-[#06b6d4]/60"
              : "from-emerald-300 to-teal-400";
            const waveFrom = isDarkMode ? "#d4e157" : "#6ee7b7";
            const waveTo = isDarkMode ? "#06b6d4" : "#34d399";

            // Crests sit under cards 01/03/05, troughs under 02/04/06
            const WAVE =
              "M0 70 C40 52 60 40 100 40 C200 40 200 120 300 120 C400 120 400 40 500 40 C600 40 600 120 700 120 C800 120 800 40 900 40 C1000 40 1000 120 1100 120 C1140 120 1170 105 1200 90";

            const renderCard = (step, i, withPointer) => (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                whileHover={{ y: -6 }}
                className={`group relative flex h-full flex-col items-center rounded-[1.75rem] border px-4 pb-6 pt-9 text-center transition-colors duration-300 ${cardCls}`}
              >
                <div
                  className={`absolute -top-4 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full text-[11px] font-bold ${badgeCls}`}
                >
                  {step.number}
                </div>
                <div
                  className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${iconCls}`}
                >
                  <step.icon className="h-6 w-6" />
                </div>
                <h3
                  className={`mb-2 text-base font-bold leading-snug ${theme.text}`}
                >
                  {step.title}
                </h3>
                <p className={`text-xs leading-relaxed sm:text-[13px] ${theme.muted}`}>
                  {step.desc}
                </p>
                {withPointer && (
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r ${pointerCls}`}
                  />
                )}
              </motion.div>
            );

            return (
              <>
                {/* Desktop (xl+): staggered cards on a wave */}
                <div className="relative hidden h-[480px] xl:block">
                  <div
                    aria-hidden="true"
                    className={`absolute inset-x-10 bottom-0 h-24 rounded-full blur-3xl ${
                      isDarkMode ? "bg-[#d4e157]/[0.08]" : "bg-emerald-300/25"
                    }`}
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 1200 160"
                    preserveAspectRatio="none"
                    className="absolute inset-x-0 bottom-0 h-[160px] w-full"
                  >
                    <defs>
                      <linearGradient
                        id="processWaveGrad"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                      >
                        <stop offset="0" stopColor={waveFrom} />
                        <stop offset="1" stopColor={waveTo} />
                      </linearGradient>
                    </defs>
                    <motion.path
                      d={WAVE}
                      fill="none"
                      stroke="url(#processWaveGrad)"
                      strokeWidth="14"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                      opacity="0.55"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.6, ease: "easeInOut" }}
                    />
                    <path
                      d={WAVE}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2"
                      strokeDasharray="6 8"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                      opacity={isDarkMode ? "0.35" : "0.9"}
                    />
                  </svg>

                  {processSteps.map((step, i) => {
                    const high = i % 2 === 0;
                    return (
                      <React.Fragment key={step.number}>
                        <div
                          className="absolute w-1/6 px-2"
                          style={{
                            left: `${(i * 100) / 6}%`,
                            bottom: high ? 140 : 60,
                          }}
                        >
                          {renderCard(step, i, true)}
                        </div>
                        <motion.span
                          aria-hidden="true"
                          initial={{ scale: 0 }}
                          whileInView={{ scale: 1 }}
                          viewport={{ once: true }}
                          transition={{
                            delay: 0.4 + i * 0.12,
                            type: "spring",
                            stiffness: 300,
                            damping: 18,
                          }}
                          className={`absolute h-5 w-5 rounded-full border-4 ${dotCls}`}
                          style={{
                            left: `${((i + 0.5) * 100) / 6}%`,
                            marginLeft: -10,
                            bottom: high ? 110 : 30,
                          }}
                        />
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* Mobile / tablet / small desktop: responsive card grid */}
                <div className="relative xl:hidden">
                  <div
                    aria-hidden="true"
                    className={`absolute bottom-4 left-[11px] top-4 w-0.5 bg-gradient-to-b sm:hidden ${lineGrad}`}
                  />
                  <div className="grid grid-cols-1 gap-x-6 gap-y-12 pt-4 sm:grid-cols-2 sm:gap-y-14 md:grid-cols-3">
                    {processSteps.map((step, i) => (
                      <div key={step.number} className="relative pl-9 sm:pl-0">
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 top-10 h-6 w-6 rounded-full border-4 sm:hidden ${dotCls}`}
                        />
                        {renderCard(step, i, false)}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            );
          })()}

          {/* ---------- Built to perform on every device (redesigned) ---------- */}
          <BuiltForEveryDevice isDarkMode={isDarkMode} theme={theme} />
        </div>
      </section>

      {/* =========================================================
          PORTFOLIO SECTION
          ========================================================= */}
      <section
        id="portfolio"
        className={`py-24 sm:py-32 px-4 sm:px-6 ${theme.bg}`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16 sm:mb-20">
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${theme.accentBorder} ${theme.accentBg} ${theme.accent} text-xs sm:text-sm font-semibold mb-6`}
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span
                  className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
              </span>
              Portfolio
            </div>
            <h2
              className={`text-3xl sm:text-3xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight ${theme.text} mb-6`}
            >
              <span className="block">Apps We&rsquo;ve Built</span>
              <span
                className={`block bg-clip-text text-transparent bg-gradient-to-r ${theme.gradientText}`}
              >
                Ideas Transformed
              </span>
            </h2>
            <p
              className={`text-base md:text-xl ${theme.muted} leading-relaxed max-w-2xl mx-auto`}
            >
              A selection of mobile application concepts and products we have
              shaped across astrology, travel, e-commerce and more.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-10">
            {portfolio.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -8 }}
                className={`group relative rounded-3xl border ${theme.border} ${theme.card} overflow-hidden transition-all duration-300 hover:shadow-2xl`}
              >
                {/* Phone Mockup Header */}
                <div
                  className={`relative h-72 sm:h-80 overflow-hidden flex items-center justify-center ${isDarkMode ? "bg-gradient-to-b from-[#050508] to-[#0b0d18]" : "bg-gradient-to-b from-white to-gray-50"}`}
                >
                  <div
                    className={`relative w-[200px] aspect-[9/19] rounded-[2.5rem] border-[6px] shadow-2xl overflow-hidden ring-1 ${isDarkMode ? "border-white/10 bg-[#0b0d18] ring-white/10" : "border-gray-200 bg-white ring-black/5"}`}
                  >
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-5 bg-black rounded-full z-20" />
                    <div
                      className={`absolute inset-0 pt-10 p-3 flex flex-col ${isDarkMode ? "bg-gradient-to-b from-[#050508] to-[#0b0d18]" : "bg-gradient-to-b from-white to-gray-50"}`}
                    >
                      <div
                        className={`mb-3 h-8 w-full rounded-lg bg-gradient-to-r ${isDarkMode ? "from-[#d4e157]/25 to-[#06b6d4]/25" : "from-emerald-500/15 to-cyan-600/15"}`}
                      />
                      <div className="space-y-3">
                        <div
                          className={`h-4 rounded w-1/2 ${isDarkMode ? "bg-white/10" : "bg-gray-200"}`}
                        />
                        <div
                          className={`h-24 rounded-xl flex items-center justify-center ${isDarkMode ? "bg-white/[0.08]" : "bg-gray-50"}`}
                        >
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? "text-gray-500" : "text-gray-500"}`}
                          >
                            {project.category}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div
                            className={`h-16 rounded-lg ${isDarkMode ? "bg-white/[0.08]" : "bg-gray-50"}`}
                          />
                          <div
                            className={`h-16 rounded-lg ${isDarkMode ? "bg-white/[0.08]" : "bg-gray-50"}`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase mb-4 border ${theme.accentBorder} ${theme.accentBg} ${theme.accent}`}
                  >
                    {project.category}
                  </span>
                  <h3
                    className={`text-xl sm:text-2xl lg:text-3xl font-bold ${theme.text} mb-3`}
                  >
                    {project.title}
                  </h3>
                  <p
                    className={`text-sm ${theme.muted} leading-relaxed mb-6 line-clamp-3`}
                  >
                    {project.desc}
                  </p>

                  <div className="space-y-2 mb-6">
                    {project.showcase.map((screen, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 text-xs sm:text-sm"
                      >
                        <span
                          className={`shrink-0 mt-1 w-1.5 h-1.5 rounded-full ${isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"}`}
                        />
                        <span className={theme.subtle}>{screen}</span>
                      </div>
                    ))}
                  </div>

                  {project.website && (
                    <a
                      href={project.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 text-sm font-bold ${theme.accent} hover:underline transition-colors`}
                    >
                      Visit Live Project <FaArrowRight className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          <p
            className={`text-center mt-12 text-xs sm:text-sm ${theme.subtle} max-w-2xl mx-auto leading-relaxed`}
          >
            Concept showcases created to illustrate the categories we build.
            PlutoAstro is a live product; travel and e-commerce cards are
            illustrative mobile concepts.
          </p>
        </div>
      </section>

      {/* =========================================================
          WHY CHOOSE US
          ========================================================= */}
      <section
        id="why"
        className={`py-24 sm:py-32 px-4 sm:px-6 ${theme.softCard}`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16 sm:mb-20">
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${theme.accentBorder} ${theme.accentBg} ${theme.accent} text-xs sm:text-sm font-semibold mb-6`}
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span
                  className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
              </span>
              Why BluConnet
            </div>
            <h2
              className={`text-3xl sm:text-3xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight ${theme.text} mb-6`}
            >
              Why Choose Us for{" "}
              <span
                className={`bg-clip-text text-transparent bg-gradient-to-r ${theme.gradientText}`}
              >
                Mobile App Development?
              </span>
            </h2>
            <p
              className={`text-base md:text-xl ${theme.muted} leading-relaxed max-w-2xl mx-auto`}
            >
              We partner with startups, growing brands and enterprises to ship
              mobile applications that perform, scale and convert.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {differentiators.map((d, i) => (
              <motion.div
                key={d.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={`group relative rounded-2xl border ${theme.border} ${theme.card} p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}
              >
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${isDarkMode ? "from-[#d4e157]/[0.08] to-transparent" : "from-emerald-500/[0.06] to-transparent"} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />
                <div className="relative z-10">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 ${theme.accentBg} group-hover:scale-110 transition-transform duration-300`}
                  >
                    <d.icon className={`w-5 h-5 ${theme.accent}`} />
                  </div>
                  <h4 className={`text-base font-bold ${theme.text} mb-2`}>
                    {d.title}
                  </h4>
                  <p className={`text-sm ${theme.muted} leading-relaxed`}>
                    {d.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* CTA Block */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`relative rounded-3xl border ${theme.border} overflow-hidden`}
          >
            <div
              className={`absolute inset-0 ${theme.gradientBtn} opacity-100`}
            />
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
            <div className="relative z-10 p-8 sm:p-16 text-center">
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
                Ready to Build{" "}
                <span className="text-white">Your Mobile App?</span>
              </h3>
              <p className="text-white/80 text-sm sm:text-base mb-8 max-w-xl mx-auto leading-relaxed">
                Tell us about your idea and we&rsquo;ll schedule a free
                consultation to discuss your Android and iOS app development
                goals.
              </p>
              <button
                onClick={scrollToForm}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-[#0a0e27] bg-white shadow-lg hover:scale-[1.02] hover:shadow-xl transition-all duration-300"
              >
                Let&rsquo;s Discuss Your Project{" "}
                <FaArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          FAQ SECTION
          ========================================================= */}
      <section id="faq" className={`py-24 sm:py-32 px-4 sm:px-6 ${theme.bg}`}>
        <div className="mx-auto max-w-7xl">
          <div className="text-center mx-auto max-w-3xl mb-16 sm:mb-20">
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${theme.accentBorder} ${theme.accentBg} ${theme.accent} text-xs sm:text-sm font-semibold mb-6`}
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span
                  className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                    isDarkMode ? "bg-[#d4e157]" : "bg-emerald-500"
                  }`}
                />
              </span>
              FAQ
            </div>
            <h2
              className={`text-3xl sm:text-3xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight ${theme.text} mb-6`}
            >
              Frequently Asked{" "}
              <span
                className={`bg-clip-text text-transparent bg-gradient-to-r ${theme.gradientText}`}
              >
                Questions
              </span>
            </h2>
            <p
              className={`text-base md:text-xl ${theme.muted} leading-relaxed`}
            >
              Everything you need to know about our Android and iOS app
              development services.
            </p>
          </div>

          <div className="mx-auto max-w-3xl space-y-4">
            {faqs.map((faq, i) => {
              const isOpen = openIndex === i;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.03 }}
                  className={`group rounded-2xl border ${theme.border} ${theme.card} overflow-hidden transition-colors duration-300 ${isOpen ? (isDarkMode ? "border-[#d4e157]/30 bg-[#d4e157]/[0.06]" : "border-emerald-200 bg-emerald-50") : ""}`}
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between px-6 py-5 sm:py-6 text-left transition-colors focus:outline-none"
                  >
                    <span
                      className={`flex-1 pr-4 text-base sm:text-lg font-bold ${theme.text}`}
                    >
                      {faq.q}
                    </span>
                    <motion.div
                      initial={{ rotate: 0 }}
                      animate={{ rotate: isOpen ? 90 : 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 20,
                      }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isDarkMode ? "bg-white/[0.06]" : "bg-gray-50"}`}
                    >
                      <FaArrowRight className={`w-3.5 h-3.5 ${theme.accent}`} />
                    </motion.div>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 sm:pb-8">
                          <div
                            className={`pt-2 border-t ${isDarkMode ? "border-white/[0.08]" : "border-gray-200"}`}
                          />
                          <p
                            className={`text-sm sm:text-base leading-relaxed ${theme.muted} mt-4`}
                          >
                            {faq.a}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </section>
  );
};

export default WebDesignDevelopment;


