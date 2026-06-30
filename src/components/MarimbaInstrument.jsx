import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const MARIMBA_KEYS = [
  { note: 'C5', key: 'a', label: 'A', displayNote: 'C5', offset: 0 },
  { note: 'D5', key: 's', label: 'S', displayNote: 'D5', offset: 1 },
  { note: 'E5', key: 'd', label: 'D', displayNote: 'E5', offset: 2 },
  { note: 'F5', key: 'f', label: 'F', displayNote: 'F5', offset: 3 },
  { note: 'G5', key: 'g', label: 'G', displayNote: 'G5', offset: 4 },
  { note: 'A5', key: 'h', label: 'H', displayNote: 'A5', offset: 5 }
];

export const MarimbaInstrument = ({ 
  isFocused, 
  onFocus, 
  activeTutorialNote, 
  onPlayNote, 
  playMarimbaNote,
  woodTexture,
  darkWoodTexture,
  theme,
  quality
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const marimbaGroup = useRef();
  const barRefs = useRef({});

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
      const keyObj = MARIMBA_KEYS.find(k => k.key === pressedKey);
      if (keyObj) {
        handleBarTrigger(keyObj.note);
      }
    };

    const handleKeyUp = (e) => {
      const pressedKey = e.key.toLowerCase();
      const keyObj = MARIMBA_KEYS.find(k => k.key === pressedKey);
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
  }, [isFocused, activeTutorialNote, onPlayNote, playMarimbaNote]);

  const handleBarTrigger = (note) => {
    if (playMarimbaNote) playMarimbaNote(note);
    if (onPlayNote) onPlayNote(note);

    setActiveKeys(prev => new Set(prev).add(note));

    const bar = barRefs.current[note];
    if (bar) {
      bar.position.y = -0.04;
    }

    setTimeout(() => {
      setActiveKeys(prev => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      });
    }, 200);
  };

  useFrame((state, delta) => {
    MARIMBA_KEYS.forEach(k => {
      const bar = barRefs.current[k.note];
      if (bar) {
        bar.position.y = THREE.MathUtils.lerp(bar.position.y, 0, 15 * delta);
      }
    });

    if (!isFocused && marimbaGroup.current) {
      marimbaGroup.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.2) * 0.015;
    } else if (marimbaGroup.current) {
      marimbaGroup.current.position.y = THREE.MathUtils.lerp(marimbaGroup.current.position.y, 0, 10 * delta);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && !isFocused ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, isFocused]);

  const keyWidth = 0.08;
  const keyHeight = 0.024;
  const spacing = 0.12;
  const totalLength = (MARIMBA_KEYS.length - 1) * spacing;

  const frameColor = theme === 'cyber' ? "#1F2937" : "#6B4226";
  const keyColor = theme === 'cyber' ? "#8B5CF6" : "#CD853F";
  const highlightColor = theme === 'cyber' ? "#FF00FF" : theme === 'sunset' ? "#FF4500" : "#9933FF";

  return (
    <group
      ref={marimbaGroup}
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
      {/* 1. Stand Legs & Frames */}
      <group position={[0, -0.6, 0]}>
        <mesh position={[-totalLength / 2 - 0.08, 0.3, 0]} castShadow={!isPerformance}>
          <boxGeometry args={[0.04, 0.6, 0.4]} />
          <meshStandardMaterial color="#4A2E1B" roughness={0.7} />
        </mesh>
        <mesh position={[totalLength / 2 + 0.08, 0.3, 0]} castShadow={!isPerformance}>
          <boxGeometry args={[0.04, 0.6, 0.4]} />
          <meshStandardMaterial color="#4A2E1B" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[totalLength + 0.16, 0.03, 0.03]} />
          <meshStandardMaterial color="#2d2d2d" roughness={0.8} />
        </mesh>
      </group>

      {/* 2. Resonator tubes & Mallet Bars */}
      <group position={[0, -0.05, 0]}>
        {/* Wood rails */}
        <mesh position={[0, 0, 0.22]} castShadow={!isPerformance}>
          <boxGeometry args={[totalLength + 0.22, 0.04, 0.02]} />
          <meshStandardMaterial color={frameColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, -0.22]} castShadow={!isPerformance}>
          <boxGeometry args={[totalLength + 0.22, 0.04, 0.02]} />
          <meshStandardMaterial color={frameColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.5} />
        </mesh>

        {/* Render Bars & Resonators */}
        {MARIMBA_KEYS.map((k) => {
          const xPos = (k.offset * spacing) - (totalLength / 2);
          const isNoteActive = activeKeys.has(k.note);
          const isNoteTutorial = activeTutorialNote === k.note;

          const barLength = 0.38 - k.offset * 0.024;
          const resonatorHeight = 0.45 - k.offset * 0.04;

          return (
            <group key={k.note} position={[xPos, 0, 0]}>
              {/* Resonator Tube (Polished Silver Aluminum) */}
              <mesh position={[0, -resonatorHeight / 2 - 0.02, 0]} castShadow={!isPerformance}>
                <cylinderGeometry args={[0.022, 0.022, resonatorHeight, 10]} />
                {isUltra ? (
                  <meshPhysicalMaterial color="#C0C0C0" metalness={1.0} roughness={0.06} clearcoat={0.8} />
                ) : (
                  <meshStandardMaterial color="#C0C0C0" metalness={0.9} roughness={0.15} />
                )}
              </mesh>

              {/* Wooden Bar */}
              <mesh
                ref={el => barRefs.current[k.note] = el}
                position={[0, 0.02, 0]}
                castShadow={!isPerformance}
                receiveShadow={!isPerformance}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isFocused) handleBarTrigger(k.note);
                }}
              >
                <boxGeometry args={[keyWidth, keyHeight, barLength]} />
                {isUltra ? (
                  <meshPhysicalMaterial 
                    map={woodTexture}
                    color={isNoteActive ? highlightColor : isNoteTutorial ? highlightColor : keyColor} 
                    emissive={isNoteTutorial ? new THREE.Color(highlightColor) : hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
                    emissiveIntensity={isNoteTutorial ? 1.0 : hovered && !isFocused ? 0.35 : 0}
                    roughness={0.15} 
                    clearcoat={0.7}
                  />
                ) : (
                  <meshStandardMaterial 
                    color={isNoteActive ? highlightColor : isNoteTutorial ? highlightColor : keyColor} 
                    emissive={isNoteTutorial ? new THREE.Color(highlightColor) : hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
                    emissiveIntensity={isNoteTutorial ? 1.0 : hovered && !isFocused ? 0.35 : 0}
                    roughness={0.3} 
                  />
                )}
              </mesh>

              {/* Binding Labels */}
              {isFocused && (
                <Text
                  position={[0, 0.08, barLength / 2 + 0.04]}
                  rotation={[-0.2, 0, 0]}
                  fontSize={0.035}
                  color={isNoteTutorial ? highlightColor : "#fff"}
                  anchorX="center"
                  anchorY="middle"
                >
                  {k.label}
                </Text>
              )}
              {isFocused && (
                <Text
                  position={[0, 0.05, barLength / 2 + 0.04]}
                  rotation={[-0.2, 0, 0]}
                  fontSize={0.022}
                  color="#A89E94"
                  anchorX="center"
                  anchorY="middle"
                >
                  {k.displayNote}
                </Text>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
};
