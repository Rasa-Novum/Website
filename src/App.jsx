import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import Landing from './pages/Landing';
import Mods, { prepareDialogs } from './pages/Mods';
import text from './lang/en_us.json';
import { mods, handbook } from './mods';
import './App.css';

const { pages } = text;

function currentSlug() {
  return (location.hash || location.pathname).slice(1);
}

export default function App({ scene }) {
  const [dark, setDark] = useState(scene.dark);
  const [current, setCurrent] = useState(currentSlug);

  function toggleScene() {
    setDark(!dark);
    try {
      localStorage.setItem('scene', dark ? 'day' : 'night');
    } catch {
      // Keep the toggle usable when the browser blocks storage.
    }
  }

  const mod = mods.find(item => item.slug === current);
  const page = Object.hasOwn(pages, current) && pages[current];
  const active = Boolean(page || mod || current === 'mods');

  useEffect(() => {
    const sync = () => setCurrent(currentSlug());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  // A whole dialog session occupies one history entry, even across menu changes.
  const open = useCallback(slug => {
    const url = '/' + location.search + (slug ? '#' + slug : '');
    if (active) history.replaceState(history.state, '', url);
    else history.pushState({ fromScene: true }, '', url);
    setCurrent(slug);
  }, [active]);

  function close() {
    if (history.state?.fromScene) history.back();
    else open('');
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
      <Header open={open} dark={dark} toggleScene={toggleScene} />
      <Landing open={open} selected={mod} scene={scene} dark={dark} onReady={prepareDialogs} />
      {active && (
        <Mods key={current} page={page} mod={mod} open={open} close={close} />
      )}
    </>
  );
}
