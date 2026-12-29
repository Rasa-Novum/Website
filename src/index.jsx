import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const preload = document.getElementById('landscape');
const { day, night } = preload.dataset;
const initial = preload.getAttribute('href');
const scene = { initial, alternate: initial === night ? day : night, dark: initial === night };

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App scene={scene} />
  </StrictMode>
);
