import React, { useState } from 'react';
import { AudioProvider } from './context/AudioContext';
import { VirtualRoom } from './components/VirtualRoom';
import { UIOverlay } from './components/UIOverlay';

function MainApp() {
  // Focus state: null (room view), 'piano' (close-up), 'drum' (close-up), 'synth' (close-up)
  const [focusedInstrument, setFocusedInstrument] = useState(null);
  
  // Tutorial States
  const [activeTutorialNote, setActiveTutorialNote] = useState(null); // note to highlight (e.g., 'C4' or 'kick')
  const [tutorialProgress, setTutorialProgress] = useState(null); // latest note played

  // Callbacks from 3D instruments to check against active tutorials
  const handlePlayNote = (note) => {
    setTutorialProgress(note);
  };

  const handlePlayDrum = (drumType) => {
    setTutorialProgress(drumType);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#FAF7F2]">
      {/* 3D Canvas Scene */}
      <div className="absolute inset-0 w-full h-full">
        <VirtualRoom 
          focusedInstrument={focusedInstrument} 
          setFocusedInstrument={setFocusedInstrument}
          activeTutorialNote={activeTutorialNote}
          onPlayNote={handlePlayNote}
          onPlayDrum={handlePlayDrum}
        />
      </div>

      {/* 2D HUD UI Overlay */}
      <UIOverlay 
        focusedInstrument={focusedInstrument} 
        setFocusedInstrument={setFocusedInstrument}
        activeTutorialNote={activeTutorialNote}
        setActiveTutorialNote={setActiveTutorialNote}
        tutorialProgress={tutorialProgress}
        setTutorialProgress={setTutorialProgress}
      />
    </div>
  );
}

function App() {
  return (
    <AudioProvider>
      <MainApp />
    </AudioProvider>
  );
}

export default App;
