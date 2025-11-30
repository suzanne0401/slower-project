import React from 'react'; // Zmienione z 'StrictMode' na 'React' dla pełnego importu
import ReactDOM from 'react-dom/client'; // Zmienione z 'createRoot' na 'ReactDOM'
import App from './App.jsx';
import './index.css';

// 
// ⬇️ TO JEST KLUCZOWA LINIA, KTÓREJ CI BRAKUJE ⬇️
// Musimy zaimportować CSS-a Leaflet, inaczej mapa nie będzie działać poprawnie.
//
import 'leaflet/dist/leaflet.css';

// Twój kod był tu trochę starszy, teraz React 18 robi to tak:
const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);