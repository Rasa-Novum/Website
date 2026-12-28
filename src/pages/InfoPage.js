import React from 'react';
import { ReactComponent as Discord } from '../icons/pixelarticons/discord-solid.svg';
import { ReactComponent as GitHub } from '../icons/pixelarticons/github-solid.svg';
import { ReactComponent as X } from '../icons/pixelarticons/x-solid.svg';
import { ReactComponent as Hand } from '../icons/pixelarticons/hand.svg';

const icons = { hand: Hand, discord: Discord, github: GitHub, x: X };

export default function InfoPage({ page }) {
  const HeadingIcon = icons[page.icon];
  return (
    <div className="container">
      <h1>{page.title}{HeadingIcon && <HeadingIcon aria-hidden="true" />}</h1>
      {page.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {page.principles?.map(({ heading, body }) => (
        <React.Fragment key={heading}>
          <strong className="tag">{heading}</strong>
          <p>{body}</p>
        </React.Fragment>
      ))}
      {page.links && (
        <ul>
          {page.links.map(({ avatar, icon, name, role, link }) => {
            const Icon = icons[icon];
            return (
              <li key={link}>
                <a className="item-list" href={link} target="_blank" rel="noreferrer">
                  {Icon ? <Icon className="item-avatar" aria-hidden="true" />
                    : <img className="item-avatar" src={avatar} alt="" />}
                  <span><strong>{name}</strong> - {role}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
