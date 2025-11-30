// src/RewardsScreen.jsx
import React from 'react';
import './Rewards.css'; // We will use this new CSS
import { FaLeaf, FaGift } from 'react-icons/fa'; // Import professional icons

// NEW Mock Data (English, "Pepper"-style marketplace)
const MOCK_REWARDS = [
  { 
    id: 1, 
    partner: 'Local Eco-Shop', 
    title: '50% Off Eco-Products', 
    cost: 250, 
    icon: <FaGift /> // Using a placeholder icon
  },
  { 
    id: 2, 
    partner: 'City Transit', 
    title: 'Free Public Transport Day Pass', 
    cost: 250, 
    icon: <FaGift /> 
  },
  { 
    id: 3, 
    partner: 'The Slow Cafe', 
    title: '€5 Coffee Voucher', 
    cost: 230, 
    icon: <FaGift /> 
  },
  { 
    id: 4, 
    partner: 'Slower Pet Boutique', 
    title: 'Pet Astronaut Outfit', 
    cost: 1150, 
    icon: <FaGift /> 
  },
  { 
    id: 5, 
    partner: 'Green Gardens', 
    title: 'Pack of Organic Seeds', 
    cost: 150, 
    icon: <FaGift /> 
  },
  { 
    id: 6, 
    partner: 'Slower Merch', 
    title: 'Reusable Water Bottle', 
    cost: 500, 
    icon: <FaGift /> 
  },
];


function RewardsScreen({ userPoints }) {
  return (
    <div className="rewards-container">
      
      {/* 1. Sticky "Liquid Glass" Points Header */}
      <div className="rewards-header">
        <span>{userPoints}</span>
        <span className="leaf-icon">
          <FaLeaf />
        </span>
      </div>

      {/* 2. Marketplace Grid */}
      <div className="rewards-grid-container">
        <h2>Partner Marketplace</h2>
        <div className="rewards-grid">
          {MOCK_REWARDS.map(reward => (
            <div className="reward-card" key={reward.id}>
              {/* Image placeholder (styled in CSS) */}
              <div className="reward-card-image">
                {reward.icon}
              </div>
              
              {/* Card Details */}
              <div className="reward-card-details">
                <span className="reward-card-partner">{reward.partner}</span>
                <h3 className="reward-card-title">{reward.title}</h3>
                
                {/* Card Footer with cost and button */}
                <div className="reward-card-footer">
                  <div className="reward-card-cost">
                    <span>{reward.cost}</span>
                    <span className="leaf-icon-small">
                      <FaLeaf />
                    </span>
                  </div>
                  <button className="reward-card-button">
                    Redeem
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default RewardsScreen;