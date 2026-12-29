import Icon from './Icon';

export default function IconButton({ icon, label, className = '', ...props }) {
  return (
    <button className={'control ' + className} title={label} aria-label={label} {...props}>
      <Icon name={icon} />
    </button>
  );
}
