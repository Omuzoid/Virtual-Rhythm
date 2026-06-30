import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const VIOLIN_KEYS = [
  { note: 'G4', key: 'a', label: 'A', displayNote: 'G4' },
  { note: 'A4', key: 's', label: 'S', displayNote: 'A4' },
  { note: 'C5', key: 'd', label: 'D', displayNote: 'C5' },
  { note: 'E5', key: 'f', label: 'F', displayNote: 'E5' }
];

export const ViolinInstrument = ({ 
  isFocused, 
  onFocus, 
  activeTutorialNote, 
  onPlayNote, 
  playViolinNote,
  woodTexture,
  darkWoodTexture,
  theme,
  quality
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const violinGroup = useRef();
  const violinBody = useRef();
  const bowRef = useRef();

  const isUltra = quality === 'ultra';
  const isPerformance = quality === 'performance';

  const [bowTime, setBowTime] = useState(0);
  const [vibeAmp, setVibeAmp] = useState(0);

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
      const keyObj = VIOLIN_KEYS.find(k => k.key === pressedKey);
      if (keyObj) {
        handleViolinTrigger(keyObj.note);
      }
    };

    const handleKeyUp = (e) => {
      const pressedKey = e.key.toLowerCase();
      const keyObj = VIOLIN_KEYS.find(k => k.key === pressedKey);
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
  }, [isFocused, activeTutorialNote, onPlayNote, playViolinNote]);

  const handleViolinTrigger = (note) => {
    if (playViolinNote) playViolinNote(note);
    if (onPlayNote) onPlayNote(note);

    setActiveKeys(prev => new Set(prev).add(note));
    setVibeAmp(0.3);
    setBowTime(state => state + 1);

    setTimeout(() => {
      setActiveKeys(prev => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      });
    }, 200);
  };

  useFrame((state, delta) => {
    if (vibeAmp > 0.001) {
      setVibeAmp(prev => prev * Math.exp(-12 * delta));
    } else if (vibeAmp !== 0) {
      setVibeAmp(0);
    }

    if (violinBody.current) {
      const offset = Math.sin(state.clock.getElapsedTime() * 110) * vibeAmp * 0.03;
      violinBody.current.position.x = offset;
    }

    if (bowRef.current) {
      const targetZ = -0.05 + Math.sin(bowTime * Math.PI) * 0.15;
      bowRef.current.position.z = THREE.MathUtils.lerp(bowRef.current.position.z, targetZ, 8 * delta);
    }

    if (!isFocused && violinGroup.current) {
      violinGroup.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.4) * 0.02;
    } else if (violinGroup.current) {
      violinGroup.current.position.y = THREE.MathUtils.lerp(violinGroup.current.position.y, 0, 10 * delta);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && !isFocused ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, isFocused]);

  const woodColor = theme === 'cyber' ? "#311608" : "#8B4513"; 
  const topColor = theme === 'cyber' ? "#6B4B35" : "#CD853F";
  const standColor = "#1a1a1a";
  const highlightColor = theme === 'cyber' ? "#FF00FF" : theme === 'sunset' ? "#FF4500" : "#9933FF";

  return (
    <group
      ref={violinGroup}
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
      {/* 1. Black Violin Stand */}
      <group position={[0, -0.6, 0]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.03, 16]} />
          <meshStandardMaterial color={standColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.45, -0.08]} rotation={[0.08, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.9]} />
          <meshStandardMaterial color={standColor} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.25, 0.05]} rotation={[0.1, 0, 0]}>
          <boxGeometry args={[0.22, 0.03, 0.08]} />
          <meshStandardMaterial color="#222" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.85, -0.04]}>
          <boxGeometry args={[0.08, 0.02, 0.08]} />
          <meshStandardMaterial color="#222" roughness={0.9} />
        </mesh>
      </group>

      {/* 2. Violin Body */}
      <group ref={violinBody} position={[0, 0.06, 0.06]} rotation={[0.08, 0, -0.04]}>
        {/* Lower Bout */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.08, 20]} rotation={[Math.PI / 2, 0, 0]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              map={darkWoodTexture}
              color={woodColor} 
              roughness={0.08}
              clearcoat={1.0}
              clearcoatRoughness={0.05}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          ) : (
            <meshStandardMaterial 
              color={woodColor} 
              roughness={0.25}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          )}
        </mesh>

        {/* Upper Bout */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.08, 20]} rotation={[Math.PI / 2, 0, 0]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              map={darkWoodTexture}
              color={woodColor} 
              roughness={0.08}
              clearcoat={1.0}
            />
          ) : (
            <meshStandardMaterial color={woodColor} roughness={0.25} />
          )}
        </mesh>

        {/* Waist box */}
        <mesh position={[0, 0.19, 0]}>
          <boxGeometry args={[0.22, 0.1, 0.08]} />
          <meshStandardMaterial color={woodColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.25} />
        </mesh>

        {/* Spruce Top Face */}
        <mesh position={[0, 0.19, 0.042]}>
          <planeGeometry args={[0.34, 0.42]} />
          <meshStandardMaterial 
            map={!isPerformance ? woodTexture : null} 
            color={topColor} 
            roughness={0.15} 
          />
        </mesh>

        {/* Tailpiece */}
        <mesh position={[0, 0.01, 0.045]} rotation={[0, 0, 0.08]}>
          <boxGeometry args={[0.04, 0.08, 0.01]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.4} />
        </mesh>

        {/* Bridge */}
        <mesh position={[0, 0.16, 0.048]}>
          <boxGeometry args={[0.08, 0.012, 0.016]} />
          <meshStandardMaterial color="#D7C49E" roughness={0.6} />
        </mesh>

        {/* Fingerboard */}
        <mesh castShadow={!isPerformance} position={[0, 0.46, 0.024]}>
          <boxGeometry args={[0.03, 0.4, 0.02]} />
          <meshStandardMaterial color="#111" roughness={0.7} />
        </mesh>

        {/* Pegbox */}
        <group position={[0, 0.68, 0.01]}>
          <mesh castShadow={!isPerformance}>
            <boxGeometry args={[0.04, 0.1, 0.03]} />
            <meshStandardMaterial color={woodColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.07, 0.005]}>
            <sphereGeometry args={[0.024, 8, 8]} />
            <meshStandardMaterial color={woodColor} roughness={0.3} />
          </mesh>
        </group>

        {/* Strings */}
        {Array.from({ length: 4 }).map((_, idx) => {
          const xPos = -0.012 + idx * 0.008;
          const isNoteActive = activeKeys.has(VIOLIN_KEYS[idx]?.note);
          const isNoteTutorial = activeTutorialNote === VIOLIN_KEYS[idx]?.note;

          return (
            <group key={idx} position={[xPos, 0, 0]}>
              <mesh 
                position={[0, 0.33, 0.036]}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isFocused) handleViolinTrigger(VIOLIN_KEYS[idx].note);
                }}
              >
                <cylinderGeometry args={[0.001, 0.001, 0.68]} />
                <meshStandardMaterial 
                  color={isNoteActive ? highlightColor : isNoteTutorial ? highlightColor : "#d1d1d1"} 
                  emissive={isNoteTutorial ? highlightColor : "#000"}
                  emissiveIntensity={isNoteTutorial ? 1.0 : 0}
                  metalness={0.95} 
                  roughness={0.1}
                />
              </mesh>

              {isFocused && (
                <Text position={[0, 0.28, 0.06]} fontSize={0.035} color={isNoteTutorial ? highlightColor : "#fff"} anchorX="center" anchorY="middle">
                  {VIOLIN_KEYS[idx].label}
                </Text>
              )}
              {isFocused && (
                <Text position={[0, 0.24, 0.06]} fontSize={0.022} color="#A89E94" anchorX="center" anchorY="middle">
                  {VIOLIN_KEYS[idx].displayNote}
                </Text>
              )}
            </group>
          );
        })}

        {/* 3. Bow */}
        <group ref={bowRef} position={[0, 0.22, 0.05]} rotation={[0.1, 0, 1.45]}>
          <mesh castShadow={!isPerformance}>
            <cylinderGeometry args={[0.004, 0.004, 0.88]} />
            <meshStandardMaterial color="#8B4513" map={!isPerformance ? darkWoodTexture : null} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, -0.012]}>
            <cylinderGeometry args={[0.002, 0.002, 0.86]} />
            <meshStandardMaterial color="#FAF5EE" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.42, -0.006]}>
            <boxGeometry args={[0.014, 0.04, 0.016]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
