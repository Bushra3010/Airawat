"use client";

import Link from "@/components/AppLink";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";

// "From our workshop": short clips from the workshop. They play silently on a loop only while
// on screen (to save data), each can be paused or switched to sound, and only one plays with sound.

const CLIPS = [
  { src: "/workshop/cutting.mp4", poster: "/workshop/cutting.jpg", title: "Cut to size", text: "Seasoned planks are cut and planed by hand." },
  { src: "/workshop/timber.mp4", poster: "/workshop/timber.jpg", title: "Stacked to settle", text: "Timber waits until it's ready to be worked." },
  { src: "/workshop/frames.mp4", poster: "/workshop/frames.jpg", title: "Frames take shape", text: "Joints are fitted before any finish goes on." },
];

function Clip({ clip, i, soundOn, onSound }: { clip: (typeof CLIPS)[number]; i: number; soundOn: boolean; onSound: (on: boolean) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [stopped, setStopped] = useState(false); // the visitor paused it; don't restart on scroll

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { setStopped(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stopped) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, [stopped]);

  useEffect(() => { if (ref.current) ref.current.muted = !soundOn; }, [soundOn]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) { setStopped(false); v.play().catch(() => {}); }
    else { setStopped(true); v.pause(); }
  };

  return (
    <figure className={`group relative w-[68%] shrink-0 snap-center overflow-hidden rounded-xl bg-black shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)] sm:w-[44%] md:w-auto ${i === 1 ? "md:translate-y-8" : ""}`}>
      <video
        ref={ref}
        src={clip.src}
        poster={clip.poster}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-label={`${clip.title}: ${clip.text}`}
        className="aspect-[3/4] w-full object-cover"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/0" />
      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-4 text-white">
        <span className="text-[11px] uppercase tracking-[0.2em] text-[#e9d3a6]">0{i + 1}</span>
        <span className="mt-1 block font-display text-xl leading-tight">{clip.title}</span>
        <span className="mt-1 block text-xs text-white/80">{clip.text}</span>
      </figcaption>
      <div className="absolute right-3 top-3 flex gap-2">
        <button onClick={toggle} aria-label={playing ? `Pause ${clip.title}` : `Play ${clip.title}`}
          className="grid h-9 w-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/70">
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button onClick={() => { onSound(!soundOn); if (!soundOn) { setStopped(false); ref.current?.play().catch(() => {}); } }}
          aria-label={soundOn ? `Mute ${clip.title}` : `Play ${clip.title} with sound`} aria-pressed={soundOn}
          className="grid h-9 w-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/70">
          {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      </div>
    </figure>
  );
}

export default function WorkshopVideos() {
  const [sound, setSound] = useState<number | null>(null);
  return (
    <section className="wrap mt-16" aria-labelledby="workshop-h">
      <div className="grid items-center gap-8 overflow-hidden rounded-lg bg-accent px-6 py-10 text-on-accent md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-10 md:px-12 md:py-14">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#e9d3a6]">From our workshop</p>
          <h2 id="workshop-h" className="mt-3 font-display text-3xl leading-tight md:text-4xl">Made by hand, in our own workshop.</h2>
          <p className="mt-4 max-w-sm text-sm text-white/85 md:text-base">
            Every piece starts as a plank of seasoned wood and is cut, joined and finished by our own craftsmen. Visit the showroom to see and feel the work up close.
          </p>
          <Link href="/stores" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink hover:bg-[#e9d3a6]">
            Visit the showroom <ArrowRight size={16} />
          </Link>
        </div>
        <div className="no-scrollbar -mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-8">
          {CLIPS.map((c, i) => (
            <Clip key={c.src} clip={c} i={i} soundOn={sound === i} onSound={(on) => setSound(on ? i : null)} />
          ))}
        </div>
      </div>
    </section>
  );
}
