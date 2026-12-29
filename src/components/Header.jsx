import text from '../lang/en_us.json';
import IconButton from './IconButton';

export default function Header({ open, dark, toggleScene, muted, toggleMute }) {
  return (
    <header className={dark ? 'night' : 'day'}>
      <IconButton icon={muted ? 'muted' : 'volume'}
        label={muted ? text.unmute : text.mute} onClick={toggleMute} />
      <IconButton icon={dark ? 'sun' : 'moon'}
        label={dark ? text.brightMode : text.darkMode} onClick={toggleScene} />
      <IconButton icon="menu" label={text.menu} aria-haspopup="dialog" onClick={() => open('mods')} />
    </header>
  );
}
