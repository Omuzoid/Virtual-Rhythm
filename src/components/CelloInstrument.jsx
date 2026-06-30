import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const CELLO_KEYS = [
  { note: 'C2', key: 'a', label: 'A', displayNote: 'C2' },
  { note: 'G2', key: 's', label: 'S', displayNote: 'G2' },
  { note: 'D3', key: 'd', label: 'D', displayNote: 'D3' },
  { note: 'A3', key: 'f', label: 'F', displayNote: 'A3' },
  { note: 'E4', key: 'g', label: 'G', displayNote: 'E4' }
];

export const CelloInstrument = ({ 
  isFocused, 
  onFocus, 
  activeTutorialNote, 
  onPlayNote, 
  playCelloNote,
  woodTexture,
  darkWoodTexture,
  theme,
  quality
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const celloGroup = useRef();
  const celloBody = useRef();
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
      const keyObj = CELLO_KEYS.find(k => k.key === pressedKey);
      if (keyObj) {
        handleCelloTrigger(keyObj.note);
      }
    };

    const handleKeyUp = (e) => {
      const pressedKey = e.key.toLowerCase();
      const keyObj = CELLO_KEYS.find(k => k.key === pressedKey);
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
  }, [isFocused, activeTutorialNote, onPlayNote, playCelloNote]);

  const handleCelloTrigger = (note) => {
    if (playCelloNote) playCelloNote(note);
    if (onPlayNote) onPlayNote(note);

    setActiveKeys(prev => new Set(prev).add(note));
    setVibeAmp(0.35);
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
      setVibeAmp(prev => prev * Math.exp(-10 * delta));
    } else if (vibeAmp !== 0) {
      setVibeAmp(0);
    }

    if (celloBody.current) {
      const offset = Math.sin(state.clock.getElapsedTime() * 90) * vibeAmp * 0.04;
      celloBody.current.position.x = offset;
    }

    if (bowRef.current) {
      const targetZ = -0.06 + Math.sin(bowTime * Math.PI) * 0.22;
      bowRef.current.position.z = THREE.MathUtils.lerp(bowRef.current.position.z, targetZ, 8 * delta);
    }

    if (!isFocused && celloGroup.current) {
      celloGroup.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.3) * 0.02;
    } else if (celloGroup.current) {
      celloGroup.current.position.y = THREE.MathUtils.lerp(celloGroup.current.position.y, 0, 10 * delta);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && !isFocused ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, isFocused]);

  const woodColor = theme === 'cyber' ? "#261208" : "#5C2E0B"; 
  const topColor = theme === 'cyber' ? "#4D3628" : "#8E5224";
  const highlightColor = theme === 'cyber' ? "#FF00FF" : theme === 'sunset' ? "#FF4500" : "#9933FF";

  return (
    <group
      ref={celloGroup}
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
      {/* Endpin Spike */}
      <mesh position={[0, -0.62, 0.06]}>
        <cylinderGeometry args={[0.01, 0.01, 0.4]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Cello Body */}
      <group ref={celloBody} position={[0, 0.15, 0.06]} rotation={[0.1, 0, -0.02]}>
        {/* Lower Bout */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.15, 20]} rotation={[Math.PI / 2, 0, 0]} />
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
          <cylinderGeometry args={[0.2, 0.2, 0.15, 20]} rotation={[Math.PI / 2, 0, 0]} />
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
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.32, 0.15, 0.15]} />
          <meshStandardMaterial color={woodColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.25} />
        </mesh>

        {/* Spruce Top Face */}
        <mesh position={[0, 0.14, 0.076]}>
          <planeGeometry args={[0.48, 0.58]} />
          <meshStandardMaterial 
            map={!isPerformance ? woodTexture : null} 
            color={topColor} 
            roughness={0.15} 
          />
        </mesh>

        {/* Bridge */}
        <mesh position={[0, 0.08, 0.086]}>
          <boxGeometry args={[0.1, 0.02, 0.024]} />
          <meshStandardMaterial color="#E8C596" roughness={0.6} />
        </mesh>

        {/* Long Neck & Fingerboard */}
        <mesh castShadow={!isPerformance} position={[0, 0.58, 0.038]}>
          <boxGeometry args={[0.04, 0.6, 0.025]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
        </mesh>

        {/* Pegbox */}
        <group position={[0, 0.92, 0.02]}>
          <mesh castShadow={!isPerformance}>
            <boxGeometry args={[0.05, 0.12, 0.04]} />
            <meshStandardMaterial color={woodColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.08, 0.01]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color={woodColor} roughness={0.3} />
          </mesh>
        </group>

        {/* Strings */}
        {Array.from({ length: 5 }).map((_, idx) => {
          const xPos = -0.018 + idx * 0.009;
          const isNoteActive = activeKeys.has(CELLO_KEYS[idx]?.note);
          const isNoteTutorial = activeTutorialNote === CELLO_KEYS[idx]?.note;

          return (
            <group key={idx} position={[xPos, 0, 0]}>
              <mesh 
                position={[0, 0.38, 0.052]}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isFocused) handleCelloTrigger(CELLO_KEYS[idx].note);
                }}
              >
                <cylinderGeometry args={[0.0018, 0.0018, 0.92]} />
                <meshStandardMaterial 
                  color={isNoteActive ? highlightColor : isNoteTutorial ? highlightColor : "#d1d1d1"} 
                  emissive={isNoteTutorial ? highlightColor : "#000"}
                  emissiveIntensity={isNoteTutorial ? 1.0 : 0}
                  metalness={0.95} 
                  roughness={0.1}
                />
              </mesh>

              {isFocused && (
                <Text position={[0, 0.35, 0.08]} fontSize={0.035} color={isNoteTutorial ? highlightColor : "#fff"} anchorX="center" anchorY="middle">
                  {CELLO_KEYS[idx].label}
                </Text>
              )}
              {isFocused && (
                <Text position={[0, 0.3, 0.08]} fontSize={0.022} color="#A89E94" anchorX="center" anchorY="middle">
                  {CELLO_KEYS[idx].displayNote}
                </Text>
              )}
            </group>
          );
        })}

        {/* Bow */}
        <group ref={bowRef} position={[0, 0.16, 0.06]} rotation={[0.08, 0, 1.48]}>
          <mesh castShadow={!isPerformance}>
            <cylinderGeometry args={[0.006, 0.006, 1.08]} />
            <meshStandardMaterial color="#8B4513" map={!isPerformance ? darkWoodTexture : null} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, -0.016]}>
            <cylinderGeometry args={[0.003, 0.003, 1.06]} />
            <meshStandardMaterial color="#FAF5EE" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.52, -0.008]}>
            <boxGeometry args={[0.018, 0.05, 0.02]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
