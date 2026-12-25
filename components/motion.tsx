'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect } from 'react';
import { countTarget } from '@/lib/gallery';

/** Where an element starts before it is revealed, by the value of data-reveal. */
const FROM: Record<string, gsap.TweenVars> = {
  up: { opacity: 0, y: 28 },
  fade: { opacity: 0 },
  left: { opacity: 0, x: -36 },
  right: { opacity: 0, x: 36 },
  zoom: { opacity: 0, scale: 0.94 },
};

/** Seconds between two elements that come into view together. */
const STAGGER = 0.07;

/**
 * Whether the visitor asked the system for less motion.
 * @returns true when animations must be skipped
 */
export function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** What one run of the animations has touched, so that it can be undone. */
interface MotionState {
  /** Running drift animations, by element. */
  floats: Map<Element, gsap.core.Tween>;
  /** Elements that carry a marker attribute. */
  marked: Set<HTMLElement>;
  /** Elements moved to a starting state. */
  moved: Set<HTMLElement>;
  /** Original text of the figures that count up. */
  figures: Map<HTMLElement, string>;
}

/**
 * Put an element in its starting state and note it for the reveal.
 * @param element element to reveal later
 * @param variant value of data-reveal (up, fade, left, right, zoom)
 * @param targets list the element is added to
 */
function prepare(element: HTMLElement, variant: string | undefined, targets: HTMLElement[]): void {
  gsap.set(element, FROM[variant ?? ''] ?? FROM.up ?? {});
  targets.push(element);
}

/**
 * Find elements that are new on the page and animate them:
 * - data-reveal: the element comes in when it scrolls into view
 * - data-reveal-group: the same for each child, one after the other
 * - data-count: a whole number counts up from zero
 * - data-float: a decorative element drifts slowly
 * Elements already handled carry a marker attribute and are left alone.
 * @param state what this run has touched so far
 */
function scan(state: MotionState): void {
  const { floats, marked, moved, figures } = state;
  // Triggers and drifts of elements that left the page.
  for (const trigger of ScrollTrigger.getAll()) {
    if (trigger.trigger && !trigger.trigger.isConnected) trigger.kill();
  }
  for (const [element, tween] of floats) {
    if (!element.isConnected) {
      tween.kill();
      floats.delete(element);
    }
  }

  const still = reducedMotion();
  const targets: HTMLElement[] = [];
  for (const element of document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])')) {
    if (!still) prepare(element, element.dataset.reveal, targets);
    element.dataset.revealed = '';
    marked.add(element);
  }
  for (const group of document.querySelectorAll<HTMLElement>('[data-reveal-group]:not([data-revealed])')) {
    if (!still) {
      for (const child of group.children) {
        if (child instanceof HTMLElement) prepare(child, group.dataset.revealGroup, targets);
      }
    }
    group.dataset.revealed = '';
    marked.add(group);
  }
  for (const element of targets) moved.add(element);
  if (targets.length > 0) {
    ScrollTrigger.batch(targets, {
      start: 'top bottom',
      once: true,
      onEnter: (batch) => {
        batch.forEach((element, index) => {
          const own = Number((element as HTMLElement).dataset.revealDelay ?? 0) || 0;
          gsap.to(element, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.7, ease: 'power3.out', delay: own + Math.min(index * STAGGER, 0.5), overwrite: true, clearProps: 'opacity,transform' });
        });
      },
    });
  }

  for (const element of document.querySelectorAll<HTMLElement>('[data-count]:not([data-counted])')) {
    const target = countTarget(element.textContent);
    marked.add(element);
    if (still || target === null || target === 0) {
      element.dataset.counted = 'done';
      continue;
    }
    element.dataset.counted = '';
    const count = { value: 0 };
    figures.set(element, String(target));
    element.textContent = '0';
    ScrollTrigger.create({
      trigger: element,
      start: 'top bottom',
      once: true,
      onEnter: () => {
        gsap.to(count, {
          value: target,
          duration: 1.2,
          ease: 'power2.out',
          onUpdate: () => {
            element.textContent = String(Math.round(count.value));
          },
          onComplete: () => {
            element.textContent = String(target);
            element.dataset.counted = 'done';
          },
        });
      },
    });
  }

  for (const element of document.querySelectorAll<HTMLElement>('[data-float]:not([data-floating])')) {
    element.dataset.floating = '';
    marked.add(element);
    if (still) continue;
    const reach = Number(element.dataset.float) || 14;
    floats.set(element, gsap.to(element, { y: reach, x: reach / 2, rotation: reach / 7, duration: 4 + (floats.size % 3), ease: 'sine.inOut', yoyo: true, repeat: -1 }));
  }
}

/**
 * Runs the page animations of the public pages with GSAP. Server components
 * only mark elements with data attributes; this component finds them, also
 * after a navigation that swaps part of the page. Renders nothing.
 */
export function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    // Tells the fail-safe script in the layout that animations are running.
    document.documentElement.dataset.motion = 'on';
    const state: MotionState = { floats: new Map(), marked: new Set(), moved: new Set(), figures: new Map() };
    let queued = 0;
    scan(state);
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        scan(state);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      if (queued) cancelAnimationFrame(queued);
      // Undo everything, so that a second run (React runs effects twice in
      // development) starts from an untouched page.
      for (const trigger of ScrollTrigger.getAll()) trigger.kill();
      for (const tween of state.floats.values()) tween.kill();
      for (const element of state.moved) {
        gsap.killTweensOf(element);
        gsap.set(element, { clearProps: 'opacity,transform' });
      }
      for (const element of state.floats.keys()) gsap.set(element, { clearProps: 'transform' });
      for (const [element, text] of state.figures) element.textContent = text;
      for (const element of state.marked) {
        delete element.dataset.revealed;
        delete element.dataset.counted;
        delete element.dataset.floating;
      }
    };
  }, []);
  return null;
}

/**
 * Styles and script that keep the page readable when animations cannot run:
 * without JavaScript, or when the script did not start within four seconds.
 * The text is a constant, nothing from a request goes into it.
 */
export function MotionFailSafe() {
  const show = '[data-reveal],[data-reveal-group]>*{opacity:1!important}';
  const script = `setTimeout(function(){if(document.documentElement.dataset.motion!=='on'){var s=document.createElement('style');s.textContent='${show}';document.head.appendChild(s)}},4000)`;
  return (
    <>
      <noscript>
        <style>{show}</style>
      </noscript>
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </>
  );
}
