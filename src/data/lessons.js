export const LESSONS = {
  piano: [
    {
      id: "piano_1",
      name: "Piano Basics: Five Notes",
      desc: "Learn to play the first 5 diatonic notes in C Major: C, D, E, F, G.",
      notes: ["C4", "D4", "E4", "F4", "G4"],
      keys: ["A", "S", "D", "F", "G"]
    },
    {
      id: "piano_2",
      name: "Ode to Joy (Intro)",
      desc: "Play the famous opening motif from Beethoven's Ninth Symphony.",
      notes: ["E4", "E4", "F4", "G4", "G4", "F4", "E4", "D4"],
      keys: ["D", "D", "F", "G", "G", "F", "D", "S"]
    },
    {
      id: "piano_3",
      name: "C Major Arpeggio",
      desc: "Play notes of the C Major chord sequentially up and down.",
      notes: ["C4", "E4", "G4", "C5", "G4", "E4", "C4"],
      keys: ["A", "D", "G", "K", "G", "D", "A"]
    },
    {
      id: "piano_4",
      name: "Jingle Bells",
      desc: "Play the cheerful Christmas theme using repeated notes.",
      notes: ["E4", "E4", "E4", "E4", "E4", "E4", "E4", "G4", "C4", "D4", "E4"],
      keys: ["D", "D", "D", "D", "D", "D", "D", "G", "A", "S", "D"]
    },
    {
      id: "piano_5",
      name: "Scale Master Run",
      desc: "Run up the full diatonic scale from C4 to C5.",
      notes: ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"],
      keys: ["A", "S", "D", "F", "G", "H", "J", "K"]
    },
    {
      id: "piano_6",
      name: "Für Elise (Opening)",
      desc: "Play the hauntingly beautiful theme by Beethoven.",
      notes: ["E4", "D#4", "E4", "D#4", "E4", "B4", "D4", "C4", "A4"],
      keys: ["D", "W", "D", "W", "D", "J", "S", "A", "H"]
    }
  ],
  drum: [
    {
      id: "drum_1",
      name: "Kick & Snare Alternation",
      desc: "Master the fundamental backbeat transition between Kick and Snare.",
      notes: ["kick", "snare", "kick", "snare"],
      keys: ["Z", "X", "Z", "X"]
    },
    {
      id: "drum_2",
      name: "Basic Rock Groove",
      desc: "Establish a standard 4/4 rock beat by layering Hi-hat strikes.",
      notes: ["kick", "hihat", "snare", "hihat"],
      keys: ["Z", "C", "X", "C"]
    },
    {
      id: "drum_3",
      name: "Double Kick Drive",
      desc: "Add a double bass drum kick to syncopate your groove.",
      notes: ["kick", "kick", "hihat", "snare", "hihat"],
      keys: ["Z", "Z", "C", "X", "C"]
    },
    {
      id: "drum_4",
      name: "Drum Fill Frenzy",
      desc: "Practice moving around the tom-toms for a quick fill-in sequence.",
      notes: ["tom1", "tom2", "tom3", "crash"],
      keys: ["B", "N", "M", ","]
    },
    {
      id: "drum_5",
      name: "Half-Time Shuffle",
      desc: "Sync hi-hats, kicks, and snares in a complex triplet feel.",
      notes: ["kick", "hihat", "snare", "kick", "hihat", "crash"],
      keys: ["Z", "C", "X", "Z", "C", ","]
    },
    {
      id: "drum_6",
      name: "Jazz Waltz Beat",
      desc: "Practice a 3/4 jazz rhythm with hi-hat swing and kick.",
      notes: ["kick", "hihat", "hihat", "kick", "hihat", "hihat"],
      keys: ["Z", "C", "C", "Z", "C", "C"]
    }
  ],
  guitar: [
    {
      id: "guitar_1",
      name: "Open Strings Pluck",
      desc: "Familiarize yourself with standard acoustic guitar open notes.",
      notes: ["E2", "A2", "D3", "G3"],
      keys: ["A", "S", "D", "F"]
    },
    {
      id: "guitar_2",
      name: "Guitar G-Run Chord",
      desc: "Pluck notes in a common blue-grass G-major transition pattern.",
      notes: ["G3", "B3", "E4", "B3", "G3"],
      keys: ["F", "G", "H", "G", "F"]
    },
    {
      id: "guitar_3",
      name: "Acoustic Arpeggio",
      desc: "Sweep across strings to play notes in a chord sequence.",
      notes: ["E2", "D3", "G3", "B3", "E4"],
      keys: ["A", "D", "F", "G", "H"]
    },
    {
      id: "guitar_4",
      name: "Spanish Romance",
      desc: "Play a classic acoustic melody using higher strings.",
      notes: ["E4", "E4", "E4", "B3", "G3", "E2"],
      keys: ["H", "H", "H", "G", "F", "A"]
    },
    {
      id: "guitar_5",
      name: "Guitar Scale Steps",
      desc: "Practice walking up the neck through the main note scale.",
      notes: ["E2", "A2", "D3", "G3", "B3", "E4"],
      keys: ["A", "S", "D", "F", "G", "H"]
    },
    {
      id: "guitar_6",
      name: "Stairway Opening",
      desc: "Play the iconic acoustic intro arpeggio.",
      notes: ["A2", "D3", "G3", "B3", "E4", "B3", "G3", "D3"],
      keys: ["S", "D", "F", "G", "H", "G", "F", "D"]
    }
  ],
  sax: [
    {
      id: "sax_1",
      name: "Saxophone Breath",
      desc: "Practice steady blowing through the key note ranges.",
      notes: ["C4", "D4", "E4"],
      keys: ["A", "S", "D"]
    },
    {
      id: "sax_2",
      name: "Smooth Jazz Scale",
      desc: "Play a series of smooth sax notes ascending upwards.",
      notes: ["C4", "D4", "E4", "F4", "G4"],
      keys: ["A", "S", "D", "F", "G"]
    },
    {
      id: "sax_3",
      name: "Sax Triplet Run",
      desc: "Practice faster transitions between key notes.",
      notes: ["E4", "D4", "C4", "E4", "G4"],
      keys: ["D", "S", "A", "D", "G"]
    },
    {
      id: "sax_4",
      name: "Brass Melody Line",
      desc: "Play a beautiful saxophone horn line melody.",
      notes: ["G4", "E4", "F4", "D4", "C4"],
      keys: ["G", "D", "F", "S", "A"]
    },
    {
      id: "sax_5",
      name: "Sax Solo Master",
      desc: "An extended brass sequence exploring the whole layout.",
      notes: ["C4", "E4", "G4", "F4", "E4", "D4", "C4"],
      keys: ["A", "D", "G", "F", "D", "S", "A"]
    },
    {
      id: "sax_6",
      name: "Careless Whisper Sax",
      desc: "Play the legendary saxophone intro line.",
      notes: ["D4", "E4", "F4", "E4", "D4", "C4", "D4"],
      keys: ["S", "D", "F", "D", "S", "A", "S"]
    }
  ],
  flute: [
    {
      id: "flute_1",
      name: "Flute First Breath",
      desc: "Breathe life into the silver flute with these high register notes.",
      notes: ["C5", "E5"],
      keys: ["A", "S"]
    },
    {
      id: "flute_2",
      name: "Woodwind Melodics",
      desc: "Ascend up the flute keys to play a bright classical hook.",
      notes: ["C5", "E5", "A5"],
      keys: ["A", "S", "D"]
    },
    {
      id: "flute_3",
      name: "High Sky Run",
      desc: "Explore the highest register notes of the metal flute.",
      notes: ["C5", "E5", "A5", "C6"],
      keys: ["A", "S", "D", "F"]
    },
    {
      id: "flute_4",
      name: "Trill Steps",
      desc: "Alternate rapidly between two neighboring high notes.",
      notes: ["A5", "C6", "A5", "C6", "E5"],
      keys: ["D", "F", "D", "F", "S"]
    },
    {
      id: "flute_5",
      name: "Orchestral Flute Solo",
      desc: "Play an elegant sweeping woodwind theme.",
      notes: ["C5", "A5", "E5", "C6", "A5", "E5"],
      keys: ["A", "D", "S", "F", "D", "S"]
    },
    {
      id: "flute_6",
      name: "Morning Mood Flute",
      desc: "Play the soaring opening theme from Grieg's Peer Gynt.",
      notes: ["E5", "C5", "A5", "C5", "E5", "A5", "E5"],
      keys: ["S", "A", "D", "A", "S", "D", "S"]
    }
  ],
  violin: [
    {
      id: "violin_1",
      name: "Violin Bow Basics",
      desc: "Draw the bow across the open string notes.",
      notes: ["G4", "A4"],
      keys: ["A", "S"]
    },
    {
      id: "violin_2",
      name: "Symphony Strings",
      desc: "Play a classic orchestral crescendo.",
      notes: ["G4", "A4", "C5"],
      keys: ["A", "S", "D"]
    },
    {
      id: "violin_3",
      name: "Concerto Motif",
      desc: "Ascend rapidly through higher scale notes.",
      notes: ["G4", "A4", "C5", "E5"],
      keys: ["A", "S", "D", "F"]
    },
    {
      id: "violin_4",
      name: "String Vibrato",
      desc: "Practice holding and releasing string notes.",
      notes: ["E5", "C5", "A4", "G4"],
      keys: ["F", "D", "S", "A"]
    },
    {
      id: "violin_5",
      name: "Virtuoso Arpeggio",
      desc: "Sweeping bow strokes traversing the violin registers.",
      notes: ["G4", "C5", "E5", "C5", "G4"],
      keys: ["A", "D", "F", "D", "A"]
    },
    {
      id: "violin_6",
      name: "Vivaldi's Spring",
      desc: "Play the famous energetic violin concerto theme.",
      notes: ["E5", "C5", "C5", "C5", "A4", "G4"],
      keys: ["F", "D", "D", "D", "S", "A"]
    }
  ],
  marimba: [
    {
      id: "marimba_1",
      name: "Mallet Strikes",
      desc: "Bounce the soft yarn mallets on the wooden bars.",
      notes: ["C5", "D5", "E5"],
      keys: ["A", "S", "D"]
    },
    {
      id: "marimba_2",
      name: "Resonator Glow",
      desc: "Pluck the diatonic bars to generate long resonance tail notes.",
      notes: ["C5", "D5", "E5", "F5"],
      keys: ["A", "S", "D", "F"]
    },
    {
      id: "marimba_3",
      name: "Marimba Roll",
      desc: "Alternate left and right hands along the bars.",
      notes: ["E5", "F5", "G5", "A5"],
      keys: ["D", "F", "G", "H"]
    },
    {
      id: "marimba_4",
      name: "Wooden Melodics",
      desc: "Play a bouncy, cheerful percussion melody line.",
      notes: ["G5", "E5", "F5", "D5", "C5"],
      keys: ["G", "D", "F", "S", "A"]
    },
    {
      id: "marimba_5",
      name: "Percussion Master",
      desc: "Run up the full range of the marimba keys.",
      notes: ["C5", "D5", "E5", "F5", "G5", "A5"],
      keys: ["A", "S", "D", "F", "G", "H"]
    },
    {
      id: "marimba_6",
      name: "Under the Sea Hook",
      desc: "Play the bouncy Caribbean calypso theme.",
      notes: ["C5", "D5", "E5", "C5", "E5", "C5", "E5"],
      keys: ["A", "S", "D", "A", "D", "A", "D"]
    }
  ],
  clarinet: [
    {
      id: "clarinet_1",
      name: "Clarinet Tone",
      desc: "Practice steady blowing through the clarinet registers.",
      notes: ["D4", "F4"],
      keys: ["A", "S"]
    },
    {
      id: "clarinet_2",
      name: "Woodwind Flow",
      desc: "Practice clean transitions using clarinet keys.",
      notes: ["D4", "F4", "A#4"],
      keys: ["A", "S", "D"]
    },
    {
      id: "clarinet_3",
      name: "Clarinet Scale Steps",
      desc: "Play notes going up into the clarinet's second register.",
      notes: ["D4", "F4", "A#4", "D5"],
      keys: ["A", "S", "D", "F"]
    },
    {
      id: "clarinet_4",
      name: "Serenade Lines",
      desc: "Play a classic warm woodwind serenade.",
      notes: ["D5", "A#4", "F4", "D4"],
      keys: ["F", "D", "S", "A"]
    },
    {
      id: "clarinet_5",
      name: "Orchestral Clarinet Run",
      desc: "Sweeping melody that displays the agility of woodwinds.",
      notes: ["D4", "A#4", "F4", "D5", "A#4"],
      keys: ["A", "D", "S", "F", "D"]
    },
    {
      id: "clarinet_6",
      name: "Rhapsody Glissando",
      desc: "Play the opening scale run of Gershwin's Rhapsody in Blue.",
      notes: ["D4", "F4", "A#4", "D5", "A#4", "F4"],
      keys: ["A", "S", "D", "F", "D", "S"]
    }
  ],
  trumpet: [
    {
      id: "trumpet_1",
      name: "Trumpet Blast",
      desc: "Buzz your lips and blow through the trumpet leadpipe.",
      notes: ["C4", "E4"],
      keys: ["A", "S"]
    },
    {
      id: "trumpet_2",
      name: "Brass Fanfare",
      desc: "Play a simple heraldic brass melody.",
      notes: ["C4", "E4", "G4"],
      keys: ["A", "S", "D"]
    },
    {
      id: "trumpet_3",
      name: "Trumpet Scale Climb",
      desc: "Ascend up the valves into the higher register notes.",
      notes: ["C4", "E4", "G4", "C5"],
      keys: ["A", "S", "D", "F"]
    },
    {
      id: "trumpet_4",
      name: "Cornet Cadence",
      desc: "Practice quick valve movements for a bright cadence.",
      notes: ["C5", "G4", "E4", "C4"],
      keys: ["F", "D", "S", "A"]
    },
    {
      id: "trumpet_5",
      name: "Triumphant March",
      desc: "A bold, sweeping march sequence.",
      notes: ["C4", "G4", "C5", "G4", "E4", "C4"],
      keys: ["A", "D", "F", "D", "S", "A"]
    },
    {
      id: "trumpet_6",
      name: "Military Call",
      desc: "Play a trumpet fanfare call motif.",
      notes: ["C4", "E4", "G4", "C4", "E4", "G4", "C5"],
      keys: ["A", "S", "D", "A", "S", "D", "F"]
    }
  ],
  cello: [
    {
      id: "cello_1",
      name: "Deep Cello Resonance",
      desc: "Experience the warm, low frequencies of the cello body.",
      notes: ["C2", "G2"],
      keys: ["A", "S"]
    },
    {
      id: "cello_2",
      name: "Cello Bassline Flow",
      desc: "Play notes that outline a supportive bass groove.",
      notes: ["C2", "G2", "D3"],
      keys: ["A", "S", "D"]
    },
    {
      id: "cello_3",
      name: "Tenor Transition",
      desc: "Practice climbing up from base registers to middle ranges.",
      notes: ["C2", "G2", "D3", "A3"],
      keys: ["A", "S", "D", "F"]
    },
    {
      id: "cello_4",
      name: "Melancholic Cello Hook",
      desc: "Play a classic warm cello melody that sings.",
      notes: ["E4", "A3", "D3", "G2", "C2"],
      keys: ["G", "F", "D", "S", "A"]
    },
    {
      id: "cello_5",
      name: "Baroque Bass Master",
      desc: "Run up the full cello ranges in a continuous sequence.",
      notes: ["C2", "G2", "D3", "A3", "E4"],
      keys: ["A", "S", "D", "F", "G"]
    },
    {
      id: "cello_6",
      name: "Bach Suite Prelude",
      desc: "Play the iconic opening arpeggio from Bach's Cello Suite No. 1.",
      notes: ["G2", "D3", "A3", "D3", "E4", "D3", "A3", "D3"],
      keys: ["S", "D", "F", "D", "G", "D", "F", "D"]
    }
  ]
};
