import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const SAX_KEYS = [
  { note: 'C4', key: 'a', label: 'A', displayNote: 'C4' },
  { note: 'D4', key: 's', label: 'S', displayNote: 'D4' },
  { note: 'E4', key: 'd', label: 'D', displayNote: 'E4' },
  { note: 'F4', key: 'f', label: 'F', displayNote: 'F4' },
  { note: 'G4', key: 'g', label: 'G', displayNote: 'G4' }
];

export const SaxInstrument = ({ 
  isFocused, 
  onFocus, 
  activeTutorialNote, 
  onPlayNote, 
  playSaxNote,
  theme,
  quality
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const saxGroup = useRef();
  const saxBody = useRef();

  const isUltra = quality === 'ultra';
  const isPerformance = quality === 'performance';

  const [wobbleAmp, setWobbleAmp] = useState(0);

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
      const keyObj = SAX_KEYS.find(k => k.key === pressedKey);
      if (keyObj) {
        handleSaxTrigger(keyObj.note);
      }
    };

    const handleKeyUp = (e) => {
      const pressedKey = e.key.toLowerCase();
      const keyObj = SAX_KEYS.find(k => k.key === pressedKey);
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
  }, [isFocused, activeTutorialNote, onPlayNote, playSaxNote]);

  const handleSaxTrigger = (note) => {
    if (playSaxNote) playSaxNote(note);
    if (onPlayNote) onPlayNote(note);

    setActiveKeys(prev => new Set(prev).add(note));
    setWobbleAmp(0.25);

    setTimeout(() => {
      setActiveKeys(prev => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      });
    }, 200);
  };

  useFrame((state, delta) => {
    if (wobbleAmp > 0.001) {
      setWobbleAmp(prev => prev * Math.exp(-15 * delta));
    } else if (wobbleAmp !== 0) {
      setWobbleAmp(0);
    }

    if (saxBody.current) {
      const wobble = Math.sin(state.clock.getElapsedTime() * 100) * wobbleAmp * 0.12;
      saxBody.current.rotation.y = wobble;
      saxBody.current.rotation.x = -0.1 + Math.cos(state.clock.getElapsedTime() * 100) * wobbleAmp * 0.08;
    }

    if (!isFocused && saxGroup.current) {
      saxGroup.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.3) * 0.02;
    } else if (saxGroup.current) {
      saxGroup.current.position.y = THREE.MathUtils.lerp(saxGroup.current.position.y, 0, 10 * delta);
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
      ref={saxGroup}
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
      {/* 1. Black Sax Stand */}
      <group position={[0, -0.6, 0]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.03, 3]} />
          <meshStandardMaterial color={standColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.8]} />
          <meshStandardMaterial color={standColor} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.65, 0.06]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[0.1, 0.02, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#2d2d2d" roughness={0.9} />
        </mesh>
      </group>

      {/* 2. Saxophone Mesh */}
      <group ref={saxBody} position={[0, 0.1, 0.06]} rotation={[-0.1, 0, 0.05]}>
        {/* Flared Bell */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0.14, 0.12, 0.15]} rotation={[-0.4, 0, -0.3]}>
          <cylinderGeometry args={[0.12, 0.03, 0.32, 16, 1, false]} />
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

        {/* Flared rim inside */}
        <mesh position={[0.17, 0.24, 0.21]} rotation={[-0.4, 0, -0.3]}>
          <ringGeometry args={[0.08, 0.12, 16]} />
          <meshStandardMaterial color="#b58d3d" metalness={0.95} roughness={0.1} />
        </mesh>

        {/* Bottom U-bend */}
        <mesh castShadow={!isPerformance} position={[0.06, -0.06, 0.08]} rotation={[0.5, 0.2, 0.8]}>
          <torusGeometry args={[0.09, 0.04, 12, 24, Math.PI]} />
          {isUltra ? (
            <meshPhysicalMaterial color={brassColor} metalness={1.0} roughness={0.06} clearcoat={1.0} />
          ) : (
            <meshStandardMaterial color={brassColor} metalness={0.9} roughness={0.15} />
          )}
        </mesh>

        {/* Main Straight Body Tube */}
        <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[-0.02, 0.24, 0.02]} rotation={[0.1, 0, -0.05]}>
          <cylinderGeometry args={[0.04, 0.05, 0.6]} />
          {isUltra ? (
            <meshPhysicalMaterial color={brassColor} metalness={1.0} roughness={0.06} clearcoat={1.0} />
          ) : (
            <meshStandardMaterial color={brassColor} metalness={0.9} roughness={0.15} />
          )}
        </mesh>

        {/* Upper Neck Bend */}
        <mesh castShadow={!isPerformance} position={[-0.05, 0.58, -0.01]} rotation={[-0.4, 0, 0.1]}>
          <cylinderGeometry args={[0.02, 0.036, 0.18]} />
          <meshStandardMaterial color={brassColor} metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Mouthpiece */}
        <mesh position={[-0.09, 0.66, -0.06]} rotation={[-0.6, 0, 0.1]}>
          <boxGeometry args={[0.024, 0.06, 0.024]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>

        {/* Keys along body */}
        <group position={[-0.02, 0.15, 0.05]} rotation={[0.1, 0, -0.05]}>
          {SAX_KEYS.map((k, idx) => {
            const isKeyActive = activeKeys.has(k.note);
            const isKeyTutorial = activeTutorialNote === k.note;
            const yPos = idx * 0.08;

            return (
              <group key={k.note} position={[0.02, yPos, 0.02]}>
                <mesh 
                  castShadow={!isPerformance}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isFocused) handleSaxTrigger(k.note);
                  }}
                >
                  <cylinderGeometry args={[0.018, 0.018, 0.012, 10]} rotation={[0, 0, Math.PI / 2]} />
                  <meshStandardMaterial 
                    color={isKeyActive ? highlightColor : isKeyTutorial ? highlightColor : "#E5E5E5"} 
                    emissive={isKeyTutorial ? highlightColor : "#000"}
                    emissiveIntensity={isKeyTutorial ? 0.9 : 0}
                    metalness={0.9} 
                    roughness={0.1} 
                  />
                </mesh>

                {isFocused && (
                  <Text position={[0.06, 0, 0]} rotation={[0, 0, 0]} fontSize={0.03} color={isKeyTutorial ? highlightColor : "#fff"} anchorX="left" anchorY="middle">
                    {k.label}
                  </Text>
                )}
                {isFocused && (
                  <Text position={[0.06, -0.02, 0]} rotation={[0, 0, 0]} fontSize={0.02} color="#D1C5B8" anchorX="left" anchorY="middle">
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
