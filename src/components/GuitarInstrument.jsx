import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const GUITAR_KEYS = [
  { note: 'E2', key: 'a', label: 'A', displayNote: 'E2' },
  { note: 'A2', key: 's', label: 'S', displayNote: 'A2' },
  { note: 'D3', key: 'd', label: 'D', displayNote: 'D3' },
  { note: 'G3', key: 'f', label: 'F', displayNote: 'G3' },
  { note: 'B3', key: 'g', label: 'G', displayNote: 'B3' },
  { note: 'E4', key: 'h', label: 'H', displayNote: 'E4' }
];

export const GuitarInstrument = ({ 
  isFocused, 
  onFocus, 
  activeTutorialNote, 
  onPlayNote, 
  playGuitarNote,
  woodTexture,
  darkWoodTexture,
  theme,
  quality
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const guitarGroup = useRef();
  const bodyRef = useRef();

  const isUltra = quality === 'ultra';
  const isPerformance = quality === 'performance';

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
      const keyObj = GUITAR_KEYS.find(k => k.key === pressedKey);
      if (keyObj) {
        handleStringTrigger(keyObj.note);
      }
    };

    const handleKeyUp = (e) => {
      const pressedKey = e.key.toLowerCase();
      const keyObj = GUITAR_KEYS.find(k => k.key === pressedKey);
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
  }, [isFocused, activeTutorialNote, onPlayNote, playGuitarNote]);

  const handleStringTrigger = (note) => {
    if (playGuitarNote) playGuitarNote(note);
    if (onPlayNote) onPlayNote(note);

    setActiveKeys(prev => new Set(prev).add(note));
    setVibeAmp(0.3);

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

    if (bodyRef.current) {
      const scaleWobble = Math.sin(state.clock.getElapsedTime() * 120) * vibeAmp * 0.15;
      bodyRef.current.scale.set(1 + scaleWobble, 1, 1 - scaleWobble);
    }

    if (!isFocused && guitarGroup.current) {
      guitarGroup.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.5) * 0.02;
    } else if (guitarGroup.current) {
      guitarGroup.current.position.y = THREE.MathUtils.lerp(guitarGroup.current.position.y, 0, 10 * delta);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && !isFocused ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, isFocused]);

  const bodyColor = theme === 'cyber' ? "#2E1E12" : "#A0522D"; 
  const neckColor = "#8B4513"; 
  const highlightColor = theme === 'cyber' ? "#FF00FF" : theme === 'sunset' ? "#FF4500" : "#9933FF";

  return (
    <group
      ref={guitarGroup}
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
      {/* 1. Black Guitar Stand */}
      <group position={[0, -0.6, 0]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.03, 16, 1, true]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.5, -0.1]} rotation={[0.1, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 1.0]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.35, 0.08]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[0.32, 0.04, 0.08]} />
          <meshStandardMaterial color="#2d2d2d" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.95, -0.02]} rotation={[0.1, 0, 0]}>
          <boxGeometry args={[0.12, 0.03, 0.1]} />
          <meshStandardMaterial color="#2d2d2d" roughness={0.9} />
        </mesh>
      </group>

      {/* 2. Acoustic Guitar Body & Neck */}
      <group ref={bodyRef} position={[0, 0, 0.08]} rotation={[0.08, 0, -0.05]}>
        {/* Lower Bout */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.16, 24]} rotation={[Math.PI / 2, 0, 0]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              map={darkWoodTexture}
              color={bodyColor} 
              roughness={0.08}
              clearcoat={1.0}
              clearcoatRoughness={0.06}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          ) : (
            <meshStandardMaterial 
              color={bodyColor} 
              roughness={0.2}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.3 : 0}
            />
          )}
        </mesh>

        {/* Upper Bout */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.16, 24]} rotation={[Math.PI / 2, 0, 0]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              map={darkWoodTexture}
              color={bodyColor} 
              roughness={0.08}
              clearcoat={1.0}
            />
          ) : (
            <meshStandardMaterial color={bodyColor} roughness={0.2} />
          )}
        </mesh>

        {/* Waist fill-in */}
        <mesh position={[0, 0.29, 0]}>
          <boxGeometry args={[0.42, 0.18, 0.16]} />
          <meshStandardMaterial color={bodyColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.2} />
        </mesh>

        {/* Front Spruce Top face (Wood Grain textured) */}
        <mesh position={[0, 0.28, 0.082]}>
          <planeGeometry args={[0.66, 0.72]} />
          <meshStandardMaterial 
            map={!isPerformance ? woodTexture : null} 
            color={theme === 'cyber' ? '#8F7E66' : '#FFE4C4'} 
            roughness={0.12} 
          />
        </mesh>

        {/* Soundhole */}
        <mesh position={[0, 0.4, 0.084]}>
          <cylinderGeometry args={[0.07, 0.07, 0.002, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#1a1a1a" roughness={1} />
        </mesh>

        {/* Dark Pickguard */}
        <mesh position={[0.07, 0.34, 0.083]} rotation={[0, 0, -0.4]}>
          <planeGeometry args={[0.09, 0.16]} />
          <meshStandardMaterial color="#222" roughness={0.3} />
        </mesh>

        {/* Bridge */}
        <mesh position={[0, 0.1, 0.09]}>
          <boxGeometry args={[0.18, 0.03, 0.02]} />
          <meshStandardMaterial color="#2d2d2d" roughness={0.8} />
        </mesh>

        {/* Guitar Neck */}
        <group position={[0, 0.65, 0.04]}>
          {/* Wood Neck */}
          <mesh castShadow={!isPerformance} position={[0, 0.35, -0.02]}>
            <boxGeometry args={[0.06, 0.7, 0.04]} />
            <meshStandardMaterial color={neckColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.4} />
          </mesh>

          {/* Fretboard */}
          <mesh position={[0, 0.35, 0.005]}>
            <boxGeometry args={[0.056, 0.68, 0.012]} />
            <meshStandardMaterial color="#222" roughness={0.6} />
          </mesh>

          {/* Frets */}
          {Array.from({ length: 12 }).map((_, idx) => (
            <mesh key={idx} position={[0, 0.05 + idx * 0.05, 0.012]}>
              <boxGeometry args={[0.054, 0.003, 0.002]} />
              <meshStandardMaterial color="#bbb" metalness={0.95} />
            </mesh>
          ))}

          {/* Guitar Strings */}
          {Array.from({ length: 6 }).map((_, idx) => {
            const xOffset = -0.018 + idx * 0.007;
            const isNoteActive = activeKeys.has(GUITAR_KEYS[idx]?.note);
            const isNoteTutorial = activeTutorialNote === GUITAR_KEYS[idx]?.note;

            return (
              <group key={idx} position={[xOffset, 0, 0]}>
                <mesh 
                  position={[0, 0.1, 0.014]} 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isFocused) handleStringTrigger(GUITAR_KEYS[idx].note);
                  }}
                >
                  <cylinderGeometry args={[0.0018, 0.0018, 1.1]} />
                  <meshStandardMaterial 
                    color={isNoteActive ? highlightColor : isNoteTutorial ? highlightColor : "#d1d1d1"} 
                    emissive={isNoteTutorial ? highlightColor : "#000"}
                    emissiveIntensity={isNoteTutorial ? 1.0 : 0}
                    metalness={0.95} 
                    roughness={0.05} 
                  />
                </mesh>

                {isFocused && (
                  <Text position={[0, 0.1, 0.08]} fontSize={0.03} color={isNoteTutorial ? highlightColor : "#555"} anchorX="center" anchorY="middle">
                    {GUITAR_KEYS[idx].label}
                  </Text>
                )}
                {isFocused && (
                  <Text position={[0, 0.04, 0.08]} fontSize={0.022} color="#A89E94" anchorX="center" anchorY="middle">
                    {GUITAR_KEYS[idx].displayNote}
                  </Text>
                )}
              </group>
            );
          })}
        </group>

        {/* Headstock */}
        <group position={[0, 1.35, 0.02]} rotation={[-0.15, 0, 0]}>
          <mesh castShadow={!isPerformance}>
            <boxGeometry args={[0.08, 0.15, 0.03]} />
            <meshStandardMaterial color={neckColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.3} />
          </mesh>
          {/* Pegs */}
          {[-0.05, 0.05].map((xOffset, xIdx) => (
            [-0.04, 0, 0.04].map((yOffset, yIdx) => (
              <mesh key={`${xIdx}-${yIdx}`} position={[xOffset, yOffset, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.005, 0.005, 0.03, 8]} />
                <meshStandardMaterial color="#ccc" metalness={0.9} roughness={0.1} />
              </mesh>
            ))
          ))}
        </group>
      </group>
    </group>
  );
};
