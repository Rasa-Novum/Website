import text from '../lang/en_us.json';
import IconButton from './IconButton';

export default function Header({ open, dark, toggleScene }) {
  return (
    <header>
      <IconButton className="lighting" icon={dark ? 'sun' : 'moon'}
        label={dark ? text.brightMode : text.darkMode} onClick={toggleScene} />
      <IconButton icon="menu" label={text.menu} aria-haspopup="dialog" onClick={() => open('mods')} />
    </header>
  );
}
