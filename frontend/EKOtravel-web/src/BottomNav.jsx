// src/BottomNav.jsx
import React from 'react';
import './BottomNav.css'; // Importujemy dedykowane style
import { FaTh, FaGift, FaMapMarkedAlt, FaPaw, FaUser } from 'react-icons/fa';

// Nasze 5 sekcji
const navItems = [
  { id: 'discover', icon: <FaTh /> },      // 1. Odkrywaj (nasze 🌳)
  { id: 'rewards', icon: <FaGift /> },     // 2. Nagrody (nasze 🎁)
  { id: 'map', icon: <FaMapMarkedAlt /> }, // 3. Mapa (nasze 🗺️/🍃)
  { id: 'pet', icon: <FaPaw /> },          // 4. Zwierzątko (nasze 🐶)
  { id: 'profile', icon: <FaUser /> }      // 5. Profil (nasze 👤)
];

// Odbieramy propsy:
// - activeTab: który string ('map', 'profile' etc.) jest aktywny
// - onTabClick: funkcja (nasz setActiveView), którą wywołamy z 'id'
const BottomNav = ({ activeTab, onTabClick }) => {
  return (
    <nav className="bottom-nav-bar">
      {navItems.map((item) => (
        <div 
          key={item.id}
          // POPRAWKA: Prawidłowa składnia className i dodany onClick
          className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
          onClick={() => onTabClick(item.id)}
        >
          {item.icon}
        </div>
      ))}
    </nav>
  );
};

export default BottomNav;