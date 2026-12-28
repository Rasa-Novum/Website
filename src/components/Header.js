import React from 'react';
import text from '../lang/en_us.json';
import { ReactComponent as Sun } from '../icons/pixelarticons/sun.svg';
import { ReactComponent as Moon } from '../icons/pixelarticons/moon.svg';
import { ReactComponent as Menu } from '../icons/pixelarticons/menu.svg';
import IconButton from './IconButton';

export default function Header({ open, dark, toggleScene }) {
  return (
    <header>
      <h1><img src="/assets/landing.webp" alt={text.siteName} /></h1>
      <IconButton className="lighting" icon={dark ? Sun : Moon}
        label={dark ? text.brightMode : text.darkMode} onClick={toggleScene} />
      <IconButton icon={Menu} label={text.menu} aria-haspopup="dialog" onClick={() => open('mods')} />
    </header>
  );
}
