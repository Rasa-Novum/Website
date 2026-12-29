import { useEffect, useRef, useState } from 'react';
import loadImage from '../loadImage';
import './AltarBook.css';

const folder = '/assets/scene/altar/';
const frames = Array.from({ length: 13 }, (_, i) => folder + 'book_' + String(i + 1).padStart(2, '0') + '.png');
const paper = folder + 'paper.png';
const partial = folder + 'paper_overlay_partial.png';
const full = folder + 'paper_overlay_full.png';

// A direct link can open the book before the landscape has finished loading.
let ready;
export function prepareBook() {
  return ready ??= Promise.all([...frames, paper, partial, full].map(loadImage)).catch(() => false);
}

const fps = 15;
const revealStart = 8;
const revealTicks = 9; // 600 ms at 15 fps
const lastTick = Math.max(frames.length, revealStart + revealTicks);
const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';

function decode(text, tick) {
  const progress = (tick - revealStart) / revealTicks;
  return Array.from(text, (char, i) => {
    const order = (i * 0.618034) % 1;
    if (char === ' ' || order < progress) return char;
    return runes[char.charCodeAt(0) % runes.length];
  }).join('');
}

function AltarSeal({ icon }) {
  const seal = useRef(null);
  useEffect(() => {
    loadImage(icon).then(image => {
      if (!seal.current) return;
      const ctx = seal.current.getContext('2d');
      // Use whole rows on the paper's 350 x 250 grid, centered at (113, 132).
      const radius = 22;
      ctx.save();
      ctx.translate(113, 132);
      ctx.beginPath();
      for (let y = -radius; y < radius; y++) {
        const half = Math.round(Math.sqrt(radius ** 2 - (y + 0.5) ** 2));
        ctx.rect(-half, y, 2 * half, 1);
      }
      ctx.fillStyle = '#2b2b2b';
      ctx.fill();
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, -18, -18, 36, 36);
      ctx.restore();
    });
  }, [icon]);

  return <canvas className="altar-icon" ref={seal} width={350} height={250} aria-hidden="true" />;
}

export default function AltarBook({ mod, children }) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [tick, setTick] = useState(reduced ? lastTick : 0);

  useEffect(() => {
    if (reduced) return;
    let stopped = false;
    let timer;
    prepareBook().then(loaded => {
      if (stopped) return;
      if (!loaded) {
        setTick(lastTick);
        return;
      }
      const start = performance.now();
      function advance() {
        const elapsed = performance.now() - start;
        const next = Math.min(lastTick, Math.floor(elapsed * fps / 1000));
        setTick(next);
        if (next < lastTick) timer = setTimeout(advance, (next + 1) * 1000 / fps - elapsed);
      }
      advance();
    });
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [reduced]);

  // Frame one is held twice. Pages and text appear under the turning sheets at frame seven.
  const cover = frames[Math.max(0, Math.min(tick, frames.length) - 1)];
  return (
    <section className="altar-book">
      {tick >= 7 && (
        <>
          <img src={paper} alt="" />
          <img src={partial} alt="" />
          <h2 aria-label={mod.name}>{decode(mod.name, tick)}</h2>
          <AltarSeal icon={mod.icon} />
          <p aria-label={mod.description}>{decode(mod.description, tick)}</p>
          <img className="ink" src={full} alt="" />
          <img className="ink" src={partial} alt="" />
          {children}
        </>
      )}
      <img src={cover} alt="" />
    </section>
  );
}
