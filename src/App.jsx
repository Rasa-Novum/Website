import { startTransition, useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import Landing from './pages/Landing';
import Mods, { prepareDialogs } from './pages/Mods';
import text from './lang/en_us.json';
import { mods, handbook } from './mods';
import useDialogSound from './useDialogSound';
import './App.css';

const { pages } = text;

function currentSlug() {
  return (location.hash || location.pathname).slice(1);
}

function useToggle(key, on, off, initial) {
  const [enabled, setEnabled] = useState(() => {
    if (initial !== undefined) return initial;
    try { return localStorage.getItem(key) === on; }
    catch { return false; }
  });

  function toggle() {
    setEnabled(!enabled);
    try { localStorage.setItem(key, enabled ? off : on); }
    catch { /* Keep the setting for this visit when storage is blocked. */ }
  }

  return [enabled, toggle];
}

export default function App({ scene }) {
  const [dark, toggleScene] = useToggle('scene', 'night', 'day', scene.dark);
  const [muted, toggleMute] = useToggle('muted', 'true', 'false');
  const [current, setCurrent] = useState(currentSlug);

  const mod = mods.find(item => item.slug === current);
  const page = Object.hasOwn(pages, current) && pages[current];
  const active = Boolean(page || mod || current === 'mods');
  useDialogSound(active ? current : '', muted);

  const sync = useCallback(() => {
    const slug = currentSlug();
    if (active && slug && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      startTransition(() => setCurrent(slug));
    } else {
      setCurrent(slug);
    }
  }, [active]);

  useEffect(() => {
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [sync]);

  const open = useCallback(slug => {
    const sceneUrl = '/' + location.search;
    const url = slug ? sceneUrl + '#' + slug : sceneUrl;
    const depth = history.state?.dialogDepth ?? 0;

    if (active && (!slug || slug === 'mods')) {
      if (depth) return history.go(slug ? -1 : -depth);
      history.replaceState(null, '', url);
    } else {
      if (active && !depth) {
        history.replaceState(null, '', sceneUrl);
        history.pushState({ dialogDepth: 1 }, '', sceneUrl + '#mods');
      }
      history.pushState({ dialogDepth: active ? 2 : 1 }, '', url);
    }
    sync();
  }, [active, sync]);

  function close() {
    open('');
  }

  useEffect(() => {
    if (active) return;
    function onKey(event) {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key.toLowerCase() === 'n') open(handbook.slug);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, open]);

  return (
    <>
      <Header open={open} dark={dark} toggleScene={toggleScene} muted={muted} toggleMute={toggleMute} />
      <Landing open={open} selected={mod} scene={scene} dark={dark} onReady={prepareDialogs} />
      {active && (
        <Mods current={current} page={page} mod={mod} open={open} close={close} />
      )}
    </>
  );
}
