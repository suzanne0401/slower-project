import React, { useState, useEffect, useRef } from 'react';
import api from './api';
import './PetScreen.css';

// Import SVG assets (bez zmian)
import dogBody from './assets/dog-body.svg';
import dogTail from './assets/dog-tail.svg';
import dogHeadHappy from './assets/dog-head-happy.svg';
import dogHeadBark from './assets/dog-head-bark.svg';

// === NOWA FUNKCJA POMOCNICZA: Parsowanie odpowiedzi ===
// Zamienia "low", "medium", "high" na wartości 1-10
const parseLevel = (text) => {
  const
    lowerText = text.toLowerCase();
  if (lowerText.includes('high')) return 9;
  if (lowerText.includes('medium') || lowerText.includes('mid')) return 5;
  if (lowerText.includes('low')) return 1;
  // Domyślna wartość, jeśli nie rozpozna
  return 3; 
};

const PetScreen = ({ userId }) => {
  // Stany Chatu (zmieniona pierwsza wiadomość)
  const [messages, setMessages] = useState([]); // Zaczynamy z pustą tablicą
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null); 

  // Stany animacji Pieska (bez zmian)
  const [headImage, setHeadImage] = useState(dogHeadHappy);
  const [isBarking, setIsBarking] = useState(false);
  const barkTimerRef = useRef(null);
  const randomLookTimerRef = useRef(null);
  
  // === NOWE STANY: Logika Wywiadu (Onboardingu) ===
  const [isInitialized, setIsInitialized] = useState(false); // Zapobiega wielokrotnemu uruchomieniu useEffect
  const [onboardingStep, setOnboardingStep] = useState(3); // 0=Energy, 1=Reset, 2=Inspiration, 3=Gotowe (normalny czat)
  const [onboardingLevels, setOnboardingLevels] = useState({ energy: 0, reset: 0, inspiration: 0 });

  // Scrollowanie (bez zmian)
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Logika animacji Pieska (bez zmian)
  const triggerBark = () => {
    if (barkTimerRef.current) clearTimeout(barkTimerRef.current);
    if (randomLookTimerRef.current) clearTimeout(randomLookTimerRef.current);
    setHeadImage(dogHeadBark);
    setIsBarking(true);
    barkTimerRef.current = setTimeout(() => {
      setIsBarking(false);
      setHeadImage(dogHeadHappy);
    }, 400);
  };
  useEffect(() => {
    const randomLookInterval = setInterval(() => {
      if (!isBarking) {
        setHeadImage(dogHeadBark);
        randomLookTimerRef.current = setTimeout(() => {
          setHeadImage(dogHeadHappy);
        }, 600);
      }
    }, 8000);
    return () => {
      clearInterval(randomLookInterval);
      if (barkTimerRef.current) clearTimeout(barkTimerRef.current);
      if (randomLookTimerRef.current) clearTimeout(randomLookTimerRef.current);
    };
  }, [isBarking]);

  // === NOWY EFEKT: Sprawdzanie Onboardingu przy ładowaniu ===
  useEffect(() => {
    if (!userId || isInitialized) {
      return; // Uruchom tylko raz, gdy mamy userId
    }

    const checkOnboarding = async () => {
      setIsLoading(true);
      console.log("[PetScreen] Checking user levels for onboarding...");
      try {
        const levels = await api.getUserLevels(userId);
        const needsOnboarding = (levels.energy_level === 0 && levels.reset_level === 0 && levels.inspiration_level === 0);

        if (needsOnboarding) {
          console.log("[PetScreen] New user. Starting onboarding interview.");
          setMessages([
            { role: 'assistant', message: "Hi! I'm Slowy. To get to know you... how is your energy level right now? (e.g., 'low', 'medium', or 'high')" }
          ]);
          setOnboardingStep(0); // Rozpocznij wywiad od kroku 0
        } else {
          console.log("[PetScreen] Returning user. Skipping interview.");
          setMessages([
            { role: 'assistant', message: "Welcome back! What's on your mind today?" }
          ]);
          setOnboardingStep(3); // Pomiń wywiad
        }
      } catch (error) {
        console.error("[PetScreen] Failed to check user levels:", error);
        setMessages([{ role: 'assistant', message: "I'm having some trouble connecting. Let's talk later." }]);
      } finally {
        setIsLoading(false);
        setIsInitialized(true); // Oznacz jako zinicjowany
      }
    };

    checkOnboarding();
  }, [userId, isInitialized]); // Uruchom, gdy zmieni się userId

  // === ZAKTUALIZOWANA FUNKCJA: Obsługa wiadomości (z logiką wywiadu) ===
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading || !userId) {
      if (!userId) console.error("PetScreen: No userId provided!");
      return;
    }

    const userMessage = { role: 'user', message: inputValue };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputValue; // Zapisz input, zanim go wyczyścisz
    setInputValue('');

    // Zawsze uruchamiaj animację szczekania (Twoja logika)
    triggerBark();
    
    // Ustaw ładowanie, bot "myśli"
    setIsLoading(true);

    try {
      // === LOGIKA WYWIADU ===
      if (onboardingStep < 3) {
        const newLevelValue = parseLevel(currentInput);
        let nextQuestion = '';
        let currentLevels = { ...onboardingLevels };

        if (onboardingStep === 0) { // Odpowiedź na Energię
          currentLevels.energy = newLevelValue;
          nextQuestion = "Got it! And how 'Reset' do you feel? Like you need a break? (low/medium/high)";
          setOnboardingStep(1);
        
        } else if (onboardingStep === 1) { // Odpowiedź na Reset
          currentLevels.reset = newLevelValue;
          nextQuestion = "Almost done! And how about 'Inspiration'? Feeling creative? (low/medium/high)";
          setOnboardingStep(2);
        
        } else if (onboardingStep === 2) { // Odpowiedź na Inspirację (OSTATNI KROK)
          currentLevels.inspiration = newLevelValue;
          nextQuestion = "Perfect! Thanks. I've updated your 'Triangle of Needs' in your profile. Now, how can I help you plan a trip?";
          setOnboardingStep(3); // Koniec wywiadu

          // **WYWOŁANIE API** - Zapisujemy poziomy w profilu
          console.log("[PetScreen] Onboarding complete. Saving levels:", currentLevels);
          await api.updateUserLevels(userId, {
            energy: currentLevels.energy,
            reset: currentLevels.reset,
            inspiration: currentLevels.inspiration
          });
        }
        
        setOnboardingLevels(currentLevels); // Zapisz stan poziomów
        setMessages(prev => [...prev, { role: 'assistant', message: nextQuestion }]);
        
      } else {
        // === NORMALNY CZAT (Twój oryginalny kod) ===
        // Wywiad jest skończony, rozmawiamy z LLM
        const response = await api.getPetResponse(currentInput, userId);
        setMessages(prev => [...prev, response]);
      }

    } catch (error) {
      console.error('Error in handleSendMessage:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        // Przetłumaczony błąd
        message: 'Sorry, something went wrong. Please try again later.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Renderowanie Komponentu (zmienione tylko teksty) ---
  return (
    <div className="pet-container">

      {/* Chat Display Area (bez zmian) */}
      <div className="chat-display-area">
        {messages.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.role === 'user' ? 'user' : 'pet'}`}>
            {msg.message}
          </div>
        ))}
        {isLoading && (
          <div className="chat-message pet loading">
            <span>.</span><span>.</span><span>.</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Arena Pieska (bez zmian) */}
      <div className="pet-arena">
        <div className="pet-shadow"></div>
        <img src={dogTail} className="pet-tail" alt="" />
        <img src={dogBody} className="pet-body" alt="Eko-Pet body" />
        <img
          src={headImage}
          className={`pet-head ${isBarking ? 'barking' : ''}`}
          alt="Eko-Pet head"
          onClick={triggerBark}
        />
      </div>

      {/* Strefa Wpisywania (przetłumaczona) */}
      <div className="chat-input-area">
        <input
          type="text"
          placeholder="Ask me about EKO-routes..." // Przetłumaczony placeholder
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          disabled={isLoading || !isInitialized} // Dodano blokadę przed inicjalizacją
        />
        <button 
          onClick={handleSendMessage} 
          disabled={isLoading || !inputValue.trim() || !isInitialized}
        >
          Send {/* Przetłumaczony przycisk */}
        </button>
      </div>

    </div>
  );
};

export default PetScreen;