import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import '../assets/style.css';
import '../assets/data.js';
import '../assets/workshop.js';
import './lesson-identity.js';

function App() {
  useEffect(() => {
    import('../assets/app.js');
  }, []);

  return <div id="app" />;
}

createRoot(document.getElementById('root')).render(<App />);
