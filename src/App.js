import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Landing from './pages/Landing';
import Mods from './pages/Mods';
import text from './lang/en_us.json';
import { mods, handbook } from './mods';
import './App.css';

const { pages } = text;

function World() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem('scene') === 'night';
    } catch {
      return false;
    }
  });

  function toggleScene() {
    setDark(!dark);
    try {
      localStorage.setItem('scene', dark ? 'day' : 'night');
    } catch {
      // Keep the toggle usable when the browser blocks storage.
    }
  }

  const { hash, pathname, state } = useLocation();
  const navigate = useNavigate();
  // Hash links also work when a visitor refreshes on static hosting.
  const current = (hash || pathname).slice(1);
  const mod = mods.find(item => item.slug === current);
  const page = Object.hasOwn(pages, current) && pages[current];
  const active = Boolean(page || mod || current === 'mods');

  const open = useCallback(slug => {
    navigate('/#' + slug, { replace: active, state: active ? state : { fromScene: true } });
  }, [active, navigate, state]);

  function close() {
    if (state?.fromScene) navigate(-1);
    else navigate('/', { replace: true });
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
    <div className={active ? 'frame paused' : 'frame'}>
      <Header open={open} dark={dark} toggleScene={toggleScene} />
      <Landing open={open} selected={mod} dark={dark} />
      {active && (
        <Mods key={current} page={page} mod={mod} open={open} close={close} />
      )}
    </div>
  );
}

export default function App() {
  return <BrowserRouter><World /></BrowserRouter>;
}
