import Icon from './Icon';

export default function IconButton({ icon, label, ...props }) {
  return (
    <button className="control" title={label} aria-label={label} {...props}>
      <Icon name={icon} />
    </button>
  );
}
