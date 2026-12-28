import React from 'react';

export default function IconButton({ icon: Icon, label, className = '', ...props }) {
  return (
    <button className={'control ' + className} title={label} aria-label={label} {...props}>
      <Icon aria-hidden="true" />
    </button>
  );
}
