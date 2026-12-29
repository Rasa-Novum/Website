import { useLayoutEffect, useRef } from 'react';
import { mods } from '../mods';
import text from '../lang/en_us.json';
import IconButton from '../components/IconButton';
import BlockBackground, { prepareWall } from '../components/BlockBackground';
import AltarBook, { prepareBook } from '../components/AltarBook';
import loadImage from '../loadImage';
import InfoPage from './InfoPage';
import './Mods.css';

export function prepareDialogs() {
  const images = mods.flatMap(({ icon, paper }) => paper ? [icon, paper] : [icon]);
  Promise.allSettled(images.map(loadImage));
  for (const mod of mods) {
    if (mod.theme === 'blocks') prepareWall(mod.slug);
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) prepareBook();
}

const providers = [
  [text.modrinth, 'https://modrinth.com/mod/'],
  [text.curseforge, 'https://www.curseforge.com/minecraft/mc-mods/'],
];

function ModInfo({ mod }) {
  const links = (
    <div className="downloads">
      {mod.unpublished ? <span>{text.workInProgress}</span> : providers.map(([label, base]) => (
        <a key={base} className="download" href={base + mod.slug} target="_blank" rel="noreferrer">
          {label}
        </a>
      ))}
    </div>
  );

  if (mod.theme === 'altar') return <AltarBook mod={mod}>{links}</AltarBook>;

  return (
    <section className={mod.theme + ' ' + mod.slug}>
      {mod.paper && <img className="paper" src={mod.paper} alt="" />}
      {mod.theme === 'blocks' && <BlockBackground slug={mod.slug} />}
      <div className="mod-title">
        <div className="emblem"><img className="icon" src={mod.icon} alt="" /></div>
        <h2>{mod.name}</h2>
      </div>
      <div className="mod-copy">
        <p>{mod.description}</p>
        {links}
      </div>
    </section>
  );
}

function Menu({ open }) {
  return (
    <section className="panel">
      <h2>{text.siteName}</h2>
      <div className="catalog">
        {mods.map(item => (
          <button key={item.slug} onClick={() => open(item.slug)}>
            <img src={item.icon} alt="" />{item.name}
          </button>
        ))}
      </div>
      <div className="links">
        {Object.entries(text.pages).map(([path, { name }]) =>
          <button key={path} onClick={() => open(path)}>{name}</button>
        )}
      </div>
    </section>
  );
}

export default function Mods({ mod, page, open, close }) {
  const dialog = useRef(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} aria-label={mod?.name || page?.name || text.menu}
      onCancel={close} onClick={event => { if (event.target === dialog.current) close(); }}>
      <IconButton className="close" icon="close" label={text.close} onClick={close} />
      {mod ? <ModInfo mod={mod} /> : page ? (
        <section className="panel">
          <button className="return" onClick={() => open('mods')}>&lt; {text.menu}</button>
          <InfoPage page={page} />
        </section>
      ) : <Menu open={open} />}
    </dialog>
  );
}
