
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { loadConfigurations } from './services/configLoader';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

// Load dynamic JSON configurations before rendering the app
loadConfigurations().then(() => {
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}).catch(err => {
  console.error("Failed to load application configurations:", err);
  // Render minimal error UI or proceed (App might break without config)
  root.render(
    <div style={{ padding: 20, color: '#f87171', background: '#1a1a1a', height: '100vh', fontFamily: 'sans-serif' }}>
      <h1>Configuration Error</h1>
      <p>Failed to load necessary configuration files. Please check the console.</p>
    </div>
  );
});
