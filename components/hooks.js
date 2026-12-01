"use client";

import { useEffect, useRef, useState } from "react";

// Today's date, set after the page loads so the server and browser never disagree.
export function useToday() {
  const [d, setD] = useState(null);
  useEffect(() => {
    const n = new Date();
    n.setHours(0, 0, 0, 0);
    setD(n);
  }, []);
  return d;
}

const parse = (iso) => new Date(iso + "T00:00:00");
export const fmtDate = (iso) => parse(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
export const dayOf = (iso) => parse(iso).getDate();
export const monthOf = (iso) => parse(iso).toLocaleDateString("en-GB", { month: "short" });

// "past", "today" or "upcoming" (null until the page has loaded)
export function statusOf(iso, today) {
  if (!iso || !today) return null;
  const diff = Math.round((parse(iso) - today) / 86400000);
  return diff < 0 ? "past" : diff === 0 ? "today" : "upcoming";
}

// Fades sections in as they scroll into view. Content stays visible if scripts are off.
// Also picks up elements that appear later (for example after the date check changes the events list).
export function useReveal() {
  useEffect(() => {
    document.documentElement.classList.add("js");
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (list) => list.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    const scan = () =>
      document.querySelectorAll(".rv:not(.in):not([data-watched])").forEach((el) => { el.setAttribute("data-watched", "1"); io.observe(el); });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
}

// Which section is on screen, for highlighting the menu
export function useActiveSection(ids) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (list) => list.forEach((x) => { if (x.isIntersecting) setActive(x.target.id); }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids.join(",")]);
  return active;
}

// Counts up to a number the first time it scrolls into view
export function CountUp({ value, suffix = "" }) {
  const ref = useRef(null);
  const [n, setN] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    const io = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / 1200);
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [value]);
  return <span ref={ref}>{n.toLocaleString("en-US")}{suffix}</span>;
}
