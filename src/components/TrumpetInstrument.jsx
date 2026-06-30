import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const TRUMPET_KEYS = [
  { note: 'C4', key: 'a', label: 'A', displayNote: 'C4', valveIdx: 0 },
  { note: 'E4', key: 's', label: 'S', displayNote: 'E4', valveIdx: 1 },
  { note: 'G4', key: 'd', label: 'D', displayNote: 'G4', valveIdx: 2 },
  { note: 'C5', key: 'f', label: 'F', displayNote: 'C5', valveIdx: 1 }
];

export const TrumpetInstrument = ({ 
  isFocused, 
  onFocus, 
  activeTutorialNote, 
  onPlayNote, 
  playTrumpetNote,
  theme,
  quality
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const trumpetGroup = useRef();
  const trumpetBody = useRef();

  const isUltra = quality === 'ultra';
  const isPerformance = quality === 'performance';

  const valveRefs = useRef([]);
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
      const keyObj = TRUMPET_KEYS.find(k => k.key === pressedKey);
      if (keyObj) {
        handleTrumpetTrigger(keyObj.note, keyObj.valveIdx);
      }
    };

    const handleKeyUp = (e) => {
      const pressedKey = e.key.toLowerCase();
      const keyObj = TRUMPET_KEYS.find(k => k.key === pressedKey);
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
  }, [isFocused, activeTutorialNote, onPlayNote, playTrumpetNote]);

  const handleTrumpetTrigger = (note, valveIdx) => {
    if (playTrumpetNote) playTrumpetNote(note);
    if (onPlayNote) onPlayNote(note);

    setActiveKeys(prev => new Set(prev).add(note));
    setVibeAmp(0.2);

    const valve = valveRefs.current[valveIdx];
    if (valve) {
      valve.position.y = 0.08;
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
    if (vibeAmp > 0.001) {
      setVibeAmp(prev => prev * Math.exp(-15 * delta));
    } else if (vibeAmp !== 0) {
      setVibeAmp(0);
    }

    [0, 1, 2].forEach(idx => {
      const valve = valveRefs.current[idx];
      if (valve) {
        valve.position.y = THREE.MathUtils.lerp(valve.position.y, 0.11, 15 * delta);
      }
    });

    if (trumpetBody.current) {
      const wobble = Math.sin(state.clock.getElapsedTime() * 100) * vibeAmp * 0.04;
      trumpetBody.current.position.y = wobble;
    }

    if (!isFocused && trumpetGroup.current) {
      trumpetGroup.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.4) * 0.02;
    } else if (trumpetGroup.current) {
      trumpetGroup.current.position.y = THREE.MathUtils.lerp(trumpetGroup.current.position.y, 0, 10 * delta);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && !isFocused ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, isFocused]);

  const brassColor = "#FFD700"; 
  const standColor = "#1a1a1a";
  const highlightColor = theme === 'cyber' ? "#FF00FF" : theme === 'sunset' ? "#FF4500" : "#9933FF";

  return (
    <group
      ref={trumpetGroup}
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
      {/* 1. Black Stand */}
      <group position={[0, -0.6, 0]}>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.03, 16]} />
          <meshStandardMaterial color={standColor} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.6]} />
          <meshStandardMaterial color={standColor} metalness={0.9} />
        </mesh>
      </group>

      {/* 2. Trumpet Body */}
      <group ref={trumpetBody} position={[0, 0.1, 0.15]} rotation={[0, Math.PI / 2, 0]}>
        {/* Flared Bell Horn */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0.26, 0.04, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.016, 0.28, 16, 1, false]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              color={brassColor} 
              metalness={1.0} 
              roughness={0.06}
              clearcoat={1.0}
              clearcoatRoughness={0.05}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          ) : (
            <meshStandardMaterial 
              color={brassColor} 
              metalness={0.9} 
              roughness={0.15}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
            />
          )}
        </mesh>
        
        <mesh position={[0.4, 0.04, 0]} rotation={[0, Math.PI / 2, 0]}>
          <ringGeometry args={[0.07, 0.1, 16]} />
          <meshStandardMaterial color="#b58d3d" metalness={0.95} roughness={0.1} />
        </mesh>

        {/* Main horizontal leadpipe */}
        <mesh castShadow={!isPerformance} position={[-0.04, 0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.012, 0.44]} />
          <meshStandardMaterial color={brassColor} metalness={0.9} roughness={0.15} />
        </mesh>

        {/* Outer loop tubes */}
        <mesh castShadow={!isPerformance} position={[-0.26, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.04, 0.01, 8, 16, Math.PI]} />
          <meshStandardMaterial color={brassColor} metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh castShadow={!isPerformance} position={[0.04, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.04, 0.01, 8, 16, Math.PI]} />
          <meshStandardMaterial color={brassColor} metalness={0.9} roughness={0.15} />
        </mesh>

        {/* Valve Casing block */}
        <mesh castShadow={!isPerformance} position={[0, 0.05, 0]}>
          <boxGeometry args={[0.08, 0.1, 0.03]} />
          <meshStandardMaterial color={brassColor} metalness={0.9} roughness={0.2} />
        </mesh>

        {/* 3 Valves */}
        {[0, 1, 2].map((idx) => {
          const xOffset = -0.024 + idx * 0.024;
          return (
            <mesh 
              key={idx} 
              ref={el => valveRefs.current[idx] = el}
              position={[xOffset, 0.11, 0]}
              castShadow={!isPerformance}
            >
              <cylinderGeometry args={[0.008, 0.008, 0.04]} />
              <meshStandardMaterial color="#ccc" metalness={0.95} roughness={0.05} />
            </mesh>
          );
        })}

        {/* Keybinding text guides */}
        <group position={[0, 0.22, 0]} rotation={[0, -Math.PI / 2, 0]}>
          {TRUMPET_KEYS.map((k, idx) => {
            const isKeyActive = activeKeys.has(k.note);
            const isKeyTutorial = activeTutorialNote === k.note;
            const zPos = -0.09 + idx * 0.06;

            return (
              <group key={idx} position={[zPos, 0, 0.04]}>
                {isFocused && (
                  <Text fontSize={0.035} color={isKeyTutorial ? highlightColor : "#fff"} anchorX="center" anchorY="middle">
                    {k.label}
                  </Text>
                )}
                {isFocused && (
                  <Text position={[0, -0.02, 0]} fontSize={0.022} color="#A89E94" anchorX="center" anchorY="middle">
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
