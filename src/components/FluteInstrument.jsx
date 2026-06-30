import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const FLUTE_KEYS = [
  { note: 'C5', key: 'a', label: 'A', displayNote: 'C5' },
  { note: 'E5', key: 's', label: 'S', displayNote: 'E5' },
  { note: 'A5', key: 'd', label: 'D', displayNote: 'A5' },
  { note: 'C6', key: 'f', label: 'F', displayNote: 'C6' }
];

export const FluteInstrument = ({ 
  isFocused, 
  onFocus, 
  activeTutorialNote, 
  onPlayNote, 
  playFluteNote,
  theme,
  quality
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const fluteGroup = useRef();
  const fluteBody = useRef();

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
      const keyObj = FLUTE_KEYS.find(k => k.key === pressedKey);
      if (keyObj) {
        handleFluteTrigger(keyObj.note);
      }
    };

    const handleKeyUp = (e) => {
      const pressedKey = e.key.toLowerCase();
      const keyObj = FLUTE_KEYS.find(k => k.key === pressedKey);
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
  }, [isFocused, activeTutorialNote, onPlayNote, playFluteNote]);

  const handleFluteTrigger = (note) => {
    if (playFluteNote) playFluteNote(note);
    if (onPlayNote) onPlayNote(note);

    setActiveKeys(prev => new Set(prev).add(note));
    setVibeAmp(0.2);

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

    if (fluteBody.current) {
      const offset = Math.sin(state.clock.getElapsedTime() * 90) * vibeAmp * 0.03;
      fluteBody.current.position.x = offset;
      fluteBody.current.scale.set(1 + offset, 1, 1 + offset);
    }

    if (!isFocused && fluteGroup.current) {
      fluteGroup.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.6) * 0.02;
    } else if (fluteGroup.current) {
      fluteGroup.current.position.y = THREE.MathUtils.lerp(fluteGroup.current.position.y, 0, 10 * delta);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && !isFocused ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, isFocused]);

  const silverColor = "#E6E6E6"; 
  const standColor = "#1a1a1a";
  const highlightColor = theme === 'cyber' ? "#FF00FF" : theme === 'sunset' ? "#FF4500" : "#9933FF";

  return (
    <group
      ref={fluteGroup}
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
      {/* 1. Small Black Flute Stand */}
      <group position={[0, -0.6, 0]}>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.03, 16]} />
          <meshStandardMaterial color={standColor} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.5]} />
          <meshStandardMaterial color={standColor} metalness={0.9} />
        </mesh>
      </group>

      {/* 2. Flute Body */}
      <group ref={fluteBody} position={[0, -0.1, 0]}>
        {/* Main Silver Cylinder */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.95, 12]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              color={silverColor} 
              metalness={1.0} 
              roughness={0.04}
              clearcoat={1.0}
              clearcoatRoughness={0.04}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          ) : (
            <meshStandardMaterial 
              color={silverColor} 
              metalness={0.9} 
              roughness={0.12}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          )}
        </mesh>

        {/* Embouchure hole */}
        <mesh position={[0, 0.96, 0]}>
          <cylinderGeometry args={[0.017, 0.017, 0.03, 12]} />
          <meshStandardMaterial color="#fff" metalness={0.95} roughness={0.05} />
        </mesh>

        {/* Keys along body */}
        <group position={[0, 0.3, 0.018]}>
          {FLUTE_KEYS.map((k, idx) => {
            const isKeyActive = activeKeys.has(k.note);
            const isKeyTutorial = activeTutorialNote === k.note;
            const yPos = idx * 0.12;

            return (
              <group key={k.note} position={[0, yPos, 0]}>
                <mesh 
                  castShadow={!isPerformance}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isFocused) handleFluteTrigger(k.note);
                  }}
                  position={[0, 0, isKeyActive ? -0.003 : 0]}
                >
                  <cylinderGeometry args={[0.009, 0.009, 0.006, 10]} rotation={[Math.PI / 2, 0, 0]} />
                  <meshStandardMaterial 
                    color={isKeyActive ? highlightColor : isKeyTutorial ? highlightColor : silverColor}
                    emissive={isKeyTutorial ? highlightColor : "#000"}
                    emissiveIntensity={isKeyTutorial ? 0.95 : 0}
                    metalness={0.95}
                    roughness={0.1}
                  />
                </mesh>

                {isFocused && (
                  <Text position={[0.04, 0, 0.05]} fontSize={0.035} color={isKeyTutorial ? highlightColor : "#fff"} anchorX="left" anchorY="middle">
                    {k.label}
                  </Text>
                )}
                {isFocused && (
                  <Text position={[0.04, -0.02, 0.05]} fontSize={0.022} color="#A89E94" anchorX="left" anchorY="middle">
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
