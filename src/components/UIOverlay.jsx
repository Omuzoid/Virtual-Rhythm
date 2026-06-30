import React, { useState, useEffect } from 'react';
import { 
  Music, Volume2, VolumeX, Play, Square, Download, 
  BookOpen, Sliders, Info, Home, ArrowLeft, Award, 
  Sparkles, CheckCircle, HelpCircle, Disc, Settings, Activity, X,
  AlignJustify, Wind, Volume1, Columns, Layers
} from 'lucide-react';
import { useAudio } from '../context/AudioContext';
import { LESSONS } from '../data/lessons';

const INSTRUMENTS_META = [
  { id: 'piano', name: 'Grand Piano', keys: 'A S D F G H J K', color: 'from-amber-500 to-yellow-400' },
  { id: 'drum', name: 'Drum Kit', keys: 'Z X C V B N M , .', color: 'from-rose-500 to-pink-500' },
  { id: 'guitar', name: 'Guitar', keys: 'A S D F G H', color: 'from-orange-500 to-amber-600' },
  { id: 'sax', name: 'Saxophone', keys: 'A S D F G', color: 'from-yellow-500 to-amber-500' },
  { id: 'flute', name: 'Flute', keys: 'A S D F', color: 'from-cyan-400 to-blue-500' },
  { id: 'violin', name: 'Violin', keys: 'A S D F', color: 'from-red-500 to-rose-600' },
  { id: 'marimba', name: 'Marimba', keys: 'A S D F G H', color: 'from-orange-600 to-yellow-600' },
  { id: 'clarinet', name: 'Clarinet', keys: 'A S D F', color: 'from-neutral-700 to-neutral-900' },
  { id: 'trumpet', name: 'Trumpet', keys: 'A S D F', color: 'from-yellow-400 to-yellow-600' },
  { id: 'cello', name: 'Cello', keys: 'A S D F G', color: 'from-amber-800 to-amber-900' }
];

export const UIOverlay = ({ 
  focusedInstrument, 
  setFocusedInstrument, 
  activeTutorialNote, 
  setActiveTutorialNote,
  tutorialProgress,
  setTutorialProgress
}) => {
  const {
    isAudioReady,
    hasStarted,
    loadingProgress,
    initAudio,
    
    // Volumes
    masterVolume, setMasterVolume,
    pianoVolume, setPianoVolume,
    drumVolume, setDrumVolume,
    guitarVolume, setGuitarVolume,
    saxVolume, setSaxVolume,
    fluteVolume, setFluteVolume,
    violinVolume, setViolinVolume,
    marimbaVolume, setMarimbaVolume,
    clarinetVolume, setClarinetVolume,
    trumpetVolume, setTrumpetVolume,
    celloVolume, setCelloVolume,

    // Settings visual themes & graphics quality
    visualTheme, setVisualTheme,
    graphicsQuality, setGraphicsQuality,

    // Effects
    reverbWet, setReverbWet,
    delayWet, setDelayWet,

    // Recording
    isRecording,
    recordingSeconds,
    recordedUrl,
    startRecording,
    stopRecording
  } = useAudio();

  const [activeTab, setActiveTab] = useState('play'); 
  const [showSettings, setShowSettings] = useState(false);
  const [currentLesson, setCurrentLesson] = useState(null); 
  const [lessonIndex, setLessonIndex] = useState(0); 
  const [showCompletion, setShowCompletion] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(0.8);
  const [selectedLessonGroup, setSelectedLessonGroup] = useState('piano');

  const toggleMute = () => {
    if (isMuted) {
      setMasterVolume(prevVolume);
      setIsMuted(false);
    } else {
      setPrevVolume(masterVolume);
      setMasterVolume(0);
      setIsMuted(true);
    }
  };

  useEffect(() => {
    if (currentLesson) {
      setActiveTutorialNote(currentLesson.notes[lessonIndex]);
    } else {
      setActiveTutorialNote(null);
    }
  }, [currentLesson, lessonIndex, setActiveTutorialNote]);

  const startLesson = (lesson) => {
    setFocusedInstrument(lesson.instrument || selectedLessonGroup);
    setCurrentLesson(lesson);
    setLessonIndex(0);
    setShowCompletion(false);
  };

  const exitLesson = () => {
    setCurrentLesson(null);
    setLessonIndex(0);
    setActiveTutorialNote(null);
    setShowCompletion(false);
  };

  useEffect(() => {
    if (!currentLesson || showCompletion || !tutorialProgress) return;
    
    const expected = currentLesson.notes[lessonIndex];
    if (tutorialProgress.toLowerCase() === expected.toLowerCase()) {
      if (lessonIndex + 1 < currentLesson.notes.length) {
        setLessonIndex(prev => prev + 1);
      } else {
        setShowCompletion(true);
        setActiveTutorialNote(null);
      }
    }
    setTutorialProgress(null);
  }, [tutorialProgress, lessonIndex, currentLesson, showCompletion, setTutorialProgress, setActiveTutorialNote]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const activeMeta = INSTRUMENTS_META.find(x => x.id === focusedInstrument);

  if (!isAudioReady) {
    return (
      <div className="absolute inset-0 bg-[#FAF7F2] flex flex-col items-center justify-center z-50 p-6 select-none">
        <div className="max-w-md w-full text-center space-y-8 animate-float-gentle">
          <div className="relative inline-block">
            <div className="w-24 h-24 bg-gradient-to-tr from-purple-500 via-pink-500 to-cyan-400 rounded-3xl flex items-center justify-center shadow-xl shadow-purple-500/10">
              <Music className="w-12 h-12 text-white animate-pulse" />
            </div>
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center animate-bounce">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
          
          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight text-neutral-800 uppercase font-sans">
              Virtual Rhythm
            </h1>
            <p className="text-neutral-500 text-sm font-semibold uppercase tracking-widest">
              Interactive 3D Musical Gallery
            </p>
          </div>

          {!hasStarted ? (
            <button
              onClick={initAudio}
              className="w-full py-4 px-6 bg-neutral-800 hover:bg-neutral-900 text-white rounded-2xl font-bold text-base tracking-wider shadow-lg shadow-neutral-800/20 active:scale-95 transition-all duration-150 flex items-center justify-center space-x-2 border border-neutral-700/50 cursor-pointer"
            >
              <span>ENTER MUSIC ROOM</span>
            </button>
          ) : (
            <div className="space-y-4">
              <div className="h-2.5 w-full bg-neutral-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300 rounded-full"
                  style={{ width: `${loadingProgress}%` }}
                />
              </div>
              <p className="text-xs text-neutral-400 font-bold uppercase tracking-wider">
                Loading Studio Samplers ({loadingProgress}%)
              </p>
            </div>
          )}
          
          <p className="text-xs text-neutral-400 leading-relaxed max-w-xs mx-auto">
            Experience high-quality acoustic guitar, cello, violin, woodwinds, brass, marimba, piano, and drums. Headphones recommended.
          </p>
        </div>
      </div>
    );
  }

  const getSidebarIcon = (id) => {
    switch (id) {
      case 'piano': return <Music className="w-4 h-4" />;
      case 'drum': return <Disc className="w-4 h-4" />;
      case 'guitar': return <Activity className="w-4 h-4" />;
      case 'sax': return <Wind className="w-4 h-4" />;
      case 'flute': return <Wind className="w-4 h-4" />;
      case 'violin': return <Layers className="w-4 h-4" />;
      case 'marimba': return <AlignJustify className="w-4 h-4" />;
      case 'clarinet': return <Wind className="w-4 h-4" />;
      case 'trumpet': return <Volume1 className="w-4 h-4" />;
      case 'cello': return <Columns className="w-4 h-4" />;
      default: return <Music className="w-4 h-4" />;
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex z-40 select-none">
      
      {/* ================= LEFT SIDEBAR NAVIGATION ================= */}
      <div className="w-20 md:w-24 bg-white/80 border-r border-neutral-200/50 backdrop-blur-lg h-full flex flex-col items-center py-6 justify-between pointer-events-auto shadow-md z-50 relative">
        <div className="flex flex-col items-center space-y-8 w-full">
          {/* Logo Badge */}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center shadow-md animate-float-gentle">
            <Music className="w-5 h-5 text-white" />
          </div>

          {/* Navigation Items */}
          <div className="flex flex-col items-center space-y-3.5 w-full px-2 overflow-y-auto max-h-[62vh]">
            <button
              onClick={() => { setFocusedInstrument(null); exitLesson(); }}
              className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center transition-all duration-150 cursor-pointer ${
                !focusedInstrument 
                  ? 'bg-neutral-800 text-white shadow-md' 
                  : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100'
              }`}
            >
              <Home className="w-4.5 h-4.5" />
              <span className="text-[8px] font-bold mt-1 uppercase tracking-wider">Room</span>
            </button>

            {INSTRUMENTS_META.map(item => (
              <button
                key={item.id}
                onClick={() => { setFocusedInstrument(item.id); exitLesson(); }}
                className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center transition-all duration-150 cursor-pointer ${
                  focusedInstrument === item.id 
                    ? 'bg-neutral-800 text-white shadow-md' 
                    : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100'
                }`}
              >
                {getSidebarIcon(item.id)}
                <span className="text-[8px] font-bold mt-1 truncate max-w-full px-1 uppercase tracking-wider">{item.id}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Settings button */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
            showSettings ? 'bg-purple-100 text-purple-600' : 'text-neutral-500 hover:bg-neutral-100'
          }`}
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* ================= MAIN CONTAINER FOR HEADER, BOTTOM, AND RIGHT OVERLAYS ================= */}
      <div className="flex-1 flex flex-col justify-between p-4 md:p-6 relative">

        {/* ================= HEADER PANEL ================= */}
        <div className="w-full flex justify-between items-start pointer-events-auto">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-neutral-800 uppercase flex items-center space-x-2">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-500">Virtual Music Room</span>
            </h1>
            <p className="text-[10px] md:text-xs text-neutral-500 font-bold uppercase tracking-widest mt-0.5">Play. Create. Feel the Music.</p>
          </div>

          <div className="flex items-center space-x-3">
            {focusedInstrument && (
              <button
                onClick={() => { setFocusedInstrument(null); exitLesson(); }}
                className="glass-panel px-4 py-2 rounded-xl font-bold text-xs text-neutral-700 hover:text-neutral-900 flex items-center space-x-1.5 shadow-sm hover:bg-white/95 active:scale-95 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Reset View</span>
              </button>
            )}

            {/* Master Volume Panel */}
            <div className="glass-panel px-4 py-2 rounded-xl flex items-center space-x-3 w-48 shadow-sm">
              <button 
                onClick={toggleMute}
                className="text-neutral-600 hover:text-neutral-800 active:scale-95 transition-all cursor-pointer"
              >
                {isMuted || masterVolume === 0 ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <div className="flex-1">
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.02" 
                  value={masterVolume} 
                  onChange={(e) => {
                    const vol = parseFloat(e.target.value);
                    setMasterVolume(vol);
                    if (vol > 0) setIsMuted(false);
                  }} 
                  className="w-full accent-purple-600 h-1 rounded-lg bg-neutral-200 cursor-pointer" 
                />
              </div>
            </div>
          </div>
        </div>

        {/* ================= RELOCATED LEFT SETTINGS PANEL ================= */}
        {/* Slides out right next to the left sidebar menu, z-50 to hover on top */}
        {showSettings && (
          <div className="absolute bottom-16 left-6 w-80 glass-panel p-5 rounded-3xl shadow-lg pointer-events-auto z-50 animate-float-gentle space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center space-x-1.5">
                <Sliders className="w-4 h-4 text-purple-600" />
                <span>Studio Configuration Mixer</span>
              </h3>
              <button onClick={() => setShowSettings(false)} className="text-neutral-400 hover:text-neutral-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. Theme Selector */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Ambient Studio Theme</label>
              <div className="grid grid-cols-3 gap-1.5 text-[9px] font-bold">
                <button 
                  onClick={() => setVisualTheme('warm')}
                  className={`py-2 px-1 rounded-xl uppercase border cursor-pointer transition-all ${
                    visualTheme === 'warm' 
                      ? 'bg-amber-100 text-amber-700 border-amber-300 shadow-sm' 
                      : 'bg-white/80 border-neutral-200/50 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  Warm
                </button>
                <button 
                  onClick={() => setVisualTheme('cyber')}
                  className={`py-2 px-1 rounded-xl uppercase border cursor-pointer transition-all ${
                    visualTheme === 'cyber' 
                      ? 'bg-purple-100 text-purple-700 border-purple-300 shadow-sm' 
                      : 'bg-white/80 border-neutral-200/50 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  Cyber
                </button>
                <button 
                  onClick={() => setVisualTheme('sunset')}
                  className={`py-2 px-1 rounded-xl uppercase border cursor-pointer transition-all ${
                    visualTheme === 'sunset' 
                      ? 'bg-orange-100 text-orange-700 border-orange-300 shadow-sm' 
                      : 'bg-white/80 border-neutral-200/50 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  Sunset
                </button>
              </div>
            </div>

            {/* 2. Shader Quality */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Graphics Shader Quality</label>
              <div className="grid grid-cols-3 gap-1.5 text-[9px] font-bold">
                <button 
                  onClick={() => setGraphicsQuality('ultra')}
                  className={`py-2 px-1 rounded-xl uppercase border cursor-pointer transition-all ${
                    graphicsQuality === 'ultra' 
                      ? 'bg-neutral-800 text-white border-neutral-800 shadow-sm' 
                      : 'bg-white/80 border-neutral-200/50 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  Ultra
                </button>
                <button 
                  onClick={() => setGraphicsQuality('high')}
                  className={`py-2 px-1 rounded-xl uppercase border cursor-pointer transition-all ${
                    graphicsQuality === 'high' 
                      ? 'bg-neutral-800 text-white border-neutral-800 shadow-sm' 
                      : 'bg-white/80 border-neutral-200/50 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  High
                </button>
                <button 
                  onClick={() => setGraphicsQuality('performance')}
                  className={`py-2 px-1 rounded-xl uppercase border cursor-pointer transition-all ${
                    graphicsQuality === 'performance' 
                      ? 'bg-neutral-800 text-white border-neutral-800 shadow-sm' 
                      : 'bg-white/80 border-neutral-200/50 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  Perf
                </button>
              </div>
            </div>

            {/* 3. Reverb mix slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
                <span>Room Reverb</span>
                <span>{Math.round(reverbWet * 100)}%</span>
              </div>
              <input 
                type="range" min="0" max="0.8" step="0.02" value={reverbWet}
                onChange={(e) => setReverbWet(parseFloat(e.target.value))}
                className="w-full accent-purple-600 h-1 bg-neutral-200 rounded-lg cursor-pointer"
              />
            </div>

            {/* 4. Delay mix slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
                <span>Stereo Delay</span>
                <span>{Math.round(delayWet * 100)}%</span>
              </div>
              <input 
                type="range" min="0" max="0.6" step="0.02" value={delayWet}
                onChange={(e) => setDelayWet(parseFloat(e.target.value))}
                className="w-full accent-purple-600 h-1 bg-neutral-200 rounded-lg cursor-pointer"
              />
            </div>

            {/* 5. 10 Instrument Volumes Mixer */}
            <div className="pt-2 border-t border-neutral-100 space-y-3">
              <h4 className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Acoustic Instrument Levels</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1 text-[10px]">
                {/* Piano */}
                <div>
                  <div className="flex justify-between text-neutral-500 mb-0.5 font-semibold"><span>Grand Piano</span><span>{Math.round(pianoVolume*100)}%</span></div>
                  <input type="range" min="0" max="1" step="0.05" value={pianoVolume} onChange={e=>setPianoVolume(parseFloat(e.target.value))} className="w-full accent-neutral-800 h-0.5 bg-neutral-200" />
                </div>
                {/* Drums */}
                <div>
                  <div className="flex justify-between text-neutral-500 mb-0.5 font-semibold"><span>Drum Kit</span><span>{Math.round(drumVolume*100)}%</span></div>
                  <input type="range" min="0" max="1" step="0.05" value={drumVolume} onChange={e=>setDrumVolume(parseFloat(e.target.value))} className="w-full accent-neutral-800 h-0.5 bg-neutral-200" />
                </div>
                {/* Guitar */}
                <div>
                  <div className="flex justify-between text-neutral-500 mb-0.5 font-semibold"><span>Guitar</span><span>{Math.round(guitarVolume*100)}%</span></div>
                  <input type="range" min="0" max="1" step="0.05" value={guitarVolume} onChange={e=>setGuitarVolume(parseFloat(e.target.value))} className="w-full accent-neutral-800 h-0.5 bg-neutral-200" />
                </div>
                {/* Sax */}
                <div>
                  <div className="flex justify-between text-neutral-500 mb-0.5 font-semibold"><span>Saxophone</span><span>{Math.round(saxVolume*100)}%</span></div>
                  <input type="range" min="0" max="1" step="0.05" value={saxVolume} onChange={e=>setSaxVolume(parseFloat(e.target.value))} className="w-full accent-neutral-800 h-0.5 bg-neutral-200" />
                </div>
                {/* Flute */}
                <div>
                  <div className="flex justify-between text-neutral-500 mb-0.5 font-semibold"><span>Flute</span><span>{Math.round(fluteVolume*100)}%</span></div>
                  <input type="range" min="0" max="1" step="0.05" value={fluteVolume} onChange={e=>setFluteVolume(parseFloat(e.target.value))} className="w-full accent-neutral-800 h-0.5 bg-neutral-200" />
                </div>
                {/* Violin */}
                <div>
                  <div className="flex justify-between text-neutral-500 mb-0.5 font-semibold"><span>Violin</span><span>{Math.round(violinVolume*100)}%</span></div>
                  <input type="range" min="0" max="1" step="0.05" value={violinVolume} onChange={e=>setViolinVolume(parseFloat(e.target.value))} className="w-full accent-neutral-800 h-0.5 bg-neutral-200" />
                </div>
                {/* Marimba */}
                <div>
                  <div className="flex justify-between text-neutral-500 mb-0.5 font-semibold"><span>Marimba</span><span>{Math.round(marimbaVolume*100)}%</span></div>
                  <input type="range" min="0" max="1" step="0.05" value={marimbaVolume} onChange={e=>setMarimbaVolume(parseFloat(e.target.value))} className="w-full accent-neutral-800 h-0.5 bg-neutral-200" />
                </div>
                {/* Clarinet */}
                <div>
                  <div className="flex justify-between text-neutral-500 mb-0.5 font-semibold"><span>Clarinet</span><span>{Math.round(clarinetVolume*100)}%</span></div>
                  <input type="range" min="0" max="1" step="0.05" value={clarinetVolume} onChange={e=>setClarinetVolume(parseFloat(e.target.value))} className="w-full accent-neutral-800 h-0.5 bg-neutral-200" />
                </div>
                {/* Trumpet */}
                <div>
                  <div className="flex justify-between text-neutral-500 mb-0.5 font-semibold"><span>Trumpet</span><span>{Math.round(trumpetVolume*100)}%</span></div>
                  <input type="range" min="0" max="1" step="0.05" value={trumpetVolume} onChange={e=>setTrumpetVolume(parseFloat(e.target.value))} className="w-full accent-neutral-800 h-0.5 bg-neutral-200" />
                </div>
                {/* Cello */}
                <div>
                  <div className="flex justify-between text-neutral-500 mb-0.5 font-semibold"><span>Cello</span><span>{Math.round(celloVolume*100)}%</span></div>
                  <input type="range" min="0" max="1" step="0.05" value={celloVolume} onChange={e=>setCelloVolume(parseFloat(e.target.value))} className="w-full accent-neutral-800 h-0.5 bg-neutral-200" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= CENTER HUD: INSTRUMENTS PREVIEW GRIDS AND SIDE SHEETS ================= */}
        <div className="flex-1 flex justify-between items-center my-4 relative">
          
          {/* LEFT AREA: RECORDER (Only visible in play mode) */}
          {activeTab === 'play' && (
            <div className="absolute left-0 bottom-2 w-72 glass-panel p-4 rounded-2xl shadow-sm pointer-events-auto flex flex-col space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400 flex items-center space-x-1.5">
                  <Disc className={`w-3.5 h-3.5 ${isRecording ? 'text-red-500 animate-pulse' : 'text-neutral-400'}`} />
                  <span>Session Recorder</span>
                </h3>
                {isRecording && (
                  <span className="text-[9px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">
                    {formatTime(recordingSeconds)}
                  </span>
                )}
              </div>

              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="w-full py-2 px-4 bg-red-50 hover:bg-red-100/80 text-red-600 border border-red-200/50 rounded-xl text-xs font-bold tracking-wider uppercase transition-all duration-150 flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm active:scale-98"
                >
                  <Play className="w-3 h-3 fill-red-600" />
                  <span>Record Jam</span>
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold tracking-wider uppercase transition-all duration-150 flex items-center justify-center space-x-1.5 cursor-pointer shadow-md active:scale-98"
                >
                  <Square className="w-3 h-3 fill-white" />
                  <span>Stop Jam</span>
                </button>
              )}

              {recordedUrl && (
                <a
                  href={recordedUrl}
                  download="virtual-rhythm-session.webm"
                  className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold tracking-wider uppercase transition-all duration-150 flex items-center justify-center space-x-1.5 shadow-md cursor-pointer active:scale-98"
                >
                  <Download className="w-3 h-3" />
                  <span>Download Session</span>
                </a>
              )}
            </div>
          )}

          {/* ================= RIGHT AREA: ACADEMY / LESSONS HUD ================= */}
          <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-center pointer-events-auto">
            {/* Tab switch */}
            <div className="glass-panel p-1 rounded-xl flex shadow-sm mb-3">
              <button
                onClick={() => { setActiveTab('play'); exitLesson(); }}
                className={`py-1.5 px-3 rounded-lg font-bold text-[10px] tracking-wider uppercase transition-all cursor-pointer ${
                  activeTab === 'play' ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                Play Mode
              </button>
              <button
                onClick={() => setActiveTab('learn')}
                className={`py-1.5 px-3 rounded-lg font-bold text-[10px] tracking-wider uppercase transition-all cursor-pointer ${
                  activeTab === 'learn' ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                Academy
              </button>
            </div>

            {/* Learn/Lesson Panel */}
            {activeTab === 'learn' && (
              <div className="w-80 glass-panel p-5 rounded-3xl shadow-md flex flex-col space-y-4 max-h-[70vh] overflow-y-auto">
                {!currentLesson ? (
                  // Select Instrument Lesson Group
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">Select Instrument</h3>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {INSTRUMENTS_META.map(item => (
                          <button
                            key={item.id}
                            onClick={() => setSelectedLessonGroup(item.id)}
                            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider cursor-pointer transition-all ${
                              selectedLessonGroup === item.id 
                                ? 'bg-neutral-800 text-white shadow-sm' 
                                : 'bg-white/90 text-neutral-600 border border-neutral-200/50 hover:bg-neutral-50'
                            }`}
                          >
                            {item.id}
                          </button>
                        ))}
                      </div>
                    </div>

                    <hr className="border-neutral-100" />

                    <div className="space-y-2">
                      <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">Available Lessons</h4>
                      <div className="space-y-2 animate-float-gentle">
                        {(LESSONS[selectedLessonGroup] || []).map((l, i) => (
                          <button
                            key={l.id}
                            onClick={() => startLesson(l)}
                            className="w-full text-left p-3 bg-white/90 hover:bg-neutral-50 border border-neutral-200/40 rounded-2xl transition-all duration-150 cursor-pointer flex justify-between items-center active:scale-98 shadow-sm"
                          >
                            <div className="flex-1 pr-2">
                              <span className="text-[9px] bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Lesson {i+1}</span>
                              <h4 className="text-xs font-extrabold text-neutral-800 mt-1">{l.name}</h4>
                              <p className="text-[10px] text-neutral-400 font-medium leading-tight mt-0.5 truncate">{l.desc}</p>
                            </div>
                            <Play className="w-3.5 h-3.5 text-neutral-400 fill-neutral-400 flex-shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  // Active Lesson Tracker
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-neutral-100 pb-2">
                      <div className="flex items-center space-x-1.5">
                        <Award className="w-4 h-4 text-purple-600" />
                        <h4 className="text-xs font-bold text-neutral-800 truncate max-w-[150px]">{currentLesson.name}</h4>
                      </div>
                      <button onClick={exitLesson} className="text-neutral-400 hover:text-neutral-600 cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {!showCompletion ? (
                      <div className="space-y-4">
                        <p className="text-[11px] text-neutral-500 font-medium leading-relaxed bg-neutral-50 p-2.5 rounded-xl border border-neutral-100">{currentLesson.desc}</p>

                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                            <span>Sequence Note Progression</span>
                            <span>{lessonIndex} / {currentLesson.notes.length}</span>
                          </div>
                          
                          {/* Note visualizer cards */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {currentLesson.notes.map((note, idx) => {
                              const isCompleted = idx < lessonIndex;
                              const isActive = idx === lessonIndex;

                              return (
                                <div 
                                  key={idx}
                                  className={`w-9 h-11 rounded-xl flex flex-col items-center justify-center border font-bold text-[10px] uppercase transition-all duration-200 ${
                                    isCompleted 
                                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                                      : isActive 
                                        ? 'bg-purple-600 border-purple-600 text-white shadow-md'
                                        : 'bg-white/80 border-neutral-200/50 text-neutral-600'
                                  }`}
                                >
                                  <span>{note}</span>
                                  <span className={`text-[8px] mt-0.5 ${isCompleted || isActive ? 'text-white/80' : 'text-neutral-400'}`}>
                                    {currentLesson.keys[idx]}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="bg-purple-50 p-3 rounded-2xl border border-purple-100 flex items-center space-x-2.5">
                          <Sparkles className="w-5 h-5 text-purple-600 animate-spin" />
                          <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">Active Instruction</p>
                            <p className="text-xs font-bold text-neutral-700 mt-0.5">
                              Press key <span className="px-1.5 py-0.5 bg-white border border-purple-200 rounded font-black text-purple-700 text-xs shadow-sm">{currentLesson.keys[lessonIndex]}</span> on your keyboard to play <span className="font-extrabold text-neutral-800">{currentLesson.notes[lessonIndex]}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // Completion Card
                      <div className="text-center py-4 space-y-4 animate-float-gentle">
                        <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto shadow-inner shadow-emerald-500/10">
                          <CheckCircle className="w-8 h-8 text-emerald-600" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-sm font-black text-neutral-800">Lesson Complete!</h3>
                          <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Phenomenal Job</p>
                        </div>
                        <button
                          onClick={exitLesson}
                          className="w-full py-2.5 px-4 bg-neutral-800 hover:bg-neutral-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer transition-all active:scale-98"
                        >
                          Next Lesson
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* How to Play Card */}
            {activeTab === 'play' && (
              <div className="w-48 glass-panel p-4 rounded-2xl shadow-sm text-center flex flex-col items-center space-y-3">
                <h4 className="text-[9px] font-extrabold uppercase tracking-widest text-neutral-400">How to Play</h4>
                <p className="text-[10px] text-neutral-500 leading-normal font-medium">
                  {focusedInstrument 
                    ? `Press the keyboard keys shown in the ${activeMeta?.name} view.`
                    : "Click on any instrument to play or zoom in."}
                </p>
                <div className="w-12 h-10 border border-neutral-300/50 rounded-lg flex items-center justify-center bg-white/60">
                  <span className="text-xs font-bold text-neutral-500 font-mono">🎹</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ================= BOTTOM PANEL: PREVIEWS GRID CARD BOARD ================= */}
        {!focusedInstrument && (
          <div className="w-full flex space-x-4 items-end pointer-events-auto mt-4 overflow-x-auto pb-1 max-h-[22vh]">
            
            {/* Grid of Preview Cards */}
            <div className="flex space-x-3.5">
              {INSTRUMENTS_META.map(item => (
                <div 
                  key={item.id}
                  className="w-40 bg-white/60 backdrop-blur-md border border-white/50 p-3 rounded-2xl flex flex-col justify-between hover:bg-white/80 transition-all duration-200 shadow-sm group hover:-translate-y-1 h-32"
                >
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${item.color}`} />
                      <h4 className="text-xs font-black text-neutral-800 tracking-tight">{item.name}</h4>
                    </div>
                    <p className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider mt-1">{item.keys}</p>
                  </div>
                  
                  <button
                    onClick={() => setFocusedInstrument(item.id)}
                    className="w-full py-1.5 bg-neutral-800 hover:bg-neutral-900 text-white rounded-xl text-[10px] font-bold tracking-wider uppercase shadow-md cursor-pointer transition-all active:scale-95 text-center mt-2"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>

            {/* "Create Your Music" Banner */}
            <div className="flex-1 min-w-[280px] bg-gradient-to-r from-purple-950 via-indigo-950 to-neutral-900 border border-purple-800/20 p-4 rounded-3xl flex flex-col justify-between shadow-md h-32 relative overflow-hidden group">
              <div className="absolute right-0 top-0 bottom-0 opacity-20 pointer-events-none flex items-center justify-center pr-6">
                <span className="text-7xl">🎵</span>
              </div>
              
              <div>
                <div className="flex items-center space-x-1.5">
                  <Sparkles className="w-4.5 h-4.5 text-purple-400 animate-spin" />
                  <h4 className="text-xs font-extrabold text-purple-300 uppercase tracking-widest">Create Your Music</h4>
                </div>
                <h3 className="text-sm font-black text-white mt-1">Explore • Play • Inspire</h3>
              </div>

              {/* Glowing Waveform Animation */}
              <div className="flex items-end space-x-1 h-8 pt-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(bar => {
                  const animHeight = 4 + Math.random() * 20;
                  return (
                    <div 
                      key={bar} 
                      className="w-1.5 bg-gradient-to-t from-purple-500 to-pink-500 rounded-full transition-all duration-300 animate-bounce"
                      style={{ 
                        height: `${animHeight}px`,
                        animationDelay: `${bar * 0.1}s`,
                        animationDuration: '1.2s'
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
