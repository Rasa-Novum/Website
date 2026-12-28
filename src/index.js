import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { mods } from './mods';
import loadImage from './loadImage';

Promise.allSettled(mods.flatMap(({ icon, paper }) => paper ? [icon, paper] : [icon]).map(loadImage));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
