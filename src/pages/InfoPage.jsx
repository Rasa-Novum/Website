import { Fragment } from 'react';
import Icon from '../components/Icon';

export default function InfoPage({ page }) {
  return (
    <div className="container">
      <h1>{page.title}{page.icon && <Icon name={page.icon} />}</h1>
      {page.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {page.principles?.map(({ heading, body }) => (
        <Fragment key={heading}>
          <strong className="tag">{heading}</strong>
          <p>{body}</p>
        </Fragment>
      ))}
      {page.links && (
        <ul>
          {page.links.map(({ avatar, icon, name, role, link }) => (
            <li key={link}>
              <a className="item-list" href={link} target="_blank" rel="noreferrer">
                {icon ? <Icon name={icon} className="item-avatar" />
                  : <img className="item-avatar" src={avatar} alt="" />}
                <span><strong>{name}</strong> - {role}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
