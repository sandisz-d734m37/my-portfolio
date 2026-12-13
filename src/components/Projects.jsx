import { lazy, useEffect, useState } from "react";
import CollapsibleSection from "./CollapsibleSection";

const ProjectOne = lazy(() => import("./ProjectOne"));
const ProjectTwo = lazy(() => import("./GraphicsPage"));

const sections = [
  {
    id: "project_one",
    title: "System Of A Down",
    subtitle: "Toxicity 25th Anniversary",
    Component: ProjectOne,
  },
];

function SectionLabel({ title, subtitle }) {
  return (
    <span className="flex flex-col text-left">
      <span className="text-2xl font-bold leading-tight">{title}</span>
      {subtitle && (
        <span className="text-base italic font-normal">{subtitle}</span>
      )}
    </span>
  );
}

const collapsibleSections = sections.filter((s) => s.Component);
const DEFAULT_SECTION = "project_one";
const SCROLL_OFFSET = 4;
const SCROLL_DURATION = 650;
let cancelActiveScroll = null;

function scrollToSectionTop(id) {
  if (cancelActiveScroll) cancelActiveScroll();

  const root = document.documentElement;
  const prevScrollBehavior = root.style.scrollBehavior;
  // If your CSS sets `scroll-behavior: smooth`, per-frame scrollTo calls would fight it.
  root.style.scrollBehavior = "auto";

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const start = window.scrollY;
  const startTime = performance.now();
  let raf = 0;
  let stopped = false;

  const interruptEvents = ["wheel", "touchstart", "keydown"];

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    interruptEvents.forEach((ev) => window.removeEventListener(ev, stop));
    root.style.scrollBehavior = prevScrollBehavior;
    if (cancelActiveScroll === stop) cancelActiveScroll = null;
  }

  interruptEvents.forEach((ev) =>
    window.addEventListener(ev, stop, { passive: true }),
  );
  cancelActiveScroll = stop;

  function tick(now) {
    if (stopped) return;
    const el = document.getElementById(id);
    if (!el) return stop();

    // Re-measured every frame because the layout above this section may still be collapsing.
    const target = Math.max(
      0,
      el.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET,
    );
    const p = reduceMotion
      ? 1
      : Math.min(1, (now - startTime) / SCROLL_DURATION);
    const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
    window.scrollTo(0, start + (target - start) * eased);

    if (p < 1) raf = requestAnimationFrame(tick);
    else stop();
  }

  raf = requestAnimationFrame(tick);
}

function getInitialActiveId() {
  const id = window.location.hash.slice(1);
  return collapsibleSections.some((s) => s.id === id) ? id : DEFAULT_SECTION;
}

export default function Projects() {
  const [activeId, setActiveId] = useState(getInitialActiveId);
  function selectSection(id) {
    if (id === activeId) {
      setActiveId(null); // all sections collapsed
      return;
    }
    setActiveId(id);
    scrollToSectionTop(id);
  }

  // Home menu click: open the section (if collapsible) and scroll to its top.
  function goToSection(section) {
    if (section.Component) setActiveId(section.id);
    scrollToSectionTop(section.id);
  }

  // Deep links: sandisz.com/#project_two scrolls to that section on load.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!sections.some((s) => s.id === id)) return;
    const t = setTimeout(() => scrollToSectionTop(id), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="pb-6">
      <div className="grid grid-cols-1 gap-4">
        {collapsibleSections.map(({ id, title, subtitle, Component }) => (
          <CollapsibleSection
            key={id}
            id={id}
            label={<SectionLabel title={title} subtitle={subtitle} />}
            open={activeId === id}
            onSelect={() => selectSection(id)}
          >
            <Component />
          </CollapsibleSection>
        ))}
      </div>
    </div>
  );
}
