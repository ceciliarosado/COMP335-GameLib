//Cecilia
//index.js is the entry point that starts react

import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';

// find the root element in index.html
const rootElement = document.getElementById('root');

// create a React root
const root = createRoot(rootElement);

// display the app component inside the html element with the id 'root'
root.render(<App />);
