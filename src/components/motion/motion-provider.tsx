"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { attachPointerTrail } from "@/components/motion/pointer-trail";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Site-wide motion. Pages opt in with data attributes, so server components stay server components:
 *
 *   data-reveal="lines"   heading revealed line by line from behind a mask
 *   data-reveal="up"      fades in while rising
 *   data-reveal="clip"    image/photo slot uncovered from the bottom
 *   data-reveal-group     its [data-reveal-item] children come in one after another
 *   data-delay="0.2"      extra delay (seconds) for any of the above
 *   data-timeline         line that draws with scroll; [data-timeline-step] light up as it passes
 *   data-compare          [data-compare-show] fades back while [data-compare-us] comes forward
 *   data-marquee          endless band whose speed follows the scroll
 *   data-trail            soft light trail behind the pointer (desktop only)
 *   data-magnetic         button that leans toward the pointer
 *
 * The motion language is the tango's: slow, elegant, with pauses. Long expo/power3 ease-outs, no bounce.
 * Everything is skipped for visitors who prefer reduced motion (the inline script in the layout never adds
 * the `motion` class, so nothing starts hidden).
 */

const EASE = "expo.out";

declare global {
  interface Window {
    __laYuntaMotion?: boolean;
  }
}

function delayOf(element: Element) {
  return Number((element as HTMLElement).dataset.delay ?? 0) || 0;
}

/** Elements already in the first screen animate right away (as an intro); the rest wait for the scroll. */
function triggerFor(element: Element) {
  return { trigger: element, start: "top 88%", once: true };
}

function setupReveals(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-reveal="lines"]').forEach((element) => {
    gsap.set(element, { autoAlpha: 1 });
    SplitText.create(element, {
      type: "lines",
      mask: "lines",
      // The mask gets the class "split-line-mask"; globals.css gives it room for descenders and accents.
      linesClass: "split-line",
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 135, // enough to clear the mask's extra bottom padding
          duration: 1.3,
          ease: EASE,
          stagger: 0.12,
          delay: delayOf(element),
          scrollTrigger: triggerFor(element),
        });
      },
    });
  });

  root.querySelectorAll<HTMLElement>('[data-reveal="up"]').forEach((element) => {
    gsap.fromTo(
      element,
      { autoAlpha: 0, y: 28 },
      { autoAlpha: 1, y: 0, duration: 1.2, ease: EASE, delay: delayOf(element), scrollTrigger: triggerFor(element) },
    );
  });

  root.querySelectorAll<HTMLElement>('[data-reveal="clip"]').forEach((element) => {
    gsap.fromTo(
      element,
      { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0% round 12px)" },
      {
        clipPath: "inset(0% 0% 0% 0% round 12px)",
        duration: 1.6,
        ease: "power3.inOut",
        delay: delayOf(element),
        scrollTrigger: triggerFor(element),
      },
    );
  });

  root.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((group) => {
    const items = group.querySelectorAll<HTMLElement>("[data-reveal-item]");
    if (items.length === 0) {
      return;
    }
    gsap.fromTo(
      items,
      { autoAlpha: 0, y: 32 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 1.1,
        ease: EASE,
        stagger: 0.1,
        delay: delayOf(group),
        scrollTrigger: triggerFor(group),
      },
    );
  });
}

function setupTimelines(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>("[data-timeline]").forEach((timeline) => {
    const progress = timeline.querySelector<HTMLElement>("[data-timeline-progress]");
    if (progress) {
      gsap.fromTo(
        progress,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: timeline, start: "top 65%", end: "bottom 65%", scrub: 0.6 },
        },
      );
    }

    timeline.querySelectorAll<HTMLElement>("[data-timeline-step]").forEach((step) => {
      const content = step.querySelector<HTMLElement>("[data-timeline-content]") ?? step;
      gsap.fromTo(content, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 1, ease: EASE, scrollTrigger: triggerFor(step) });
      ScrollTrigger.create({
        trigger: step,
        start: "top 65%",
        onEnter: () => step.classList.add("is-active"),
        onLeaveBack: () => step.classList.remove("is-active"),
      });
    });
  });
}

function setupCompare(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>("[data-compare]").forEach((compare) => {
    const show = compare.querySelector<HTMLElement>("[data-compare-show]");
    const us = compare.querySelector<HTMLElement>("[data-compare-us]");
    const scroll = { trigger: compare, start: "top 80%", end: "center 45%", scrub: 0.8 };

    if (show) {
      gsap.fromTo(show, { autoAlpha: 1, scale: 1, filter: "saturate(1)" }, { autoAlpha: 0.5, scale: 0.97, filter: "saturate(0)", ease: "none", scrollTrigger: scroll });
    }
    if (us) {
      gsap.fromTo(us, { autoAlpha: 0.6, y: 60 }, { autoAlpha: 1, y: 0, ease: "none", scrollTrigger: scroll });
      gsap.fromTo(
        us.querySelectorAll("[data-compare-row]"),
        { autoAlpha: 0, x: 20 },
        { autoAlpha: 1, x: 0, duration: 1, ease: EASE, stagger: 0.08, scrollTrigger: { trigger: us, start: "top 70%", once: true } },
      );
    }
  });
}

function setupMarquees(root: HTMLElement, lenis: Lenis | null) {
  const cleanups: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-marquee]").forEach((marquee) => {
    const track = marquee.querySelector<HTMLElement>("[data-marquee-track]");
    if (!track) {
      return;
    }
    const loop = gsap.to(track, { xPercent: -50, duration: 45, ease: "none", repeat: -1 });
    if (lenis) {
      // Scrolling speeds the band up (and reverses it when scrolling back), then it eases back to its walk.
      const onScroll = ({ velocity }: { velocity: number }) => {
        const boost = gsap.utils.clamp(-6, 6, velocity / 4);
        gsap.to(loop, { timeScale: (velocity < 0 ? -1 : 1) * (1 + Math.abs(boost)), duration: 0.3, overwrite: true });
        gsap.to(loop, { timeScale: velocity < 0 ? -1 : 1, duration: 1.4, delay: 0.3, overwrite: false });
      };
      lenis.on("scroll", onScroll);
      cleanups.push(() => lenis.off("scroll", onScroll));
    }
  });
  return () => cleanups.forEach((cleanup) => cleanup());
}

function setupMagnetic(root: HTMLElement) {
  const cleanups: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((element) => {
    const xTo = gsap.quickTo(element, "x", { duration: 0.6, ease: "power3.out" });
    const yTo = gsap.quickTo(element, "y", { duration: 0.6, ease: "power3.out" });
    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      xTo((event.clientX - (rect.left + rect.width / 2)) * 0.25);
      yTo((event.clientY - (rect.top + rect.height / 2)) * 0.35);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);
    cleanups.push(() => {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
    });
  });
  return () => cleanups.forEach((cleanup) => cleanup());
}

function setupHeader(lenis: Lenis | null) {
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  if (!header || !lenis) {
    return () => {};
  }
  let hidden = false;
  const onScroll = ({ scroll, direction }: { scroll: number; direction: number }) => {
    const menuOpen = header.querySelector('[aria-expanded="true"]');
    const shouldHide = scroll > 160 && direction === 1 && !menuOpen;
    if (shouldHide !== hidden) {
      hidden = shouldHide;
      gsap.to(header, { yPercent: hidden ? -100 : 0, duration: 0.5, ease: "power3.out" });
    }
  };
  lenis.on("scroll", onScroll);
  return () => {
    lenis.off("scroll", onScroll);
    gsap.set(header, { yPercent: 0 });
  };
}

export function MotionProvider() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const isFirstRoute = useRef(true);

  // Smooth scroll lives for the whole visit.
  useEffect(() => {
    if (!document.documentElement.classList.contains("motion")) {
      return;
    }
    window.__laYuntaMotion = true;

    const lenis = new Lenis({ duration: 1.15, anchors: { offset: -80 } });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Animations are rebuilt for every page.
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("motion")) {
      return;
    }
    const lenis = lenisRef.current;
    const cleanups: (() => void)[] = [];

    if (!isFirstRoute.current) {
      lenis?.scrollTo(0, { immediate: true });
    }

    const context = gsap.context(() => {
      const main = document.querySelector<HTMLElement>("main");
      if (main && !isFirstRoute.current) {
        gsap.from(main, { autoAlpha: 0, y: 16, duration: 0.7, ease: "power3.out" });
      }
      setupReveals(document.body);
      setupTimelines(document.body);
      setupCompare(document.body);
      cleanups.push(setupMarquees(document.body, lenis));
    });

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (finePointer) {
      cleanups.push(setupMagnetic(document.body));
      document.querySelectorAll<HTMLElement>("[data-trail]").forEach((element) => cleanups.push(attachPointerTrail(element)));
    }
    cleanups.push(setupHeader(lenis));

    isFirstRoute.current = false;
    // Fonts change line breaks and heights: recompute trigger positions once they're in.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      context.revert();
    };
  }, [pathname]);

  return null;
}
