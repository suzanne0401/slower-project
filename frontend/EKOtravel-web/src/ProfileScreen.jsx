// src/ProfileScreen.jsx
import React, { useState, useEffect } from 'react';
import api from './api'; 
import './Profile.css'; 
import { 
  FaSpinner, FaExclamationTriangle, FaBolt, FaRecycle, FaLightbulb,
  FaUsers, FaUserPlus, FaLeaf,
} from 'react-icons/fa';
import PetHeadHappy from './assets/PetHeadHappy';

/**
 * Helper component to display a level bar (Read-Only)
 */
// LevelBar now supports a configurable `max` prop (default 100).
// It computes the fill percentage as (value / max) * 100 and clamps to [0,100].
const LevelBar = ({ label, value = 0, icon, color, max = 100 }) => {
  const safeMax = max <= 0 ? 100 : max;
  const pct = Math.max(0, Math.min(100, (value / safeMax) * 100));
  // Format displayed value to avoid long floats
  const displayValue = Number.isInteger(value) ? value : Number(value.toFixed(1));

  return (
    <div className="level-bar-item">
      <div className="level-bar-header">
        <span className="level-bar-icon" style={{ color }}>{icon}</span>
        <span className="level-bar-label">{label}</span>
      </div>
      <div className="level-bar-bg">
        <div 
          className="level-bar-fill" 
          style={{ width: `${pct}%`, backgroundColor: color }}
        ></div>
      </div>
      <span className="level-bar-value">{displayValue} / {safeMax}</span>
    </div>
  );
};

/**
 * Main Profile Screen Component (Read-Only Mode)
 */
function ProfileScreen({ userPoints, userName, userId }) {
  
  // === LOCAL STATE ===
  
  // State for displaying "Triangle of Needs"
  const [levels, setLevels] = useState(null); 
  const [isLoadingLevels, setIsLoadingLevels] = useState(false);
  const [levelsError, setLevelsError] = useState(null);

  // State for "Find Friends" list
  const [allUsers, setAllUsers] = useState([]); 
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState(null);

  // Mockup data
  const userStats = {
    totalCo2Saved: 12.5,
    discoveries: 8,
  };
  const mockBadges = [
    { id: 1, name: 'Park Explorer', icon: '🌳' },
    { id: 2, name: 'Eko-Commute', icon: '🚲' },
    { id: 3, name: 'Clean Air', icon: '🌬️' },
  ];

  // === DATA FETCHING EFFECTS ===

  // Effect for fetching user levels
  useEffect(() => {
    const fetchLevels = async () => {
      if (!userId) return;
      
      setIsLoadingLevels(true); 
      setLevelsError(null); 
      
      try {
        const data = await api.getUserLevels(userId);
        setLevels(data);
      } catch (err) {
        console.error("Error fetching levels:", err);
        setLevelsError("Failed to fetch 'Triangle of Needs' data.");
      } finally {
        setIsLoadingLevels(false); 
      }
    };

    fetchLevels();
  }, [userId]); 

  // Effect for fetching "Find Friends" list
  useEffect(() => {
    const fetchAllUsers = async () => {
      if (!userId) return; 

      setIsLoadingUsers(true);
      setUsersError(null);

      try {
        const usersData = await api.getAllUsers(0, 50); // Get first 50
        const otherUsers = usersData.filter(user => user.id !== userId);
        setAllUsers(otherUsers);
      } catch (err) {
        console.error("Error fetching user list:", err);
        setUsersError("Failed to load user list.");
      } finally {
        setIsLoadingUsers(false);
      }
    };

    fetchAllUsers();
  }, [userId]); 

  /**
   * Renders the "Triangle of Needs" section (Display Only)
   */
  const renderLevelsContent = () => {
    if (isLoadingLevels) {
      return (
        <div className="levels-status">
          <FaSpinner className="loading" />
          <p>Fetching data...</p>
        </div>
      );
    }
    
    if (levelsError) {
      return (
        <div className="levels-status error">
          <FaExclamationTriangle />
          <p>{levelsError}</p>
        </div>
      );
    }
    
    if (levels) {
      return (
        <div className="levels-grid">
          <LevelBar 
            label="Energy"
            value={levels.energy_level}
            icon={<FaBolt />}
            color="#f59f00" // Orange
            max={100}
          />
          <LevelBar 
            label="Reset"
            value={levels.reset_level}
            icon={<FaRecycle />}
            color="#28a745" // Green
            max={100}
          />
          <LevelBar 
            label="Inspiration"
            value={levels.inspiration_level}
            icon={<FaLightbulb />}
            color="#1971c2" // Blue
            max={100}
          />
        </div>
      );
    }
    
    return <p>No level data available.</p>;
  };

  /**
   * Renders the "Find Friends" list
   */
  const renderUsersList = () => {
    if (isLoadingUsers) {
      return (
        <div className="levels-status">
          <FaSpinner className="loading" />
          <p>Loading list...</p>
        </div>
      );
    }

    if (usersError) {
      return (
        <div className="levels-status error">
          <FaExclamationTriangle />
          <p>{usersError}</p>
        </div>
      );
    }

    if (allUsers.length === 0) {
      return <p>No one is here yet. You're the first!</p>;
    }

    return (
      <div className="users-list-container">
        {allUsers.map(user => (
          <div className="user-list-item" key={user.id}>
            <span className="user-list-avatar">
              <PetHeadHappy />
            </span>
            <div className="user-list-info">
              <span className="user-list-name">{user.name}</span>
              <span className="user-list-points">
                {user.leaves_balance} <FaLeaf className="leaf-icon" />
              </span>
            </div>
            <button className="user-list-add-button" aria-label={`Add ${user.name} as a friend`}>
              <FaUserPlus />
            </button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="profile-container">
      
      {/* 1. Header */}
      <div className="profile-header">
        <div className="avatar-placeholder">
          <PetHeadHappy />
        </div>
        <h2>{userName}</h2>
        <div className="profile-points-display">
          <span>{userPoints}</span>
          <span className="leaf-icon"><FaLeaf /></span>
        </div>
      </div>

      {/* 2. Triangle of Needs */}
      <div className="profile-section">
        <h3>Your Triangle of Needs 🐶</h3>
        <p className="section-subtitle">Diagnosed by your Eko-Pet!</p>
        {renderLevelsContent()}
      </div>

      {/* 3. Find Friends */}
      <div className="profile-section">
        <h3><FaUsers /> Find Eko-Friends</h3>
        {renderUsersList()}
      </div>

      {/* 4. Key Statistics */}
      <div className="profile-section">
        <h3>Key Statistics</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-value">{userStats.totalCo2Saved} kg</span>
            <span className="stat-label">CO₂ Saved</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{userStats.discoveries}</span>
            <span className="stat-label">Oases Visited</span>
          </div>
        </div>
        <p className="stats-info">
          CO₂ and distance stats are validated by <b>Galileo</b> data.
        </p>
      </div>

      {/* 5. Achievements (Badges) */}
      <div className="profile-section">
        <h3>Your Achievements</h3>
        <div className="badges-grid">
          {mockBadges.map(badge => (
            <div className="badge-item" key={badge.id}>
              <span className="badge-icon">{badge.icon}</span>
              <span className="badge-name">{badge.name}</span>
            </div>
          ))}
          <div className="badge-item more">
            <span className="badge-icon">+</span>
            <span className="badge-name">See more...</span>
          </div>
        </div>
      </div>
      
      {/* 6. Settings / Logout */}
      <div className="profile-section settings-links">
        <button className="profile-button">Leaderboard</button>
        <button className="profile-button">Account Settings</button>
        <button className="profile-button logout">Log Out</button>
      </div>
    </div>
  );
}

export default ProfileScreen;