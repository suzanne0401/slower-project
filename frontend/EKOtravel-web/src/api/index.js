// src/api/index.js

import axios from 'axios';

// --- Centralna konfiguracja klienta API ---
const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000', // Domyślny adres URL naszego backendu FastAPI
  timeout: 8000, // Zwiększony timeout na wolniejsze odpowiedzi API
});

// Note: origin is now provided dynamically to getRoutes (no hardcoded origin here)

// === FUNKCJA POMOCNICZA DO KONWERSJI TRAS ===
/**
 * Konwertuje tablicę obiektów {latitude, longitude}
 * na format tablicy tablic [lat, lng] wymagany przez Leaflet.
 * Ta funkcja jest kluczowa dla działania mapy.
 */
const convertRouteToLeaflet = (routeObjects) => {
  if (!routeObjects || routeObjects.length === 0) {
    return [];
  }
  
  // Dodana walidacja danych wejściowych
  return routeObjects.map(point => {
    // Sprawdzamy czy punkt ma wymagane współrzędne
    if (!point || typeof point.latitude !== 'number' || typeof point.longitude !== 'number') {
      console.warn('[API] Nieprawidłowy format punktu trasy:', point);
      return null;
    }
    return [point.latitude, point.longitude];
  }).filter(point => point !== null); // Usuń ewentualne nieprawidłowe punkty
};

// --- Definicja Obiektu API ---
// Ten obiekt jest eksportowany i używany w całej aplikacji (np. w App.jsx)
const api = {

  /**
   * Zamienia nazwę miejsca (np. "Białystok") na współrzędne.
   * Endpoint: /travel/destination
   */
  getGeocodedDestination: async (destinationQuery) => {
    console.log(`[API] Wywołuję /travel/destination dla: ${destinationQuery}`);
    try {
      const response = await apiClient.post('/travel/destination', {
        destination: destinationQuery
      });
      return response.data; // Oczekiwany format: { latitude, longitude }
    } catch (error) {
      console.error("Błąd API (getGeocodedDestination):", error);
      throw error; // Przekaż błąd do App.jsx, aby UI mogło zareagować
    }
  },

  /**
   * Pobiera listę "Zielonych Oaz" (ciekawych punktów) wokół danych współrzędnych.
   * Endpoint: /travel/travel_plan
   */
  getInterestingPoints: async (latitude, longitude, radius_km = 10) => {
    console.log(`[API] Wywołuję /travel/travel_plan dla: ${latitude}, ${longitude}`);
    try {
      const response = await apiClient.get('/travel/travel_plan/', {
        params: { latitude, longitude, n: 5, radius_km }
      });
      return response.data; // Oczekiwany format: { points: [...] }
    } catch (error) {
      console.error("Błąd API (getInterestingPoints):", error);
      throw error;
    }
  },

  registerUser: async (userName) => {
      console.log(`[API] Rejestruję użytkownika: ${userName}`);
      try {
        const response = await apiClient.post('/users/', {
          name: userName,
          leaves_balance: 250, // Domyślna wartość Eko-Liści
          energy_level: 0,   // Domyślny stan "Trójkąta Potrzeb"
          reset_level: 0,
          inspiration_level: 0
        });
        // Zwracamy pełne dane użytkownika, w tym { id, name, leaves_balance, ... }
        return response.data;
      } catch (error) {
        console.error("Błąd API (registerUser):", error);
        throw error;
      }
    },

    

  getUserLevels: async (userId) => {
    console.log(`[API] Pobieram poziomy dla użytkownika: ${userId}`);
    try {
      // Używamy backticków (`) do dynamicznego wstawienia ID do URL
      const response = await apiClient.get(`/users/${userId}/levels`);
      
      // Oczekiwany format: { energy_level, reset_level, inspiration_level }
      return response.data;
    } catch (error) {
      console.error("Błąd API (getUserLevels):", error);
      throw error; // Przekaż błąd do ProfileScreen, aby UI mogło zareagować
    }
  },
  
  // ... (po funkcji getUserLevels)

  /**
   * Pobiera listę wszystkich użytkowników w systemie (do sekcji "Znajomi").
   * Endpoint: /users/
   */
  getAllUsers: async (skip = 0, limit = 10) => {
    console.log(`[API] Pobieram listę użytkowników (skip: ${skip}, limit: ${limit})`);
    try {
      const response = await apiClient.get('/users/', {
        params: {
          skip,
          limit
        }
      });
      // Zwraca tablicę obiektów użytkowników, np. [{id, name, ...}, ...]
      return response.data; 
    } catch (error) {
      console.error("Błąd API (getAllUsers):", error);
      throw error;
    }
  },

// ... (koniec obiektu api)
  /**
   * Pobiera warianty tras A-B (Wrocław -> Cel).
   * To jest nasza kluczowa funkcja.
   * Endpoint: /travel/routes
   */
  /**
   * [UPDATED] Fetches A-B route variants.
   * Now accepts a dynamic origin.
   * Endpoint: /travel/routes
   */
  getRoutes: async (originCoords, destinationCoords) => {
    console.log(`[API] Calling /travel/routes from`, originCoords, `to`, destinationCoords);
    try {
      const response = await apiClient.post('/travel/routes', {
        origin: originCoords,       // Dynamic origin
        destination: destinationCoords // Dynamic destination
      });
      
      const { routes } = response.data;
      if (!routes) {
        console.warn("[API] /travel/routes response was missing 'routes' key.");
        return []; 
      }

      // Convert data on the fly for Leaflet
      const convertedRoutes = routes.map(route => {
        if (!route || !Array.isArray(route.route)) {
          console.warn('[API] Invalid route format:', route);
          return null;
        }
        return {
          ...route,
          coords: convertRouteToLeaflet(route.route)
        };
      }).filter(route => route !== null);

      return convertedRoutes; 

    } catch (error) {
      console.error("API Error (getRoutes):", error);
      throw error;
    }
  },
  
  /**
   * Wysyła wiadomość do chatbota Eko-Pieska.
   * Endpoint: /chat/pet
   */
  async getPetResponse(userMessage) {
    console.log(`[API] Wywołuję /chat/pet z wiadomością: ${userMessage}`);
    try {
      const response = await apiClient.post('/chat/pet', {
        message: userMessage,
      });
      return response.data; // Oczekujemy { "response": "..." }
    } catch (error) {
      console.error("Błąd backendu LLM (/chat/pet):", error);
      // Zwracamy błąd w oczekiwanym formacie, aby UI mogło go obsłużyć
      return { response: "Woof! Mam chwilowy problem z połączeniem... Spróbuj za chwilę." };
    }
  },
async getPetResponse(userMessage, userId) {
    if (!userId) {
      console.error("[API] Error: getPetResponse called without a userId!");
      // Return a mock error in the expected format
      return { role: "assistant", message: "Woof! I'm having trouble finding who you are. Please log in again." };
    }
    
    console.log(`[API] Calling /users/${userId}/chat/ for user`);
    try {
      const response = await apiClient.post(`/users/${userId}/chat/`, {
        role: "user", // As required by the new API spec
        message: userMessage,
      });
      // Returns the full { role, message, id, user_id, timestamp } object
      return response.data;
    } catch (error) {
      console.error("LLM backend error (/users/{userId}/chat/):", error);
      // Return a standardized error object
      return { role: "assistant", message: "Woof! I have a temporary connection issue... Try again in a moment." };
    }
  },

  /**
   * [NEW] Updates the user's "Triangle of Needs" levels.
   * Endpoint: PATCH /users/{user_id}/levels
   */
  async updateUserLevels(userId, { energy, reset, inspiration }) {
    if (!userId) {
      console.error("[API] Error: updateUserLevels called without a userId!");
      return null; // Or throw an error
    }

    console.log(`[API] Updating levels (E:${energy}, R:${reset}, I:${inspiration}) for user ${userId}`);
    try {
      const response = await apiClient.patch(`/users/${userId}/levels`, {
        energy_level: energy,
        reset_level: reset,
        inspiration_level: inspiration
      });
      // Returns the full updated user object
      return response.data;
    } catch (error) {
      console.error("API Error (updateUserLevels):", error);
      throw error; // Let the UI component handle the error
    }
  },
  // src/api/index.js
// ... (inside the 'api' object)

  /**
   * [UPDATED] Sends a chat message to the Pet assistant for a specific user.
   * Endpoint: POST /users/{user_id}/chat/
   */
  async getPetResponse(userMessage, userId) {
    if (!userId) {
      console.error("[API] Error: getPetResponse called without a userId!");
      // English error message:
      return { role: "assistant", message: "Woof! I'm having trouble finding your ID. Please log in again." };
    }
    
    console.log(`[API] Calling /users/${userId}/chat/ (message: ${userMessage})`);
    try {
      const response = await apiClient.post(`/users/${userId}/chat/`, {
        role: "user",
        message: userMessage,
      });
      return response.data; // Expected { role: "assistant", message: "..." }
    } catch (error) {
      // --- IMPROVED ERROR LOGGING ---
      console.error("LLM backend error (/users/{userId}/chat/):", error);
      
      if (error.response) {
        // Server responded with a status code (4xx, 5xx)
        console.error('[API Error] Status:', error.response.status);
        console.error('[API Error] Data:', error.response.data);
      } else if (error.request) {
        // Request was made but no response received
        console.error('[API Error] No response from server:', error.request);
      } else {
        // Something else went wrong
        console.error('[API Error] Axios config error:', error.message);
      }

      // English error message:
      return { role: "assistant", message: "Woof! I'm having a temporary connection issue... (Check console for details)" };
      // --- END OF IMPROVED LOGGING ---
    }
  },

// ... (rest of the api object)
};

export default api;