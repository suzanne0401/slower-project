// src/App.jsx
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, Popup, Polyline } from 'react-leaflet';
import api from './api'; 
import 'leaflet/dist/leaflet.css'; 
import './App.css'; 

// === LEAFLET ICON FIX ===
import L from 'leaflet'; 
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});
// ========================================
import pinEko1 from './assets/pin-eko1.svg';
import pinEko2 from './assets/pin-eko2.svg';
import pinEko3 from './assets/pin-eko3.svg';

const ekoOasisIcon = new L.Icon({
  iconUrl: pinEko1,
  iconSize: [52, 52], 
  iconAnchor: [26, 52],
  popupAnchor: [0, -52],
});

const userLocationIcon = new L.Icon({
  iconUrl: pinEko2,
  iconSize: [48, 48], 
  iconAnchor: [24, 48],
  popupAnchor: [0, -48],
});

const thirdIcon = new L.Icon({
  iconUrl: pinEko3,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const pinIcons = [thirdIcon];

import RewardsScreen from './RewardsScreen'; 
import ProfileScreen from './ProfileScreen'; 
import BottomNav from './BottomNav'; 
import PetScreen from './PetScreen'; 
import { 
  FaSearch, FaTimes, FaMapPin, FaLeaf, FaRoute, 
  FaCar, FaWalking, FaBicycle, FaBus, FaSpinner, FaExclamationTriangle,
  FaChevronDown, FaChevronUp,
  FaTree, FaUsers, FaSun, FaTint, FaArrowRight
} from 'react-icons/fa'; 

// Default map position (Wrocław)
const wroclawPosition = [51.107883, 17.038538];

// --- Helper Components ---

function MapController({ center, bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50] }); 
    } else if (center) { // Dodano sprawdzenie, czy center istnieje
      map.setView(center, 15);
    }
  }, [center, bounds, map]); 
  return null;
}

// === NEW Helper Component: Bar Plot ===
const EkoBarPlot = ({ icon, label, value, color }) => {
  // Value (0.0 - 1.0) converted to percent (0% - 100%)
  const percent = (value ? value * 100 : 0).toFixed(0);

  return (
    <div className="eko-bar-plot-container">
      <div className="eko-bar-plot-label">
        <span className="eko-bar-plot-icon">{icon}</span>
        <b>{label}</b>
        <span className="eko-bar-plot-value">{percent}%</span>
      </div>
      <div className="eko-bar-plot-bg">
        <div 
          className="eko-bar-plot-fill"
          style={{ 
            '--value': `${percent}%`, // Pass to CSS
            backgroundColor: color 
          }}
        ></div>
      </div>
    </div>
  );
};

// --- Main App Component ---

function App() {
  // --- App State ---
  const [activeView, setActiveView] = useState('map'); 
  const [userLocation, setUserLocation] = useState(null); 
  const [locationError, setLocationError] = useState(null);
  const [isWatchingLocation, setIsWatchingLocation] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null); 
  const [mapCenter, setMapCenter] = useState(wroclawPosition); 
  const [boundsToFit, setBoundsToFit] = useState([]); 
  const [interestingPoints, setInterestingPoints] = useState([]); 
  const [routeOptions, setRouteOptions] = useState([]); 
  const [selectedRoute, setSelectedRoute] = useState(null); 
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(false);
  const [apiError, setApiError] = useState(null); 
  const [userData, setUserData] = useState(null); 
  const [ekoPoints, setEkoPoints] = useState(0); 
  const [showLoginPopup, setShowLoginPopup] = useState(false); 
  const [popupNameInput, setPopupNameInput] = useState('');    
  const [isRegistering, setIsRegistering] = useState(false);
  const [popupError, setPopupError] = useState(null);
  const [isSheetMinimized, setIsSheetMinimized] = useState(false);

  // --- Geolocation ---
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("Your browser does not support geolocation.");
      return;
    }
    const handleSuccess = (position) => {
      const { latitude, longitude } = position.coords;
      setUserLocation({ latitude, longitude });
      setLocationError(null);
      if (!searchResult && !selectedRoute) {
        setMapCenter([latitude, longitude]);
      }
    };
    const handleError = (error) => {
      switch (error.code) {
        case error.PERMISSION_DENIED:
          setLocationError("Location access denied.");
          break;
        case error.POSITION_UNAVAILABLE:
          setLocationError("Position unavailable.");
          break;
        case error.TIMEOUT:
          setLocationError("Location request timed out.");
          break;
        default:
          setLocationError("An unknown location error occurred.");
      }
    };
    const options = { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 };
    const watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, options);
    setIsWatchingLocation(true);
    return () => {
      navigator.geolocation.clearWatch(watchId);
      setIsWatchingLocation(false);
    };
  }, [searchResult, selectedRoute]); // Dodano zależności

  // --- User Session Effect ---
  useEffect(() => {
    const storedUserId = localStorage.getItem('ekotravel_user_id');
    const storedUserName = localStorage.getItem('ekotravel_user_name');
    const storedUserPoints = localStorage.getItem('ekotravel_user_points');
    if (storedUserId && storedUserName && storedUserPoints) {
      setUserData({ id: storedUserId, name: storedUserName, leaves_balance: parseInt(storedUserPoints) });
      setEkoPoints(parseInt(storedUserPoints));
      setShowLoginPopup(false); 
    } else {
      // === POPRAWKA: Usunięta literówka "Q" ===
      setShowLoginPopup(true);
    }
  }, []); 

  // --- State Clearing ---
  const clearAllData = () => {
    setInterestingPoints([]); 
    setBoundsToFit([]); 
    setRouteOptions([]); 
    setSelectedRoute(null); 
    setSearchResult(null);
    setApiError(null);
    setIsSheetMinimized(false); // Reset widoku karty
  };
  const clearRouteData = () => {
    setRouteOptions([]);
    setSelectedRoute(null);
    setApiError(null);
  };
  const clearOasisData = () => {
    setInterestingPoints([]);
    setApiError(null);
  };

  // --- Business Logic (API Handlers) ---
  const handleUserUpdate = (updatedUser) => {
    if (!updatedUser) return;
    setUserData(updatedUser);
    setEkoPoints(updatedUser.leaves_balance);
    localStorage.setItem('ekotravel_user_id', updatedUser.id);
    localStorage.setItem('ekotravel_user_name', updatedUser.name);
    localStorage.setItem('ekotravel_user_points', updatedUser.leaves_balance.toString());
  };

  const handleSearch = async () => {
    if (!searchQuery) return; 
    console.log(`Searching for: ${searchQuery}`);
    clearAllData(); 
    setIsLoadingSearch(true);
    setIsSheetMinimized(false); // Otwórz kartę przy nowym wyszukiwaniu
    try {
      const destinationData = await api.getGeocodedDestination(searchQuery);
      setMapCenter([destinationData.latitude, destinationData.longitude]); 
      const newResult = {
        name: searchQuery.charAt(0).toUpperCase() + searchQuery.slice(1),
        address: 'Geocoded Result', 
        coords: { latitude: destinationData.latitude, longitude: destinationData.longitude }, 
        ekoData: {
          vegetation_index: destinationData.vegetation_index,
          population_density: destinationData.population_density,
          sun_exposure_index: destinationData.sun_exposure_index,
          moisture_index: destinationData.moisture_index
        }
      };
      setSearchResult(newResult);
    } catch (error) {
      console.error("Connection Error (handleSearch):", error);
      setApiError("Could not find this location. Please try again.");
    } finally {
      setIsLoadingSearch(false);
    }
  };

  const handleFindInterestingPoints = async () => {
    if (!searchResult || !searchResult.coords) return; 
    clearRouteData();
    clearOasisData();
    const { latitude, longitude } = searchResult.coords;
    console.log(`Finding interesting points around ${latitude}, ${longitude}`);
    try {
      const { points: newPoints } = await api.getInterestingPoints(latitude, longitude);
      if (!newPoints || newPoints.length === 0) {
        setApiError("No interesting points found in this area.");
        return;
      }
      console.log("Found interesting points:", newPoints);
      setInterestingPoints(newPoints);
      const allPoints = [
        [searchResult.coords.latitude, searchResult.coords.longitude], 
        ...newPoints.map(p => [p.latitude, p.longitude])
      ];
      setBoundsToFit(allPoints);
    } catch (error) {
      console.error("Error fetching interesting points:", error);
      setApiError("Could not fetch interesting points.");
    }
  };

  const handleFindRoutes = async (originCoords, destinationCoords) => {
    if (!originCoords || !destinationCoords) {
      console.error("handleFindRoutes: Missing origin or destination.");
      setApiError("Cannot plan route: missing coordinates.");
      return;
    }
    console.log("Fetching A-B routes from:", originCoords, "to:", destinationCoords);
    clearRouteData(); 
    setIsLoadingRoutes(true);
    try {
      const allRoutes = await api.getRoutes(originCoords, destinationCoords);
      if (!allRoutes || allRoutes.length === 0) {
        setApiError("Could not calculate any routes to this destination.");
        setIsLoadingRoutes(false);
        return;
      }
      setRouteOptions(allRoutes); 
      const healthyRoute = allRoutes.find(r => r.type === 'walking');
      if (healthyRoute) {
        setSelectedRoute(healthyRoute);
        setBoundsToFit(healthyRoute.coords); 
      } else {
        setSelectedRoute(allRoutes[0]);
        setBoundsToFit(allRoutes[0].coords);
      }
    } catch (error) {
      console.error("Error fetching routes:", error);
      setApiError("Server error while planning the route.");
    } finally {
      setIsLoadingRoutes(false); 
    }
  };

  const handleStartRouteToOasis = (point) => {
    if (!searchResult || !searchResult.coords) {
      // Spróbuj użyć lokalizacji użytkownika jako alternatywy
      const origin = userLocation ? {latitude: userLocation.latitude, longitude: userLocation.longitude} : null;
      if (!origin) {
        console.error("Cannot route to Oasis: No origin defined (neither search center nor user location).");
        setApiError("Please search for a central location or enable GPS first.");
        return;
      }
      // Jeśli mamy lokalizację użytkownika, ale nie searchResult, kontynuuj
      console.log("Routing from User Location to Oasis:");
      const destination = { latitude: point.latitude, longitude: point.longitude };
      clearAllData(); // Wyczyść wszystko
      const newResult = { // Stwórz nowy searchResult dla celu
        name: `Green Oasis (${point.latitude.toFixed(4)})`,
        address: 'Routing from your location',
        coords: destination,
        ekoData: {
          vegetation_index: point.vegetation_index,
          population_density: point.population_density,
          sun_exposure_index: point.sun_exposure_index,
          moisture_index: point.moisture_index
        }
      };
      setSearchResult(newResult);
      handleFindRoutes(origin, destination);

    } else {
      // Oryginalna logika: routuj z centrum wyszukiwania
      console.log("Routing from Search Center to Oasis:");
      const origin = searchResult.coords;
      const destination = { latitude: point.latitude, longitude: point.longitude };
      clearOasisData();
      clearRouteData();
      const newResult = {
        name: `Green Oasis (${point.latitude.toFixed(4)})`,
        address: 'Routing from your search center',
        coords: destination,
        ekoData: {
          vegetation_index: point.vegetation_index,
          population_density: point.population_density,
          sun_exposure_index: point.sun_exposure_index,
          moisture_index: point.moisture_index
        }
      };
      setSearchResult(newResult);
      handleFindRoutes(origin, destination);
    }
  };


  const handleRegister = async () => {
    if (!popupNameInput.trim()) return; 
    setIsRegistering(true);
    setPopupError(null); 
    try {
      const newUser = await api.registerUser(popupNameInput.trim());
      handleUserUpdate(newUser);
      setShowLoginPopup(false);
    } catch (error) {
      console.error("Registration failed:", error);
      if (error.response && (error.response.status === 409 || error.response.status === 422)) {
        setPopupError("This name is already taken. Please try another.");
      } else {
        setPopupError("Server error. Please try again.");
      }
    } finally {
      setIsRegistering(false);
    }
  };

  // --- UI Handlers ---
  const handleCloseBottomSheet = () => {
    clearAllData();
    // Nie resetuj mapCenter do Wrocławia, jeśli mamy lokalizację usera
    if (userLocation) {
      setMapCenter([userLocation.latitude, userLocation.longitude]);
    } else {
      setMapCenter(wroclawPosition); 
    }
    setBoundsToFit([]);
  };
  
  const toggleMinimizeSheet = () => {
    setIsSheetMinimized(s => !s);
  };

  const getRouteIcon = (type) => {
    switch(type) {
      case 'driving': return <FaCar />;
      case 'walking': return <FaWalking />;
      case 'bicycling': return <FaBicycle />;
      case 'transit': return <FaBus />;
      default: return <FaRoute />;
    }
  };
  const getRouteColor = (type) => {
    switch(type) {
      case 'driving': return '#e03131'; // Red
      case 'walking': return '#28a745'; // Green (Our ECO)
      case 'bicycling': return '#1971c2'; // Blue
      case 'transit': return '#f59f00'; // Orange
      default: return '#555'; // Gray
    }
  };

  // --- Main View Rendering ---
  const renderActiveView = () => {
    switch (activeView) {
      case 'map':
        return (
          <>
            <MapContainer 
              className="map-container" 
              center={mapCenter} // Użyj stanu mapCenter
              zoom={13} 
              scrollWheelZoom={true} // Włącz zoom scrollem dla wygody testowania
              zoomControl={false} // Wyłączamy domyślne, bo mamy własne
            >
              <MapController center={mapCenter} bounds={boundsToFit} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              />
              
              {selectedRoute && selectedRoute.coords && (
                <Polyline 
                  positions={selectedRoute.coords}
                  pathOptions={{ 
                    color: getRouteColor(selectedRoute.type), 
                    weight: 6, 
                    opacity: 0.8 
                  }}
                />
              )}
              
              {userLocation && (
                <Marker
                  position={[userLocation.latitude, userLocation.longitude]}
                  icon={userLocationIcon}
                >
                  <Popup>
                    <b>Twoja Lokalizacja</b>
                    {locationError && (
                      <p style={{ color: '#d63031', fontSize: '0.9em', margin: '5px 0 0' }}>
                        {locationError}
                      </p>
                    )}
                  </Popup>
                </Marker>
              )}

              {searchResult && searchResult.coords && (
                <Marker
                  position={[searchResult.coords.latitude, searchResult.coords.longitude]}
                  icon={ekoOasisIcon}
                >
                  <Popup><b>{searchResult.name}</b></Popup>
                </Marker>
              )}
              
              {interestingPoints.map((point, index) => (
                <Marker
                  key={index}
                  position={[point.latitude, point.longitude]}
                  icon={pinIcons[index % pinIcons.length]}
                >
                  <Popup>
                    <div className="oasis-popup">
                      <h4><FaMapPin /> Zielona Oaza {index + 1}</h4>
                      
                      <EkoBarPlot 
                        icon={<FaTree />}
                        label="Zazielenienie"
                        value={point.vegetation_index}
                        color="#28a745"
                      />
                      <EkoBarPlot 
                        icon={<FaSun />}
                        label="Nasłonecznienie"
                        value={point.sun_exposure_index}
                        color="#f59f00"
                      />
                      <EkoBarPlot 
                        icon={<FaTint />}
                        label="Wilgotność"
                        value={point.moisture_index}
                        color="#1971c2"
                      />
                      
                      <p className="eko-text-data">
                        <FaUsers /> 
                        <b>Populacja:</b> 
                        <span>{point.population_density ?? 'N/A'}</span>
                      </p>
                      
                      <button 
                        className="popup-route-button" 
                        onClick={() => handleStartRouteToOasis(point)}
                      >
                        <FaRoute /> Prowadź tutaj
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            <div className="search-bar-container">
              {isLoadingSearch ? ( <FaSpinner className="search-icon loading" /> ) : ( <FaSearch className="search-icon" /> )}
              <input
                type="text"
                placeholder="Wyszukaj cel (np. Wrocław)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                disabled={isLoadingSearch} 
              />
            </div>
            
            <div className={`bottom-sheet ${(searchResult || apiError) ? 'show' : ''} ${isSheetMinimized ? 'minimized' : ''}`}>
              <div className="sheet-header">
                <button className="minimize-toggle" onClick={toggleMinimizeSheet} aria-label="minimize">
                  {isSheetMinimized ? <FaChevronUp /> : <FaChevronDown />}
                </button>
                <div className="sheet-title">{searchResult ? searchResult.name : (apiError ? 'Informacja' : 'Szczegóły')}</div>
                <button className="close-bottom-sheet" onClick={handleCloseBottomSheet} aria-label="close">
                  <FaTimes />
                </button>
              </div>

              {/* ----- Widok zawartości (ukrywany przy minimalizacji) ----- */}
              <div className="card-content">
                {apiError && (
                  <div className="error-message">
                    <FaExclamationTriangle />
                    <p>{apiError}</p>
                  </div>
                )}

                {/* ----- Mode 1: Show SEARCH RESULT (no routes) ----- */}
                {searchResult && routeOptions.length === 0 && !apiError && (
                  <>
                    <p className="card-address">{searchResult.address}</p>

                    <div className="action-row">
                      <button 
                        className="plan-route-button" 
                        onClick={() => {
                          const origin = userLocation ? {latitude: userLocation.latitude, longitude: userLocation.longitude} : (searchResult.coords ? searchResult.coords : wroclawPosition); // Lepszy fallback
                          handleFindRoutes(origin, searchResult.coords);
                        }} 
                        disabled={isLoadingRoutes || !userLocation} // Wyłącz, jeśli nie ma lokalizacji
                        title={!userLocation ? "Włącz lokalizację, aby planować trasy" : "Planuj trasę"}
                      >
                        {isLoadingRoutes ? (
                          <><FaSpinner className="loading" /> Planowanie...</>
                        ) : (
                          <><FaRoute /> Planuj trasę (z mojej lok.)</>
                        )}
                      </button>

                      <button className="discover-points-button" onClick={handleFindInterestingPoints}>
                        <FaMapPin /> Pokaż "Zielone Oazy"
                      </button>
                    </div>

                    <div className="eko-data-container">
                      <h4 className="eko-data-title">Dane EKO (z Copernicus)</h4>
                      {searchResult.ekoData ? (
                        <>
                          <EkoBarPlot 
                            icon={<FaTree />}
                            label="Indeks Wegetacji"
                            value={searchResult.ekoData.vegetation_index}
                            color="#28a745"
                          />
                          <EkoBarPlot 
                            icon={<FaSun />}
                            label="Ekspozycja Słoneczna"
                            value={searchResult.ekoData.sun_exposure_index}
                            color="#f59f00"
                          />
                          <EkoBarPlot 
                            icon={<FaTint />}
                            label="Indeks Wilgotności"
                            value={searchResult.ekoData.moisture_index}
                            color="#1971c2"
                          />
                          
                          <p className="eko-text-data">
                            <FaUsers /> 
                            <b>Gęstość Populacji:</b> 
                            <span>{searchResult.ekoData.population_density ?? 'N/A'}</span>
                          </p>
                        </>
                      ) : (
                        <p>Brak szczegółowych danych EKO.</p>
                      )}
                    </div>
                  </>
                )}

                {/* ----- Mode 2: Show ROUTE SELECTION (if routes exist) ----- */}
                {searchResult && routeOptions.length > 0 && !apiError && (
                  <>
                    <h4 className="routes-title">Wybierz trasę do: {searchResult.name}</h4>
                    <div className="route-options-list">
                      {routeOptions.map((route, index) => {
                        const id = `${route.type}-${index}`;
                        const isActive = selectedRoute === route;
                        const isHealthy = route.type === 'walking'; // Uproszczenie: każda piesza jest zdrowa

                        return (
                          <button
                            key={id}
                            className={`route-option-button ${isActive ? 'active' : ''}`}
                            onClick={() => {
                              setSelectedRoute(route); 
                              setBoundsToFit(route.coords); 
                            }}
                          >
                            <div className="route-type" style={{ color: isActive ? '#fff' : getRouteColor(route.type) }}>
                              {getRouteIcon(route.type)}
                              <span>
                                {route.type.charAt(0).toUpperCase() + route.type.slice(1)}
                                {isHealthy && " (Najzdrowsza)"}
                              </span>
                            </div>
                            <div className="route-emissions">
                              Emisja: <strong>{route.emissions_kg.toFixed(1)} kg CO₂</strong>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </>
                )}
              </div> {/* Koniec .card-content */}
            </div>
          </>
        );
      
      // --- Other Views ---
      case 'rewards':
        return <RewardsScreen userPoints={ekoPoints} />;
      case 'profile':
        return <ProfileScreen 
                 userPoints={ekoPoints} 
                 userName={userData ? userData.name : "Gość"}
                 userId={userData ? userData.id : null}
                 onUserUpdate={handleUserUpdate} 
               />;
      case 'discover':
        // Użyjmy tego jako placeholder dla sekcji Odkrywaj
        return <div className="placeholder-view"><h2>🌳 Odkrywaj</h2><p>Tutaj będzie dedykowana sekcja "Odkrywaj", niezależna od mapy A-B.</p></div>;
      case 'pet':
        return <PetScreen userId={userData ? userData.id : null} />;
      default:
        return <div className="placeholder-view"><h2>Błąd</h2></div>;
    }
  };

  // --- Main Component Render ---
  return (
    <div className="app-container">
      
      {showLoginPopup && (
        <div className="login-popup-overlay">
          <div className="login-popup-content">
            <h2><FaLeaf /> Witaj w EKOtravel!</h2>
            <p>Jak mamy Cię nazywać? 🐶</p>
            <input
              type="text"
              placeholder="Wpisz swoje imię..."
              value={popupNameInput}
              onChange={(e) => {
                setPopupNameInput(e.target.value);
                setPopupError(null); 
              }}
              disabled={isRegistering}
              onKeyDown={(e) => e.key === 'Enter' && handleRegister()}
            />
            {popupError && (
              <p className="popup-error">{popupError}</p>
            )}
            <button onClick={handleRegister} disabled={isRegistering || !popupNameInput.trim()}>
              {isRegistering ? (
                <FaSpinner className="loading" />
              ) : (
                <>
                  Zacznijmy przygodę! <FaArrowRight />
                </>
              )}
            </button>
          </div>
        </div>
      )}
      
      <div className="view-container">
        {renderActiveView()}
      </div>
      <BottomNav 
        activeTab={activeView} 
        onTabClick={setActiveView} 
      />
    </div>
  );
}

export default App;