import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const CLARINET_KEYS = [
  { note: 'D4', key: 'a', label: 'A', displayNote: 'D4' },
  { note: 'F4', key: 's', label: 'S', displayNote: 'F4' },
  { note: 'A#4', key: 'd', label: 'D', displayNote: 'A#4' },
  { note: 'D5', key: 'f', label: 'F', displayNote: 'D5' }
];

export const ClarinetInstrument = ({ 
  isFocused, 
  onFocus, 
  activeTutorialNote, 
  onPlayNote, 
  playClarinetNote,
  darkWoodTexture,
  theme,
  quality
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const clarinetGroup = useRef();
  const clarinetBody = useRef();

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
      const keyObj = CLARINET_KEYS.find(k => k.key === pressedKey);
      if (keyObj) {
        handleClarinetTrigger(keyObj.note);
      }
    };

    const handleKeyUp = (e) => {
      const pressedKey = e.key.toLowerCase();
      const keyObj = CLARINET_KEYS.find(k => k.key === pressedKey);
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
  }, [isFocused, activeTutorialNote, onPlayNote, playClarinetNote]);

  const handleClarinetTrigger = (note) => {
    if (playClarinetNote) playClarinetNote(note);
    if (onPlayNote) onPlayNote(note);

    setActiveKeys(prev => new Set(prev).add(note));
    setVibeAmp(0.22);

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
      setVibeAmp(prev => prev * Math.exp(-15 * delta));
    } else if (vibeAmp !== 0) {
      setVibeAmp(0);
    }

    if (clarinetBody.current) {
      const wobble = Math.sin(state.clock.getElapsedTime() * 100) * vibeAmp * 0.04;
      clarinetBody.current.position.x = wobble;
      clarinetBody.current.rotation.y = wobble * 0.5;
    }

    if (!isFocused && clarinetGroup.current) {
      clarinetGroup.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.5) * 0.02;
    } else if (clarinetGroup.current) {
      clarinetGroup.current.position.y = THREE.MathUtils.lerp(clarinetGroup.current.position.y, 0, 10 * delta);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && !isFocused ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, isFocused]);

  const woodColor = theme === 'cyber' ? "#0A0A0F" : "#151515"; 
  const keyColor = "#DCDCDC";  
  const standColor = "#1a1a1a";
  const highlightColor = theme === 'cyber' ? "#FF00FF" : theme === 'sunset' ? "#FF4500" : "#9933FF";

  return (
    <group
      ref={clarinetGroup}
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
      {/* 1. Small Black Stand */}
      <group position={[0, -0.6, 0]}>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.03, 16]} />
          <meshStandardMaterial color={standColor} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.4]} />
          <meshStandardMaterial color={standColor} metalness={0.9} />
        </mesh>
      </group>

      {/* 2. Clarinet Body */}
      <group ref={clarinetBody} position={[0, -0.1, 0]}>
        {/* Main Body Tube */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.017, 0.02, 0.95, 12]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              map={darkWoodTexture}
              color={woodColor} 
              roughness={0.25}
              clearcoat={0.6}
              clearcoatRoughness={0.1}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          ) : (
            <meshStandardMaterial 
              color={woodColor} 
              roughness={0.4}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          )}
        </mesh>

        {/* Flared Bell bottom */}
        <mesh castShadow={!isPerformance} position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.045, 0.022, 0.12, 12, 1, false]} />
          <meshStandardMaterial color={woodColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.4} />
        </mesh>

        {/* Mouthpiece top */}
        <mesh position={[0, 0.96, 0]}>
          <cylinderGeometry args={[0.01, 0.016, 0.04, 12]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
        </mesh>

        {/* Keys along body */}
        <group position={[0, 0.28, 0.022]}>
          {CLARINET_KEYS.map((k, idx) => {
            const isKeyActive = activeKeys.has(k.note);
            const isKeyTutorial = activeTutorialNote === k.note;
            const yPos = idx * 0.14;

            return (
              <group key={k.note} position={[0, yPos, 0]}>
                <mesh 
                  castShadow={!isPerformance}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isFocused) handleClarinetTrigger(k.note);
                  }}
                  position={[0, 0, isKeyActive ? -0.003 : 0]}
                >
                  <boxGeometry args={[0.012, 0.016, 0.012]} />
                  <meshStandardMaterial 
                    color={isKeyActive ? highlightColor : isKeyTutorial ? highlightColor : keyColor}
                    emissive={isKeyTutorial ? highlightColor : "#000"}
                    emissiveIntensity={isKeyTutorial ? 0.95 : 0}
                    metalness={0.9}
                    roughness={0.1}
                  />
                </mesh>

                {isFocused && (
                  <Text position={[0.04, 0, 0.04]} fontSize={0.035} color={isKeyTutorial ? highlightColor : "#fff"} anchorX="left" anchorY="middle">
                    {k.label}
                  </Text>
                )}
                {isFocused && (
                  <Text position={[0.04, -0.02, 0.04]} fontSize={0.022} color="#A89E94" anchorX="left" anchorY="middle">
                    {k.displayNote}
                  </Text>
                )}
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );
};
