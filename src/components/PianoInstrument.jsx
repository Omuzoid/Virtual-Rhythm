import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const WHITE_KEYS = [
  { note: 'C4', key: 'a', label: 'A', displayNote: 'C4' },
  { note: 'D4', key: 's', label: 'S', displayNote: 'D4' },
  { note: 'E4', key: 'd', label: 'D', displayNote: 'E4' },
  { note: 'F4', key: 'f', label: 'F', displayNote: 'F4' },
  { note: 'G4', key: 'g', label: 'G', displayNote: 'G4' },
  { note: 'A4', key: 'h', label: 'H', displayNote: 'A4' },
  { note: 'B4', key: 'j', label: 'J', displayNote: 'B4' },
  { note: 'C5', key: 'k', label: 'K', displayNote: 'C5' }
];

const BLACK_KEYS = [
  { note: 'C#4', key: 'w', label: 'W', offset: 0.5 },
  { note: 'D#4', key: 'e', label: 'E', offset: 1.5 },
  { note: 'F#4', key: 't', label: 'T', offset: 3.5 },
  { note: 'G#4', key: 'y', label: 'Y', offset: 4.5 },
  { note: 'A#4', key: 'u', label: 'U', offset: 5.5 }
];

export const PianoInstrument = ({ 
  isFocused, 
  onFocus, 
  activeTutorialNote, 
  onPlayNote, 
  playPianoNote, 
  theme, 
  quality,
  woodTexture,
  darkWoodTexture
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const pianoGroup = useRef();
  const keyRefs = useRef({});

  const isUltra = quality === 'ultra';
  const isPerformance = quality === 'performance';

  useEffect(() => {
    if (!isFocused) {
      setActiveKeys(new Set());
    }
  }, [isFocused]);

  useEffect(() => {
    if (!isFocused) return;

    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const pressedKey = e.key.toLowerCase();
      const keyObj = [...WHITE_KEYS, ...BLACK_KEYS].find(k => k.key === pressedKey);
      if (keyObj) {
        setActiveKeys(prev => new Set(prev).add(keyObj.note));
        playPianoNote(keyObj.note);
        if (onPlayNote) onPlayNote(keyObj.note);
      }
    };

    const handleKeyUp = (e) => {
      const releasedKey = e.key.toLowerCase();
      const keyObj = [...WHITE_KEYS, ...BLACK_KEYS].find(k => k.key === releasedKey);
      if (keyObj) {
        setActiveKeys(prev => {
          const next = new Set(prev);
          next.delete(keyObj.note);
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isFocused, playPianoNote, onPlayNote]);

  const handleKeyTrigger = (note) => {
    if (!isFocused) return;
    setActiveKeys(prev => new Set(prev).add(note));
    playPianoNote(note);
    if (onPlayNote) onPlayNote(note);

    setTimeout(() => {
      setActiveKeys(prev => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      });
    }, 200);
  };

  useFrame((state, delta) => {
    // White keys
    WHITE_KEYS.forEach(k => {
      const mesh = keyRefs.current[k.note];
      if (mesh) {
        const targetRot = activeKeys.has(k.note) ? 0.05 : 0;
        mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, targetRot, 15 * delta);
        
        const targetY = activeKeys.has(k.note) ? -0.05 : 0;
        mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetY, 15 * delta);
      }
    });

    // Black keys
    BLACK_KEYS.forEach(k => {
      const mesh = keyRefs.current[k.note];
      if (mesh) {
        const targetRot = activeKeys.has(k.note) ? 0.04 : 0;
        mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, targetRot, 15 * delta);

        const targetY = activeKeys.has(k.note) ? 0.07 : 0.12;
        mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetY, 15 * delta);
      }
    });

    if (!isFocused && pianoGroup.current) {
      pianoGroup.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.5) * 0.02;
    } else if (pianoGroup.current) {
      pianoGroup.current.position.y = THREE.MathUtils.lerp(pianoGroup.current.position.y, 0, 10 * delta);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && !isFocused ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, isFocused]);

  const whiteKeyWidth = 0.28;
  const whiteKeyHeight = 0.15;
  const whiteKeyDepth = 1.2;
  const spacing = 0.3;

  const blackKeyWidth = 0.16;
  const blackKeyHeight = 0.12;
  const blackKeyDepth = 0.75;

  // Active theme settings
  const shellColor = theme === 'cyber' ? '#0F172A' : '#0B0B0C';
  const highlightColor = theme === 'cyber' ? '#FF00FF' : theme === 'sunset' ? '#FF4500' : '#9933FF';

  return (
    <group 
      ref={pianoGroup} 
      onClick={(e) => {
        e.stopPropagation();
        if (!isFocused) onFocus();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* 1. Grand Piano Body & Shell */}
      <group>
        {/* Main casing */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0.7, 0.4, -0.8]}>
          <boxGeometry args={[2.8, 0.6, 2]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              color={shellColor} 
              roughness={0.06} 
              metalness={0.92}
              clearcoat={1.0}
              clearcoatRoughness={0.05}
              reflectivity={0.9}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          ) : (
            <meshStandardMaterial 
              color={shellColor} 
              roughness={0.15} 
              metalness={0.9}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          )}
        </mesh>

        {/* Tail curve back */}
        <mesh castShadow={!isPerformance} position={[1.4, 0.4, -2]}>
          <cylinderGeometry args={[0.7, 0.7, 0.6, 16]} />
          {isUltra ? (
            <meshPhysicalMaterial color={shellColor} roughness={0.06} metalness={0.92} clearcoat={1.0} clearcoatRoughness={0.05} />
          ) : (
            <meshStandardMaterial color={shellColor} roughness={0.15} metalness={0.9} />
          )}
        </mesh>

        {/* Golden interior harp plate */}
        <mesh position={[0.7, 0.66, -1.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.2, 1.4]} />
          {isUltra ? (
            <meshPhysicalMaterial color="#D4AF37" metalness={1.0} roughness={0.12} clearcoat={0.6} />
          ) : (
            <meshStandardMaterial color="#D4AF37" metalness={0.8} roughness={0.25} />
          )}
        </mesh>

        {/* Open Lid */}
        <mesh castShadow={!isPerformance} position={[1.5, 1.2, -0.8]} rotation={[0, 0, -0.4]}>
          <boxGeometry args={[2.5, 0.05, 1.8]} />
          {isUltra ? (
            <meshPhysicalMaterial color="#1A1A1C" roughness={0.06} metalness={0.92} clearcoat={1.0} />
          ) : (
            <meshStandardMaterial color="#1A1A1C" roughness={0.1} metalness={0.9} />
          )}
        </mesh>

        {/* Lid Prop Stick */}
        <mesh position={[0.7, 0.9, -0.8]} rotation={[0, 0, 0.35]}>
          <cylinderGeometry args={[0.02, 0.02, 0.7]} />
          <meshStandardMaterial color="#D7C49E" roughness={0.5} />
        </mesh>

        {/* Legs */}
        <mesh castShadow={!isPerformance} position={[-0.5, -0.4, 0.1]}>
          <cylinderGeometry args={[0.12, 0.06, 1.1]} />
          <meshStandardMaterial color={shellColor} roughness={0.15} />
        </mesh>
        <mesh castShadow={!isPerformance} position={[1.9, -0.4, 0.1]}>
          <cylinderGeometry args={[0.12, 0.06, 1.1]} />
          <meshStandardMaterial color={shellColor} roughness={0.15} />
        </mesh>
        <mesh castShadow={!isPerformance} position={[1.4, -0.4, -2.1]}>
          <cylinderGeometry args={[0.1, 0.05, 1.1]} />
          <meshStandardMaterial color={shellColor} roughness={0.15} />
        </mesh>

        {/* Pedals Lyre */}
        <group position={[0.7, -0.5, -0.4]}>
          <mesh>
            <boxGeometry args={[0.15, 0.8, 0.05]} />
            <meshStandardMaterial color={shellColor} />
          </mesh>
          <mesh position={[0, -0.38, 0.15]}>
            <boxGeometry args={[0.22, 0.03, 0.3]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.1} />
          </mesh>
        </group>

        {/* Brand label */}
        <mesh position={[0.7, 0.76, 0.18]}>
          <planeGeometry args={[1.2, 0.12]} />
          <meshStandardMaterial color={shellColor} />
        </mesh>
        <Text
          position={[0.7, 0.76, 0.19]}
          fontSize={0.06}
          color="#D4AF37"
          anchorX="center"
          anchorY="middle"
        >
          STEINWAY & SONS
        </Text>
      </group>

      {/* 2. Keyboard Bed & Keys */}
      <group position={[0, 0.5, 0.4]}>
        {/* Keyboard wood frame bed */}
        <mesh position={[0.72, 0.02, 0]} castShadow={!isPerformance}>
          <boxGeometry args={[whiteKeyWidth * WHITE_KEYS.length + 0.15, 0.25, whiteKeyDepth + 0.1]} />
          <meshStandardMaterial 
            map={!isPerformance ? woodTexture : null}
            color={theme === 'cyber' ? '#1F2937' : '#D7C49E'} 
            roughness={0.5} 
          />
        </mesh>

        {/* White Keys */}
        {WHITE_KEYS.map((k, i) => {
          const xPos = i * spacing;
          const isTutorialNote = activeTutorialNote === k.note;
          const isActive = activeKeys.has(k.note);

          return (
            <group key={k.note} position={[xPos, 0, 0]}>
              <mesh
                ref={el => keyRefs.current[k.note] = el}
                castShadow={!isPerformance}
                receiveShadow={!isPerformance}
                onClick={(e) => {
                  e.stopPropagation();
                  handleKeyTrigger(k.note);
                }}
              >
                <boxGeometry args={[whiteKeyWidth, whiteKeyHeight, whiteKeyDepth]} />
                {isUltra ? (
                  <meshPhysicalMaterial 
                    color={isActive ? "#E8E5DD" : isTutorialNote ? highlightColor : "#FFFFFF"} 
                    roughness={0.04}
                    clearcoat={0.8}
                    emissive={isTutorialNote ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
                    emissiveIntensity={isTutorialNote ? 1.0 : 0}
                  />
                ) : (
                  <meshStandardMaterial 
                    color={isActive ? "#E8E5DD" : isTutorialNote ? highlightColor : "#FFFFFF"} 
                    roughness={0.12}
                    emissive={isTutorialNote ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
                    emissiveIntensity={isTutorialNote ? 1.0 : 0}
                  />
                )}
              </mesh>

              {isFocused && (
                <Text
                  position={[0, 0.08, 0.4]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  fontSize={0.07}
                  color={isTutorialNote ? "#FFFFFF" : "#555555"}
                >
                  {k.label}
                </Text>
              )}
            </group>
          );
        })}

        {/* Black Keys */}
        {BLACK_KEYS.map((k) => {
          const xPos = k.offset * spacing;
          const isTutorialNote = activeTutorialNote === k.note;
          const isActive = activeKeys.has(k.note);

          return (
            <group key={k.note} position={[xPos, 0.12, -0.225]}>
              <mesh
                ref={el => keyRefs.current[k.note] = el}
                castShadow={!isPerformance}
                onClick={(e) => {
                  e.stopPropagation();
                  handleKeyTrigger(k.note);
                }}
              >
                <boxGeometry args={[blackKeyWidth, blackKeyHeight, blackKeyDepth]} />
                {isUltra ? (
                  <meshPhysicalMaterial 
                    color={isActive ? "#424248" : isTutorialNote ? highlightColor : "#151518"} 
                    roughness={0.08}
                    clearcoat={0.7}
                    emissive={isTutorialNote ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
                    emissiveIntensity={isTutorialNote ? 1.0 : 0}
                  />
                ) : (
                  <meshStandardMaterial 
                    color={isActive ? "#424248" : isTutorialNote ? highlightColor : "#151518"} 
                    roughness={0.18}
                    emissive={isTutorialNote ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
                    emissiveIntensity={isTutorialNote ? 1.0 : 0}
                  />
                )}
              </mesh>

              {isFocused && (
                <Text
                  position={[0, 0.07, 0.15]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  fontSize={0.05}
                  color={isTutorialNote ? "#FFFFFF" : "#AAAAAA"}
                >
                  {k.label}
                </Text>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
};
