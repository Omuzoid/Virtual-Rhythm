import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import * as Tone from 'tone';

const AudioContext = createContext(null);

export const AudioProvider = ({ children }) => {
  const [isAudioReady, setIsAudioReady] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState(null);
  
  // Volume levels (0 to 1) for all 10 instruments
  const [masterVolume, setMasterVolume] = useState(0.8);
  const [pianoVolume, setPianoVolume] = useState(0.9);
  const [drumVolume, setDrumVolume] = useState(0.8);
  const [guitarVolume, setGuitarVolume] = useState(0.85);
  const [saxVolume, setSaxVolume] = useState(0.8);
  const [fluteVolume, setFluteVolume] = useState(0.8);
  const [violinVolume, setViolinVolume] = useState(0.75);
  const [marimbaVolume, setMarimbaVolume] = useState(0.8);
  const [clarinetVolume, setClarinetVolume] = useState(0.8);
  const [trumpetVolume, setTrumpetVolume] = useState(0.75);
  const [celloVolume, setCelloVolume] = useState(0.8);
  const [synthVolume, setSynthVolume] = useState(0.7); // (Kept for backdrop decorative synth)

  // Effect parameters
  const [reverbWet, setReverbWet] = useState(0.35);
  const [delayWet, setDelayWet] = useState(0.2);
  const [synthCutoff, setSynthCutoff] = useState(1200); 
  const [synthResonance, setSynthResonance] = useState(2);

  // Settings visual enhancements & themes
  const [visualTheme, setVisualTheme] = useState('warm'); // 'warm' | 'cyber' | 'sunset'
  const [graphicsQuality, setGraphicsQuality] = useState('ultra'); // 'ultra' | 'high' | 'performance'

  // Tone.js nodes refs for all 10 instruments
  const masterVolumeNode = useRef(null);
  const pianoSampler = useRef(null);
  const drumSampler = useRef(null);
  const guitarSampler = useRef(null);
  const saxSampler = useRef(null);
  const fluteSampler = useRef(null);
  const violinSampler = useRef(null);
  const marimbaSampler = useRef(null);
  const clarinetSampler = useRef(null);
  const trumpetSampler = useRef(null);
  const celloSampler = useRef(null);
  const synthesizer = useRef(null);
  const synthFilter = useRef(null);
  const delayNode = useRef(null);
  const reverbNode = useRef(null);
  
  // Recording nodes
  const recordingDest = useRef(null);
  const mediaRecorder = useRef(null);
  const recordedChunks = useRef([]);
  const recordingTimer = useRef(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  // Initialize Audio
  const initAudio = async () => {
    if (hasStarted) return;
    setHasStarted(true);
    
    try {
      // Start audio context (browser requirement)
      await Tone.start();
      console.log("Audio Context Started");
      
      // Create master volume node
      masterVolumeNode.current = new Tone.Volume(Tone.gainToDb(masterVolume)).toDestination();
      
      // Setup Recording Destination
      recordingDest.current = Tone.getContext().rawContext.createMediaStreamDestination();
      // Connect master volume to recording destination too, so we record everything
      masterVolumeNode.current.connect(recordingDest.current);

      // Create global reverb and delay
      reverbNode.current = new Tone.Reverb({
        decay: 2.5,
        preDelay: 0.05,
        wet: reverbWet
      });
      
      delayNode.current = new Tone.FeedbackDelay({
        delayTime: "4n",
        feedback: 0.35,
        wet: delayWet
      });

      // Chain effects: Instrument -> Delay -> Reverb -> Master
      reverbNode.current.connect(masterVolumeNode.current);
      delayNode.current.connect(reverbNode.current);

      // Resilience Timeout: Force load after 8 seconds so user is never stuck
      const forceLoadTimeout = setTimeout(() => {
        console.warn("Audio loading taking too long. Forcing entry.");
        setIsAudioReady(true);
        setLoadingProgress(100);
      }, 8000);

      // Track asset loading progress across all 10 samplers
      let assetsLoaded = {
        piano: false,
        drums: false,
        guitar: false,
        sax: false,
        flute: false,
        violin: false,
        marimba: false,
        clarinet: false,
        trumpet: false,
        cello: false
      };

      const updateProgress = () => {
        const keys = Object.keys(assetsLoaded);
        const loadedCount = keys.filter(k => assetsLoaded[k]).length;
        const progress = Math.round((loadedCount / keys.length) * 100);
        setLoadingProgress(progress);
        if (loadedCount >= keys.length) {
          clearTimeout(forceLoadTimeout);
          setIsAudioReady(true);
        }
      };

      // 1. Piano Sampler: Salamander Steinway Grand
      pianoSampler.current = new Tone.Sampler({
        urls: {
          "A0": "A0.mp3", "C1": "C1.mp3", "D#1": "Ds1.mp3", "F#1": "Fs1.mp3",
          "A1": "A1.mp3", "C2": "C2.mp3", "D#2": "Ds2.mp3", "F#2": "Fs2.mp3",
          "A2": "A2.mp3", "C3": "C3.mp3", "D#3": "Ds3.mp3", "F#3": "Fs3.mp3",
          "A3": "A3.mp3", "C4": "C4.mp3", "D#4": "Ds4.mp3", "F#4": "Fs4.mp3",
          "A4": "A4.mp3", "C5": "C5.mp3", "D#5": "Ds5.mp3", "F#5": "Fs5.mp3",
          "A5": "A5.mp3", "C6": "C6.mp3", "D#6": "Ds6.mp3", "F#6": "Fs6.mp3",
          "A6": "A6.mp3", "C7": "C7.mp3", "D#7": "Ds7.mp3", "F#7": "Fs7.mp3",
          "A7": "A7.mp3", "C8": "C8.mp3"
        },
        baseUrl: "https://tonejs.github.io/audio/salamander/",
        onload: () => {
          console.log("Piano Sampler Loaded");
          assetsLoaded.piano = true;
          updateProgress();
        },
        onerror: (err) => {
          console.error("Piano load error", err);
          assetsLoaded.piano = true;
          updateProgress();
        }
      });
      const pianoVolNode = new Tone.Volume(Tone.gainToDb(pianoVolume));
      pianoSampler.current.chain(pianoVolNode, delayNode.current);
      pianoSampler.current.pianoVol = pianoVolNode;

      // 2. Drum Kit Sampler: Roland CR-78
      drumSampler.current = new Tone.Sampler({
        urls: {
          "C1": "kick.mp3",
          "D1": "snare.mp3",
          "E1": "hihat.mp3",
          "F1": "hihat.mp3",
          "G1": "tom1.mp3",
          "A1": "tom2.mp3",
          "B1": "tom3.mp3",
          "C2": "metallic.mp3",
          "D2": "cowbell.mp3"
        },
        baseUrl: "https://tonejs.github.io/audio/drum-samples/CR78/",
        onload: () => {
          console.log("Drum Sampler Loaded");
          assetsLoaded.drums = true;
          updateProgress();
        },
        onerror: (err) => {
          console.error("Drum load error", err);
          assetsLoaded.drums = true;
          updateProgress();
        }
      });
      const drumVolNode = new Tone.Volume(Tone.gainToDb(drumVolume));
      drumSampler.current.chain(drumVolNode, masterVolumeNode.current);
      drumSampler.current.drumVol = drumVolNode;

      // 3. Acoustic Guitar Sampler
      guitarSampler.current = new Tone.Sampler({
        urls: {
          "E2": "E2.mp3", "G2": "G2.mp3", "A2": "A2.mp3", "C3": "C3.mp3",
          "D3": "D3.mp3", "E3": "E3.mp3", "G3": "G3.mp3", "A3": "A3.mp3",
          "C4": "C4.mp3", "D4": "D4.mp3", "E4": "E4.mp3", "G4": "G4.mp3",
          "A4": "A4.mp3", "C5": "C5.mp3"
        },
        baseUrl: "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/guitar-acoustic/",
        onload: () => {
          console.log("Guitar Sampler Loaded");
          assetsLoaded.guitar = true;
          updateProgress();
        },
        onerror: (err) => {
          console.error("Guitar load error", err);
          assetsLoaded.guitar = true;
          updateProgress();
        }
      });
      const guitarVolNode = new Tone.Volume(Tone.gainToDb(guitarVolume));
      guitarSampler.current.chain(guitarVolNode, delayNode.current);
      guitarSampler.current.guitarVol = guitarVolNode;

      // 4. Saxophone Sampler
      saxSampler.current = new Tone.Sampler({
        urls: {
          "E3": "E3.mp3", "G3": "G3.mp3", "A#3": "As3.mp3", "C4": "C4.mp3",
          "E4": "E4.mp3", "G4": "G4.mp3", "A4": "A4.mp3", "C5": "C5.mp3",
          "D5": "D5.mp3", "F5": "F5.mp3", "A5": "A5.mp3"
        },
        baseUrl: "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/saxophone/",
        onload: () => {
          console.log("Saxophone Sampler Loaded");
          assetsLoaded.sax = true;
          updateProgress();
        },
        onerror: (err) => {
          console.error("Sax load error", err);
          assetsLoaded.sax = true;
          updateProgress();
        }
      });
      const saxVolNode = new Tone.Volume(Tone.gainToDb(saxVolume));
      saxSampler.current.chain(saxVolNode, delayNode.current);
      saxSampler.current.saxVol = saxVolNode;

      // 5. Flute Sampler
      fluteSampler.current = new Tone.Sampler({
        urls: {
          "C4": "C4.mp3", "E4": "E4.mp3", "A4": "A4.mp3", "C5": "C5.mp3",
          "E5": "E5.mp3", "A5": "A5.mp3", "C6": "C6.mp3", "E6": "E6.mp3",
          "A6": "A6.mp3", "C7": "C7.mp3"
        },
        baseUrl: "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/flute/",
        onload: () => {
          console.log("Flute Sampler Loaded");
          assetsLoaded.flute = true;
          updateProgress();
        },
        onerror: (err) => {
          console.error("Flute load error", err);
          assetsLoaded.flute = true;
          updateProgress();
        }
      });
      const fluteVolNode = new Tone.Volume(Tone.gainToDb(fluteVolume));
      fluteSampler.current.chain(fluteVolNode, delayNode.current);
      fluteSampler.current.fluteVol = fluteVolNode;

      // 6. Violin Sampler
      violinSampler.current = new Tone.Sampler({
        urls: {
          "A3": "A3.mp3", "C4": "C4.mp3", "E4": "E4.mp3", "G4": "G4.mp3",
          "A4": "A4.mp3", "C5": "C5.mp3", "E5": "E5.mp3", "G5": "G5.mp3",
          "A5": "A5.mp3", "C6": "C6.mp3", "E6": "E6.mp3", "G6": "G6.mp3",
          "A6": "A6.mp3", "C7": "C7.mp3"
        },
        baseUrl: "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/violin/",
        onload: () => {
          console.log("Violin Sampler Loaded");
          assetsLoaded.violin = true;
          updateProgress();
        },
        onerror: (err) => {
          console.error("Violin load error", err);
          assetsLoaded.violin = true;
          updateProgress();
        }
      });
      const violinVolNode = new Tone.Volume(Tone.gainToDb(violinVolume));
      violinSampler.current.chain(violinVolNode, delayNode.current);
      violinSampler.current.violinVol = violinVolNode;

      // 7. Marimba Sampler (using Xylophone)
      marimbaSampler.current = new Tone.Sampler({
        urls: {
          "G4": "G4.mp3", "C5": "C5.mp3", "G5": "G5.mp3", "C6": "C6.mp3",
          "G6": "G6.mp3", "C7": "C7.mp3", "G7": "G7.mp3", "C8": "C8.mp3"
        },
        baseUrl: "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/xylophone/",
        onload: () => {
          console.log("Marimba Sampler Loaded");
          assetsLoaded.marimba = true;
          updateProgress();
        },
        onerror: (err) => {
          console.error("Marimba load error", err);
          assetsLoaded.marimba = true;
          updateProgress();
        }
      });
      const marimbaVolNode = new Tone.Volume(Tone.gainToDb(marimbaVolume));
      marimbaSampler.current.chain(marimbaVolNode, delayNode.current);
      marimbaSampler.current.marimbaVol = marimbaVolNode;

      // 8. Clarinet Sampler
      clarinetSampler.current = new Tone.Sampler({
        urls: {
          "D3": "D3.mp3", "F3": "F3.mp3", "D4": "D4.mp3", "F4": "F4.mp3",
          "A#4": "As4.mp3", "D5": "D5.mp3", "F5": "F5.mp3", "A#5": "As5.mp3",
          "D6": "D6.mp3"
        },
        baseUrl: "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/clarinet/",
        onload: () => {
          console.log("Clarinet Sampler Loaded");
          assetsLoaded.clarinet = true;
          updateProgress();
        },
        onerror: (err) => {
          console.error("Clarinet load error", err);
          assetsLoaded.clarinet = true;
          updateProgress();
        }
      });
      const clarinetVolNode = new Tone.Volume(Tone.gainToDb(clarinetVolume));
      clarinetSampler.current.chain(clarinetVolNode, delayNode.current);
      clarinetSampler.current.clarinetVol = clarinetVolNode;

      // 9. Trumpet Sampler
      trumpetSampler.current = new Tone.Sampler({
        urls: {
          "F3": "F3.mp3", "A3": "A3.mp3", "C4": "C4.mp3", "F4": "F4.mp3",
          "A#4": "As4.mp3", "D5": "D5.mp3", "F5": "F5.mp3", "A5": "A5.mp3",
          "C6": "C6.mp3"
        },
        baseUrl: "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/trumpet/",
        onload: () => {
          console.log("Trumpet Sampler Loaded");
          assetsLoaded.trumpet = true;
          updateProgress();
        },
        onerror: (err) => {
          console.error("Trumpet load error", err);
          assetsLoaded.trumpet = true;
          updateProgress();
        }
      });
      const trumpetVolNode = new Tone.Volume(Tone.gainToDb(trumpetVolume));
      trumpetSampler.current.chain(trumpetVolNode, delayNode.current);
      trumpetSampler.current.trumpetVol = trumpetVolNode;

      // 10. Cello Sampler
      celloSampler.current = new Tone.Sampler({
        urls: {
          "C2": "C2.mp3", "E2": "E2.mp3", "G2": "G2.mp3", "C3": "C3.mp3",
          "E3": "E3.mp3", "G3": "G3.mp3", "C4": "C4.mp3", "E4": "E4.mp3",
          "G4": "G4.mp3", "C5": "C5.mp3"
        },
        baseUrl: "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/cello/",
        onload: () => {
          console.log("Cello Sampler Loaded");
          assetsLoaded.cello = true;
          updateProgress();
        },
        onerror: (err) => {
          console.error("Cello load error", err);
          assetsLoaded.cello = true;
          updateProgress();
        }
      });
      const celloVolNode = new Tone.Volume(Tone.gainToDb(celloVolume));
      celloSampler.current.chain(celloVolNode, delayNode.current);
      celloSampler.current.celloVol = celloVolNode;

      // Synthesizer setup (kept for table background decoration)
      synthFilter.current = new Tone.Filter({
        frequency: synthCutoff,
        type: "lowpass",
        Q: synthResonance
      });
      synthesizer.current = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "sawtooth" },
        envelope: { attack: 0.04, decay: 0.15, sustain: 0.6, release: 0.8 }
      });
      const synthVolNode = new Tone.Volume(Tone.gainToDb(synthVolume));
      synthesizer.current.chain(synthFilter.current, synthVolNode, delayNode.current);
      synthesizer.current.synthVol = synthVolNode;

    } catch (error) {
      console.error("Audio initialization failed:", error);
      setIsAudioReady(true);
      setLoadingProgress(100);
    }
  };

  // Adjust volumes when states change
  useEffect(() => {
    if (masterVolumeNode.current) {
      masterVolumeNode.current.volume.value = Tone.gainToDb(masterVolume);
    }
  }, [masterVolume]);

  useEffect(() => {
    if (pianoSampler.current && pianoSampler.current.pianoVol) {
      pianoSampler.current.pianoVol.volume.value = Tone.gainToDb(pianoVolume);
    }
  }, [pianoVolume]);

  useEffect(() => {
    if (drumSampler.current && drumSampler.current.drumVol) {
      drumSampler.current.drumVol.volume.value = Tone.gainToDb(drumVolume);
    }
  }, [drumVolume]);

  useEffect(() => {
    if (guitarSampler.current && guitarSampler.current.guitarVol) {
      guitarSampler.current.guitarVol.volume.value = Tone.gainToDb(guitarVolume);
    }
  }, [guitarVolume]);

  useEffect(() => {
    if (saxSampler.current && saxSampler.current.saxVol) {
      saxSampler.current.saxVol.volume.value = Tone.gainToDb(saxVolume);
    }
  }, [saxVolume]);

  useEffect(() => {
    if (fluteSampler.current && fluteSampler.current.fluteVol) {
      fluteSampler.current.fluteVol.volume.value = Tone.gainToDb(fluteVolume);
    }
  }, [fluteVolume]);

  useEffect(() => {
    if (violinSampler.current && violinSampler.current.violinVol) {
      violinSampler.current.violinVol.volume.value = Tone.gainToDb(violinVolume);
    }
  }, [violinVolume]);

  useEffect(() => {
    if (marimbaSampler.current && marimbaSampler.current.marimbaVol) {
      marimbaSampler.current.marimbaVol.volume.value = Tone.gainToDb(marimbaVolume);
    }
  }, [marimbaVolume]);

  useEffect(() => {
    if (clarinetSampler.current && clarinetSampler.current.clarinetVol) {
      clarinetSampler.current.clarinetVol.volume.value = Tone.gainToDb(clarinetVolume);
    }
  }, [clarinetVolume]);

  useEffect(() => {
    if (trumpetSampler.current && trumpetSampler.current.trumpetVol) {
      trumpetSampler.current.trumpetVol.volume.value = Tone.gainToDb(trumpetVolume);
    }
  }, [trumpetVolume]);

  useEffect(() => {
    if (celloSampler.current && celloSampler.current.celloVol) {
      celloSampler.current.celloVol.volume.value = Tone.gainToDb(celloVolume);
    }
  }, [celloVolume]);

  useEffect(() => {
    if (synthesizer.current && synthesizer.current.synthVol) {
      synthesizer.current.synthVol.volume.value = Tone.gainToDb(synthVolume);
    }
  }, [synthVolume]);

  // Adjust effects parameters
  useEffect(() => {
    if (reverbNode.current) reverbNode.current.wet.value = reverbWet;
  }, [reverbWet]);

  useEffect(() => {
    if (delayNode.current) delayNode.current.wet.value = delayWet;
  }, [delayWet]);

  useEffect(() => {
    if (synthFilter.current) {
      synthFilter.current.frequency.value = synthCutoff;
      synthFilter.current.Q.value = synthResonance;
    }
  }, [synthCutoff, synthResonance]);

  // Play Triggers for all instruments
  const playPianoNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !pianoSampler.current) return;
    try { pianoSampler.current.triggerAttackRelease(note, "2n", time); } catch (e) { console.error(e); }
  };

  const playDrumHit = (drumType, time = Tone.now()) => {
    if (!isAudioReady || !drumSampler.current) return;
    const drumNotes = {
      kick: "C1", snare: "D1", hihat: "E1", openhat: "F1",
      tom1: "G1", tom2: "A1", tom3: "B1", crash: "C2", ride: "D2"
    };
    const note = drumNotes[drumType] || "C1";
    try { drumSampler.current.triggerAttackRelease(note, "8n", time); } catch (e) { console.error(e); }
  };

  const playGuitarNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !guitarSampler.current) return;
    try { guitarSampler.current.triggerAttackRelease(note, "2n", time); } catch (e) { console.error(e); }
  };

  const playSaxNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !saxSampler.current) return;
    try { saxSampler.current.triggerAttackRelease(note, "2n", time); } catch (e) { console.error(e); }
  };

  const playFluteNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !fluteSampler.current) return;
    try { fluteSampler.current.triggerAttackRelease(note, "2n", time); } catch (e) { console.error(e); }
  };

  const playViolinNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !violinSampler.current) return;
    try { violinSampler.current.triggerAttackRelease(note, "3n", time); } catch (e) { console.error(e); }
  };

  const playMarimbaNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !marimbaSampler.current) return;
    try { marimbaSampler.current.triggerAttackRelease(note, "4n", time); } catch (e) { console.error(e); }
  };

  const playClarinetNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !clarinetSampler.current) return;
    try { clarinetSampler.current.triggerAttackRelease(note, "2n", time); } catch (e) { console.error(e); }
  };

  const playTrumpetNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !trumpetSampler.current) return;
    try { trumpetSampler.current.triggerAttackRelease(note, "2n", time); } catch (e) { console.error(e); }
  };

  const playCelloNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !celloSampler.current) return;
    try { celloSampler.current.triggerAttackRelease(note, "2n", time); } catch (e) { console.error(e); }
  };

  const playSynthNote = (note, duration = "4n", time = Tone.now()) => {
    if (!isAudioReady || !synthesizer.current) return;
    try { synthesizer.current.triggerAttackRelease(note, duration, time); } catch (e) { console.error(e); }
  };

  const startSynthNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !synthesizer.current) return;
    try { synthesizer.current.triggerAttack(note, time); } catch (e) { console.error(e); }
  };

  const stopSynthNote = (note, time = Tone.now()) => {
    if (!isAudioReady || !synthesizer.current) return;
    try { synthesizer.current.triggerRelease(note, time); } catch (e) { console.error(e); }
  };

  // Recording controls
  const startRecording = () => {
    if (!isAudioReady || isRecording) return;
    
    setRecordedUrl(null);
    recordedChunks.current = [];
    setRecordingSeconds(0);

    const stream = recordingDest.current.stream;
    const options = { mimeType: 'audio/webm;codecs=opus' };
    let recorder;
    try {
      recorder = new MediaRecorder(stream, options);
    } catch (e) {
      recorder = new MediaRecorder(stream);
    }

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        recordedChunks.current.push(e.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(recordedChunks.current, { type: 'audio/webm' });
      const url = URL.createObjectURL(blob);
      setRecordedUrl(url);
      setIsRecording(false);
      if (recordingTimer.current) clearInterval(recordingTimer.current);
    };

    recorder.start(100);
    mediaRecorder.current = recorder;
    setIsRecording(true);

    recordingTimer.current = setInterval(() => {
      setRecordingSeconds(prev => prev + 1);
    }, 1000);
  };

  const stopRecording = () => {
    if (!isRecording || !mediaRecorder.current) return;
    mediaRecorder.current.stop();
    if (recordingTimer.current) {
      clearInterval(recordingTimer.current);
      recordingTimer.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (recordingTimer.current) clearInterval(recordingTimer.current);
    };
  }, []);

  return (
    <AudioContext.Provider
      value={{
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
        synthVolume, setSynthVolume,

        // Settings visual enhancements & themes
        visualTheme, setVisualTheme,
        graphicsQuality, setGraphicsQuality,

        // Effects
        reverbWet, setReverbWet,
        delayWet, setDelayWet,
        synthCutoff, setSynthCutoff,
        synthResonance, setSynthResonance,

        // Play Methods
        playPianoNote,
        playDrumHit,
        playGuitarNote,
        playSaxNote,
        playFluteNote,
        playViolinNote,
        playMarimbaNote,
        playClarinetNote,
        playTrumpetNote,
        playCelloNote,
        playSynthNote,
        startSynthNote,
        stopSynthNote,

        // Recording
        isRecording,
        recordingSeconds,
        recordedUrl,
        startRecording,
        stopRecording
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used within an AudioProvider");
  }
  return context;
};
