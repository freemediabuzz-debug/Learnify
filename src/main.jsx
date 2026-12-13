import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const legacy = window.location.hash.match(/^#\/(about|services|portfolio|pricing|team|contact)\/?$/);
if (legacy) window.location.replace('/' + legacy[1] + '/' + window.location.search);
createRoot(document.getElementById('root')).render(
  <App />
);
