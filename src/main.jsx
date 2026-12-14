import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const legacy = window.location.hash.match(/^#\/(about|services|portfolio|pricing|team|contact)\/?$/);
if (legacy) window.location.replace('/' + legacy[1] + '/' + window.location.search);
const root = document.getElementById('root');
if (location.pathname === '/' && root.querySelector('#home')) {
  // Keep the pre-rendered headline and links in place while React attaches handlers.
  // The build date may differ from the visitor's local date.
  const date = root.querySelector('#quote-request input[type="date"]');
  if (date) {
    const today = new Date();
    date.min = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');
  }
  hydrateRoot(root, <App />);
} else {
  createRoot(root).render(<App />);
}
