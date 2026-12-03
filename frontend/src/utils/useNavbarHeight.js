import { useLayoutEffect, useState } from "react";

/**
 * useNavbarHeight
 * ---------------------------------------------------------
 * Aapka Navbar `fixed` hai, isliye uske neeche ka content usse
 * overlap ho jata hai. Pehle banner ke liye `top-[68px]` jaisi
 * hardcoded value thi, jo asli navbar height se match nahi karti thi
 * (isi wajah se banner ka upar ka hissa navbar ke peeche chhup raha tha).
 *
 * Ye hook fixed navbar ko dhoondh kar uski ASLI height batata hai
 * (desktop / tablet / mobile - sab par) aur resize par update karta hai.
 */

const FALLBACK_HEIGHT = 80;

const isPinned = (el) => {
  const position = window.getComputedStyle(el).position;
  return position === "fixed" || position === "sticky";
};

const findNavbar = () => {
  if (typeof document === "undefined") return null;

  let best = null;
  document
    .querySelectorAll("header, nav, [role='banner']")
    .forEach((el) => {
      if (!isPinned(el)) return;
      const rect = el.getBoundingClientRect();
      if (rect.width < window.innerWidth * 0.6 || rect.height < 30) return;
      if (rect.top > 10) return; // navbar screen ke top par hona chahiye
      if (!best || rect.bottom > best.getBoundingClientRect().bottom) {
        best = el;
      }
    });
  if (best) return best;

  // Fallback: top-center par jo bhi fixed element ho
  let el = document.elementFromPoint(window.innerWidth / 2, 40);
  while (el && el !== document.body && el !== document.documentElement) {
    if (isPinned(el)) return el;
    el = el.parentElement;
  }
  return null;
};

const measure = () => {
  const el = findNavbar();
  if (!el) return FALLBACK_HEIGHT;
  const bottom = Math.round(el.getBoundingClientRect().bottom);
  return bottom > 30 && bottom < 250 ? bottom : FALLBACK_HEIGHT;
};

const useNavbarHeight = () => {
  const [height, setHeight] = useState(FALLBACK_HEIGHT);

  useLayoutEffect(() => {
    const update = (force = false) => {
      // Scroll par navbar chhota ho sakta hai - tab layout ko mat hilao
      if (!force && window.scrollY > 10) return;
      const next = measure();
      setHeight((prev) => (prev === next ? prev : next));
    };

    const onChange = () => update(false);

    update(true);

    window.addEventListener("resize", onChange);
    window.addEventListener("load", onChange);

    let observer;
    const navbar = findNavbar();
    if (navbar && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(onChange);
      observer.observe(navbar);
    }

    // Fonts / images load hone ke baad navbar ki height badal sakti hai
    const t1 = setTimeout(onChange, 300);
    const t2 = setTimeout(onChange, 1200);

    return () => {
      window.removeEventListener("resize", onChange);
      window.removeEventListener("load", onChange);
      if (observer) observer.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return height;
};

export default useNavbarHeight;
