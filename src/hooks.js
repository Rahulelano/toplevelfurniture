import { useEffect, useLayoutEffect, useRef } from "react";

export const calmMotion = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

export function useTitle(title) {
  useEffect(() => { document.title = title; }, [title]);
}

// Parts marked data-rv rise in as they scroll into view. data-rv="kids" does it for each child.
export function useReveal() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (calmMotion() || !("IntersectionObserver" in window)) return;
    const seen = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("in"); seen.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    const parts = [...root.current.querySelectorAll("[data-rv]")].flatMap(g => (g.dataset.rv === "kids" ? [...g.children] : [g]).map((el, i) => [el, i]));
    parts.forEach(([el, i]) => { el.style.setProperty("--d", i % 5); el.classList.add("rv"); seen.observe(el); });
    return () => { seen.disconnect(); parts.forEach(([el]) => el.classList.remove("rv", "in")); };
  }, []);
  return root;
}
