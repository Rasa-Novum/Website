import React, { useState } from 'react';
import { regions, handbook } from '../mods';
import text from '../lang/en_us.json';
import './Landing.css';

function Hotspot({ mod, open, index, selected }) {
  const { name, slug, pin, path, marker } = mod;
  return (
    <button className="hotspot" aria-label={name} aria-haspopup="dialog"
      aria-expanded={selected} onClick={() => open(slug)}>
      <svg viewBox="0 0 2000 1125" aria-hidden="true">
        <path className="region" d={path} />
      </svg>
      <span className="pin" style={{
        left: pin[0] / 2000 * 100 + '%', '--anchor-y': pin[1] / 1125 * 100 + '%',
        '--delay': -index * 0.53 + 's',
      }}>
        {name}
        <span className="sprite">
          <img src={marker} alt="" />
        </span>
      </span>
    </button>
  );
}

export default function Landing({ open, selected, dark }) {
  const [startDark] = useState(dark);
  return (
    <main className="valley" aria-label={text.explore}>
      <div className="scene">
        <img className="landscape" src={startDark ? '/assets/scene/night.png' : '/assets/scene/day.png'}
          fetchpriority="high" alt="" draggable="false" />
        <img className="landscape alternate" src={startDark ? '/assets/scene/day.png' : '/assets/scene/night.png'}
          fetchpriority="low" style={{ opacity: dark === startDark ? 0 : 1 }} alt="" draggable="false" />
        <div className="lava" />
        {regions.map((mod, index) => (
          <Hotspot key={mod.slug} mod={mod} index={index} open={open} selected={selected === mod} />
        ))}
      </div>
      <button className="handbook" onClick={() => open(handbook.slug)} aria-expanded={selected === handbook}
        aria-label={handbook.name} aria-keyshortcuts="N" aria-haspopup="dialog">
        <span>{text.handbookPrompt}</span>
        <img src={handbook.marker} alt="" />
      </button>
    </main>
  );
}
