import { useState } from 'react';
import { regions, handbook } from '../mods';
import text from '../lang/en_us.json';
import Panorama from '../components/Panorama';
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

export default function Landing({ open, selected, scene, dark, onReady }) {
  const [preload, setPreload] = useState(false);
  const [alternateReady, setAlternateReady] = useState(false);
  const switched = dark !== scene.dark;

  function sceneLoaded() {
    if (navigator.connection?.saveData) return;
    setPreload(true);
    onReady();
  }

  return (
    <main className="valley" aria-label={text.explore}>
      <Panorama layer="scene" initialPosition={0.5}>
        <img className="landscape" src={scene.initial}
          fetchPriority="high" onLoad={sceneLoaded} onError={sceneLoaded} alt="" draggable="false" />
        {(preload || switched || alternateReady) && (
          <img className="landscape alternate" src={scene.alternate}
            fetchPriority={switched ? 'high' : 'low'} onLoad={() => setAlternateReady(true)}
            style={{ opacity: switched && alternateReady ? 1 : 0 }} alt="" draggable="false" />
        )}
        <div className="lava" />
        {regions.map((mod, index) => (
          <Hotspot key={mod.slug} mod={mod} index={index} open={open} selected={selected === mod} />
        ))}
      </Panorama>
      <button className="handbook" onClick={() => open(handbook.slug)} aria-expanded={selected === handbook}
        aria-label={handbook.name} aria-keyshortcuts="N" aria-haspopup="dialog">
        <span>{text.handbookPrompt}</span>
        <img src={handbook.marker} alt="" />
      </button>
    </main>
  );
}
