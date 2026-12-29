import { useLayoutEffect, useRef, ViewTransition } from 'react';
import { mods } from '../mods';
import text from '../lang/en_us.json';
import downloads from '../downloads.json';
import Icon from '../components/Icon';
import Panorama from '../components/Panorama';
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
  ['modrinth', 'https://modrinth.com/mod/'],
  ['curseforge', 'https://www.curseforge.com/minecraft/mc-mods/'],
];

const format = new Intl.NumberFormat('en-US').format;

function DownloadCount({ counts }) {
  if (!counts) return null;
  const { modrinth, curseforge } = counts;
  return (
    <small className="tally" title={`Modrinth · ${format(modrinth)}\nCurseForge · ${format(curseforge)}`}>
      <Icon name="download" />
      {format(modrinth + curseforge)} {text.downloads}
    </small>
  );
}

function ModInfo({ mod }) {
  const links = (
    <div className="downloads">
      {mod.unpublished ? <span>{text.workInProgress}</span> : providers.map(([provider, base]) => (
        <a key={provider} className={`download ${provider}`} href={base + mod.slug} target="_blank" rel="noreferrer">
          {text[provider]}
        </a>
      ))}
    </div>
  );

  const content = mod.theme === 'altar' ? <AltarBook mod={mod}>{links}</AltarBook> : (
    <section className={mod.theme + ' ' + mod.slug}>
      {mod.paper && <img className="paper" src={mod.paper} alt="" />}
      {mod.theme === 'blocks' && <BlockBackground slug={mod.slug} />}
      <div className="mod-title">
        <div className="emblem"><img className="icon" src={mod.icon} alt="" /></div>
        <h2>{mod.name}</h2>
        {!mod.unpublished && <DownloadCount counts={downloads[mod.slug]} />}
      </div>
      <div className="mod-copy">
        <p>{mod.description}</p>
        {links}
      </div>
    </section>
  );

  if (mod.theme !== 'altar' && mod.theme !== 'journal') return content;
  return (
    <div className="book-reader">
      <Panorama layer="spread">{content}</Panorama>
    </div>
  );
}

function Menu({ open }) {
  return (
    <>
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
    </>
  );
}

export default function Mods({ current, mod, page, open, close }) {
  const dialog = useRef(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useLayoutEffect(() => {
    if (!dialog.current.contains(document.activeElement)) dialog.current.focus();
  }, [current]);

  return (
    <dialog ref={dialog} aria-label={mod?.name || page?.name || text.menu}
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === dialog.current) close(); }}>
      <ViewTransition name={mod ? 'mod-card' : 'dialog-panel'}>
        {mod ? <ModInfo key={current} mod={mod} /> : (
          <section key={current} className="panel">
            <div className="panel-body">
              {page ? (
                <>
                  <button className="return" onClick={() => open('mods')}>&lt; {text.menu}</button>
                  <InfoPage page={page} />
                </>
              ) : <Menu open={open} />}
            </div>
          </section>
        )}
      </ViewTransition>
    </dialog>
  );
}
