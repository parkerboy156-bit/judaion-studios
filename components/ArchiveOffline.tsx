"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

/* ------------------------------------------------------------------
   ARCHIVE OFFLINE — the 503 screen shown when the archive's data
   request fails or times out.

   Three layers, stacked like the Photoshop comp:
     1. plate    — room + red 503, no text, no vignette
     2. live text — positioned on the plate's own frame-line gaps
     3. vignette — black, alpha 0 → 70% at the edges, OVER the text so it
                   tapers into the corners exactly as in the comp; fitted
                   to the window rather than cropped with the plate
   The buttons sit above the vignette so they never read as disabled.

   The STAGE box reproduces object-cover in CSS (always 16:9, covering
   the viewport) and is a size container, so every position is a % of
   the 2560×1440 artwork and every font size is in cqw — the text scales
   and crops WITH the plate instead of drifting off its frame gaps.
   At 2560 wide, 1cqw = 25.6px.
------------------------------------------------------------------- */

const PLATE = "/archive-503.avif";
const VIGNETTE = "/archive-503-vignette.avif";

// Kept in step with ArchiveClient's request deadline so the label stays true.
export const ARCHIVE_TIMEOUT_MS = 6000; // ~2× a slow-3G load; healthy loads measured 0.4–0.8s

// The 16:9 stage, sized to cover the window (CSS object-cover).
const STAGE_W = "max(100vw, 177.78vh)";
const STAGE_H = "max(100vh, 56.25vw)";

const LABEL =
  "absolute font-brand-cn uppercase text-white/55 whitespace-nowrap leading-none tracking-[0.35em] text-[max(7px,0.47cqw)]";

/* STOPGAP for phones until the portrait plate exists: the same copy and
   actions, stacked and centred on black. Replace with a real mobile
   composition when the artwork is ready. */
function MobileStopgap({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) {
  return (
    <div className="lg:hidden absolute inset-0 flex flex-col items-center justify-center gap-7 px-8 text-center">
      <span className="font-brand-cn uppercase text-white/55 text-[9px] tracking-[0.35em]">
        Err. 503 — Service Unavailable
      </span>
      <h1 className="uppercase leading-none tracking-[0.3em] text-[7vw] whitespace-nowrap">
        <span className="font-brand-other-regular text-white/80">Archive</span>
        {/* Fixed-width dots: centred text would otherwise shift as they cycle. */}
        <span className="font-brand-other-medium text-white ml-[0.6em] cycling-dots [&::after]:inline-block [&::after]:w-[2em] [&::after]:text-left">
          Offline
        </span>
      </h1>
      <p className="font-brand-secondary-thin uppercase text-white/85 text-[10px] leading-[1.6] tracking-[0.25em] max-w-[30ch]">
        The archive server failed to respond, the outage is temporary.
      </p>
      <span className="font-brand-cn uppercase text-white/55 text-[9px] tracking-[0.24em]">
        Status: <span className="text-white/90">{retrying ? "Retrying" : "Offline"}</span>
        <span className="mx-[0.8em] opacity-60">·</span>
        Req. Timeout <span className="text-white/90">{ARCHIVE_TIMEOUT_MS}ms</span>
      </span>
      <div className="mt-4 flex items-center gap-10">
        <Link href="/projectarchive" aria-label="Exit to the Project Archive" className="w-16">
          <img src="/exit.png" alt="" className="w-full h-auto opacity-80" />
        </Link>
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="flex items-center gap-2.5 font-brand-bold text-[14px] uppercase tracking-[0.2em] text-white/85 disabled:text-white/40"
        >
          <img src="/retry.webp" alt="" aria-hidden="true" className="h-4 w-auto opacity-90" />
          <span aria-hidden="true" className="h-4 w-px bg-white/15" />
          {retrying ? "Retrying" : "Retry"}
        </button>
      </div>
    </div>
  );
}

export default function ArchiveOffline({
  onRetry,
  retrying,
}: {
  onRetry: () => void;
  retrying: boolean;
}) {
  // "R" retries, like the button's [R] hint. Ignored with modifiers (Ctrl+R
  // must still reload the page), on key-repeat, and while a retry is running.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "r" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!retrying) onRetry();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onRetry, retrying]);

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden bg-black" role="alert">
      {/* Desktop composition. Below lg the 16:9 plate crops away the frame and copy, so phones get the stacked stopgap at the end until the portrait plate exists. lazy = hidden images are never fetched on phones. */}
      <div className="hidden lg:block">
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 [container-type:size]"
        // Fill (cover), like the site's other plates: no bars, the artwork's edges crop instead.
        style={{ width: STAGE_W, height: STAGE_H }}
      >
        <img src={PLATE} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 w-full h-full" />

        {/* ── LIVE TEXT — under the vignette ── */}
        <span className={LABEL} style={{ left: "19.8%", top: "13.99%", transform: "translateY(-50%)" }}>
          JUDAION Studios
        </span>
        <span
          className={LABEL}
          style={{ right: "21.88%", top: "13.99%", transform: "translateY(-50%)" }}
        >
          Err. 503 — Service Unavailable
        </span>
        {/* Vertical, left of the frame, reading bottom → top with the letters' feet toward the frame line. */}
        <span
          className={`${LABEL} [writing-mode:vertical-rl] !tracking-[0.24em] !text-[max(7px,0.41cqw)]`}
          style={{ left: "14.73%", top: "59%", transform: "translate(-50%, -50%) rotate(180deg)" }}
        >
          Status: <span className="text-white/90">{retrying ? "Retrying" : "Offline"}</span>
          {/* The real deadline from ArchiveClient, so the label can't drift from it. */}
          <span className="mx-[0.8em] opacity-60">·</span>
          Req. Timeout <span className="text-white/90">{ARCHIVE_TIMEOUT_MS}ms</span>
        </span>

        <h1
          className="absolute uppercase whitespace-nowrap leading-none tracking-[0.44em] text-[1.875cqw]"
          style={{ left: "17.5%", top: "81.84%" }}
        >
          <span className="font-brand-other-regular text-white/80">Archive</span>
          {/* Margin, not a space: a space plus tracking doubled the gap. */}
          {/* Dots cycle . .. ... like the site's loaders (.cycling-dots). */}
          <span className="font-brand-other-medium text-white ml-[1.19cqw] cycling-dots">Offline</span>
        </h1>

        {/* Body copy, beside the plate's red asterisk. Both lines justified to
            the full width, line break fixed, exactly as in the comp. */}
        <p
          className="absolute font-brand-secondary-thin uppercase text-white/85 leading-[1.2] tracking-[0.28em] text-[max(7px,0.66cqw)] text-justify [text-align-last:justify]"
          style={{ left: "59.375%", top: "82.9%", width: "20.6%" }}
        >
          The archive server failed to respond,
          <br />
          the outage is temporary.
        </p>

      </div>

      {/* ── VIGNETTE — over the text, but fitted to the WINDOW, not the
          cropped stage: the crop cut off its darkest bands, so it read far
          weaker than the comp. Stretching a soft gradient is invisible. ── */}
      <img
        src={VIGNETTE}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* ── RETRY — outside the cropped stage so it can never be cut off.
          It sits under the frame's bottom-right corner as in the comp, but
          clamp to the window's bottom edge when the crop would hide that spot. */}
      {/* Styled like the focus view's "EXIT [ESC] | icon" bar. */}
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        aria-keyshortcuts="R"
        className="absolute flex items-center gap-2.5 lg:gap-3 font-brand-bold text-[14px] lg:text-[15px] uppercase tracking-[0.2em] text-white/85 hover:text-white disabled:text-white/40 transition-colors duration-200 cursor-pointer disabled:cursor-default"
        // Mirrors the exit sign: centred between the frame's right line and the window edge, foot level with the frame's bottom line.
        style={{
          right: `calc((${STAGE_W} * 0.1809 - (${STAGE_W} - 100vw) / 2) / 2)`,
          top: `calc(50vh + ${STAGE_H} * 0.3736)`,
          transform: "translate(50%, -100%)",
        }}
      >
        <img
          src="/retry.webp"
          alt=""
          aria-hidden="true"
          className="h-4 lg:h-4.5 w-auto opacity-90"
        />
        <span aria-hidden="true" className="h-4 w-px bg-white/15" />
        <span className="flex items-center gap-2">
          {retrying ? "Retrying" : "Retry"}
          <span className="hidden lg:inline font-brand-secondary-thin text-[9px] tracking-[0.2em] text-white/40">
            [R]
          </span>
        </span>
      </button>

      {/* ── EXIT — the tier pages' exit sign at the window's bottom-left,
          its foot level with the frame's bottom line. Goes to /projectarchive,
          the archive's own home, rather than the lobby, which would break the
          site's floor-by-floor flow. Width scales with the artwork. */}
      <Link
        href="/projectarchive"
        aria-label="Exit to the Project Archive"
        // Tier-page sizes (64/80/96px); centred between the window edge and the frame's left line, foot level with its bottom line.
        className="group absolute -translate-y-full [--exit-w:4rem] lg:[--exit-w:5rem] xl:[--exit-w:6rem] w-[var(--exit-w)]"
        style={{
          left: `calc((${STAGE_W} * 0.1566 - (${STAGE_W} - 100vw) / 2 - var(--exit-w)) / 2)`,
          top: `calc(50vh + ${STAGE_H} * 0.3736)`,
        }}
      >
        <motion.img
          src="/exit.png"
          alt=""
          className="w-full h-auto opacity-80 group-hover:opacity-100 duration-300 drop-shadow-[0_0_6px_rgba(255,255,255,0.35)] group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
          animate={{ x: [0, -4, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      </Link>
      </div>

      <MobileStopgap onRetry={onRetry} retrying={retrying} />
    </div>
  );
}
