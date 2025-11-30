![](figures/banner.png)

**slower.** is an innovative mobile application that combines space-based data from Copernicus and Galileo missions to promote sustainable travel, healthier lifestyle choices, and environmental awareness.

> 🚀 Developed during the **10th Cassini Hackathon** 

## Overview

Our application encourages users to slow down, make eco-friendly travel choices, and spend time in green, healthy spaces. By leveraging real-time satellite data, we provide personalized route recommendations that prioritize environmental impact and air quality alongside traditional metrics like travel time.

## Core Features

### 🌳 Explore
Discover and visit "Green Oases" in your area - parks, forests, and nature reserves.

![Explore Feature](figures/oasis.png)

**Key Features:**
- Interactive map of green spaces with health ratings
- Activity filtering (walking, cycling, picnicking)
- "Explorer Challenges" gamification system
- Location "Health Score" based on vegetation density and air quality

**Space Data Integration:**
- **Copernicus Sentinel-2/3 (NDVI):** Evaluates vegetation quality and density for health scoring
- **Copernicus CAMS / Sentinel-5P (AQI):** Suggests locations with optimal air quality
- **Galileo:** Precise navigation to destinations

### 🎁 Rewards
Earn Eco-Points for sustainable actions and redeem them for real-world benefits.

![Rewards System](figures/partners.png)

**Earn Points For:**
- Taking eco-friendly routes
- Visiting Green Oases
- Reporting environmental anomalies
- Completing challenges

**Redeem Points For:**
- Discounts from partner businesses
- Virtual pet customizations
- Charitable donations

**Space Data Integration:**
- **Galileo:** Validates point earning through precise movement pattern analysis (speed, location) to verify walking/cycling vs. driving

### 🗺️ Map (A-B Travel Mode)
Plan your journeys with sustainability and health in mind.

![Map and Routing](figures/routing.png)

**Route Options:**
- **Fastest:** Traditional route with carbon footprint warning
- **Most ECO:** Route optimized for lowest emissions with CO2 savings counter
- **Healthiest:** *Revolutionary feature* - walking/cycling route that avoids areas with high pollution levels

**Additional Features:**
- Turn-by-turn navigation
- Report environmental anomalies (illegal dumping, etc.)

**Space Data Integration:**
- **Copernicus Sentinel-5P (NO2, O3, PM):** Near real-time pollution data powers the "Healthiest Route" algorithm
- **Galileo:** Precise geotagging of anomaly reports

### 🐶 Virtual Pet
Your personal eco-companion that reflects your environmental impact.

![Virtual Pet](figures/chatbot.png)

**Features:**
- Tamagotchi-style virtual pet ("Eco-Pup")
- Mood changes based on your choices and environment
- Interactive chatbot
- Customization through Eco-Points

**Mood System:**
- **Happy:** When choosing eco-routes and visiting parks
- **Sad/Sick:** When selecting high-emission routes or staying in poor air quality zones

**Space Data Integration:**
- **CAMS/Sentinel-5P:** Pet's mood directly responds to air quality data
- **Galileo:** Location verification triggers mood changes based on environmental conditions

### 👤 Profile
Track your achievements and compete with friends.

![User Profile](figures/user-profile.png)

**Features:**
- Personal dashboard with points and avatar
- Key statistics (Total CO2 Saved, distance traveled)
- Achievement badges
- Friends list and leaderboard
- Shared routes with community
- Settings and preferences

**Space Data Integration:**
- **Galileo:** All statistics (especially CO2 savings and distances) verified through precise positioning data for leaderboard credibility

## Technology Stack

**Space Data Sources:**
- Copernicus Sentinel-2/3 (vegetation monitoring via NDVI)
- Copernicus Sentinel-5P (air quality - NO2, O3, PM)
- Copernicus CAMS (atmospheric monitoring)
- Galileo (precise positioning and navigation)

## Mission

We believe that slowing down and making conscious travel choices benefits both personal health and planetary health. By making satellite data accessible and actionable through gamification and immediate feedback, we empower users to become environmental champions in their daily lives.

---

**slower.** - *Slow down. Live better. Save the planet.* 🌍
