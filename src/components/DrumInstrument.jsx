import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const DRUM_BINDINGS = [
  { id: 'kick', key: 'z', label: 'Z', displayName: 'Kick', note: 'C1' },
  { id: 'snare', key: 'x', label: 'X', displayName: 'Snare', note: 'D1' },
  { id: 'hihat', key: 'c', label: 'C', displayName: 'Hihat', note: 'E1' },
  { id: 'tom1', key: 'v', label: 'V', displayName: 'Tom 1', note: 'G1' },
  { id: 'tom2', key: 'b', label: 'B', displayName: 'Tom 2', note: 'A1' },
  { id: 'tom3', key: 'n', label: 'N', displayName: 'Tom 3', note: 'B1' },
  { id: 'crash', key: 'm', label: 'M', displayName: 'Crash', note: 'C2' },
  { id: 'ride', key: ',', label: ',', displayName: 'Ride', note: 'D2' }
];

export const DrumInstrument = ({ 
  isFocused, 
  onFocus, 
  activeTutorialNote, 
  onPlayDrum, 
  playDrumHit, 
  theme, 
  quality 
}) => {
  const [hovered, setHovered] = useState(false);
  const drumGroup = useRef();

  const isUltra = quality === 'ultra';
  const isPerformance = quality === 'performance';

  const [vibrations, setVibrations] = useState({
    kick: 0, snare: 0, hihat: 0, tom1: 0, tom2: 0, tom3: 0, crash: 0, ride: 0
  });

  const meshRefs = useRef({
    kick: null, snare: null, hihat: null, tom1: null, tom2: null, tom3: null, crash: null, ride: null
  });

  useEffect(() => {
    if (!isFocused) return;

    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const pressedKey = e.key.toLowerCase();
      const binding = DRUM_BINDINGS.find(b => b.key === pressedKey);
      if (binding) {
        triggerDrum(binding.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocused]);

  const triggerDrum = (drumId) => {
    playDrumHit(drumId);
    if (onPlayDrum) onPlayDrum(drumId);

    setVibrations(prev => ({ ...prev, [drumId]: 0.18 }));
  };

  useFrame((state, delta) => {
    setVibrations(prev => {
      const next = {};
      let updated = false;
      for (const key in prev) {
        if (prev[key] > 0.005) {
          next[key] = prev[key] * Math.exp(-12 * delta);
          updated = true;
        } else {
          next[key] = 0;
        }
      }
      return updated ? next : prev;
    });

    Object.keys(meshRefs.current).forEach(id => {
      const mesh = meshRefs.current[id];
      if (mesh) {
        const amp = vibrations[id] || 0;
        const time = state.clock.getElapsedTime();

        if (id === 'kick') {
          mesh.scale.set(1 + amp * 0.5, 1, 1 - amp * 0.3);
        } else if (id === 'crash' || id === 'ride') {
          mesh.rotation.z = Math.sin(time * 60) * amp * 0.6;
          mesh.rotation.x = -Math.PI / 2 + Math.cos(time * 60) * amp * 0.4;
          mesh.scale.set(1 + amp * 0.2, 1 + amp * 0.2, 1);
        } else if (id === 'hihat') {
          mesh.position.y = 0.55 + Math.sin(time * 80) * amp * 0.1;
        } else {
          const shakeY = Math.sin(time * 100) * amp * 0.1;
          mesh.scale.set(1 + amp * 0.2, 1 + amp * 0.2, 1 + amp * 0.2);
          mesh.position.y = mesh.position.y - (mesh.lastOffsetY || 0) + shakeY;
          mesh.lastOffsetY = shakeY;
        }
      }
    });

    if (!isFocused && drumGroup.current) {
      drumGroup.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.2) * 0.02;
    } else if (drumGroup.current) {
      drumGroup.current.position.y = THREE.MathUtils.lerp(drumGroup.current.position.y, 0, 10 * delta);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && !isFocused ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, isFocused]);

  // Styling properties
  const shellColor = theme === 'cyber' ? "#2563EB" : theme === 'sunset' ? "#523B33" : "#8E3524";
  const highlightColor = theme === 'cyber' ? "#FF00FF" : theme === 'sunset' ? "#FF4500" : "#9933FF";
  const rimColor = "#E6E6E6";   
  const skinColor = "#FCFCF9";  
  const cymbalColor = "#E6C163"; 

  const BindingLabel = ({ drumId, pos }) => {
    if (!isFocused) return null;
    const b = DRUM_BINDINGS.find(x => x.id === drumId);
    const isTutorialNote = activeTutorialNote === drumId;
    return (
      <group position={pos}>
        <Text fontSize={0.1} color={isTutorialNote ? highlightColor : "#2A2621"} anchorX="center" anchorY="middle">
          {b?.label}
        </Text>
        <Text position={[0, -0.12, 0]} fontSize={0.06} color="#8A7866" anchorX="center" anchorY="middle">
          {b?.displayName}
        </Text>
      </group>
    );
  };

  const isDrumTutorial = (drumId) => activeTutorialNote === drumId;

  return (
    <group
      ref={drumGroup}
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
      {/* 1. KICK DRUM */}
      <group position={[0, -0.1, 0]}>
        <mesh
          ref={el => meshRefs.current.kick = el}
          castShadow={!isPerformance}
          receiveShadow={!isPerformance}
          rotation={[0, 0, Math.PI / 2]}
          onClick={(e) => { e.stopPropagation(); if (isFocused) triggerDrum('kick'); }}
        >
          <cylinderGeometry args={[0.62, 0.62, 0.8, 24]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              color={shellColor} 
              roughness={0.08} 
              metalness={0.92}
              clearcoat={1.0}
              clearcoatRoughness={0.06}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : isDrumTutorial('kick') ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : isDrumTutorial('kick') ? 0.8 : 0}
            />
          ) : (
            <meshStandardMaterial 
              color={shellColor} 
              roughness={0.2} 
              metalness={0.7}
              emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : isDrumTutorial('kick') ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={hovered && !isFocused ? 0.35 : isDrumTutorial('kick') ? 0.8 : 0}
            />
          )}
        </mesh>
        
        <mesh position={[0, 0, 0.41]}>
          <cylinderGeometry args={[0.59, 0.59, 0.02, 24]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color={skinColor} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, -0.41]}>
          <cylinderGeometry args={[0.59, 0.59, 0.02, 24]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color={skinColor} roughness={0.35} />
        </mesh>

        {/* Kick Rims */}
        <mesh position={[0, 0, 0.39]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.03, 8, 24]} />
          <meshStandardMaterial color={rimColor} metalness={0.95} roughness={0.08} />
        </mesh>
        
        {/* Legs */}
        <mesh position={[-0.55, -0.4, 0.25]} rotation={[0.4, 0, 0.4]}>
          <cylinderGeometry args={[0.025, 0.025, 0.6]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0.55, -0.4, 0.25]} rotation={[0.4, 0, -0.4]}>
          <cylinderGeometry args={[0.025, 0.025, 0.6]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.1} />
        </mesh>

        <BindingLabel drumId="kick" pos={[0, 0.8, 0.42]} />
      </group>

      {/* 2. SNARE DRUM */}
      <group position={[-0.75, 0.15, 0.35]}>
        <mesh
          ref={el => meshRefs.current.snare = el}
          castShadow={!isPerformance}
          rotation={[0.1, 0, 0.05]}
          onClick={(e) => { e.stopPropagation(); if (isFocused) triggerDrum('snare'); }}
        >
          <cylinderGeometry args={[0.33, 0.33, 0.22, 16]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              color={isDrumTutorial('snare') ? highlightColor : rimColor} 
              metalness={0.95} 
              roughness={0.08}
              clearcoat={1.0}
            />
          ) : (
            <meshStandardMaterial 
              color={isDrumTutorial('snare') ? highlightColor : rimColor} 
              metalness={0.9} 
              roughness={0.15}
            />
          )}
        </mesh>
        <mesh position={[0, 0.115, 0]} rotation={[0.1, 0, 0.05]}>
          <cylinderGeometry args={[0.31, 0.31, 0.01, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.38, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.65]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.1} />
        </mesh>

        <BindingLabel drumId="snare" pos={[0, 0.32, 0]} />
      </group>

      {/* 3. HI-HAT CYMBALS */}
      <group position={[-0.95, 0.55, -0.15]}>
        <mesh
          ref={el => meshRefs.current.hihat = el}
          castShadow={!isPerformance}
          onClick={(e) => { e.stopPropagation(); if (isFocused) triggerDrum('hihat'); }}
        >
          <cylinderGeometry args={[0.3, 0.3, 0.02, 16]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              color={cymbalColor} 
              metalness={1.0} 
              roughness={0.1}
              clearcoat={1.0}
              clearcoatRoughness={0.05}
              emissive={isDrumTutorial('hihat') ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={isDrumTutorial('hihat') ? 0.8 : 0}
            />
          ) : (
            <meshStandardMaterial 
              color={cymbalColor} 
              metalness={0.8} 
              roughness={0.2}
              emissive={isDrumTutorial('hihat') ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={isDrumTutorial('hihat') ? 0.8 : 0}
            />
          )}
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.02, 16]} />
          <meshStandardMaterial color={cymbalColor} metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.58, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 1.15]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.1} />
        </mesh>

        <BindingLabel drumId="hihat" pos={[0, 0.35, 0]} />
      </group>

      {/* 4. TOM 1 (High Tom) */}
      <group position={[-0.32, 0.58, -0.22]}>
        <mesh
          ref={el => meshRefs.current.tom1 = el}
          castShadow={!isPerformance}
          onClick={(e) => { e.stopPropagation(); if (isFocused) triggerDrum('tom1'); }}
        >
          <cylinderGeometry args={[0.2, 0.2, 0.22, 16]} />
          <meshStandardMaterial 
            color={isDrumTutorial('tom1') ? highlightColor : shellColor} 
            roughness={0.2} 
            metalness={0.7}
          />
        </mesh>
        <mesh position={[0, 0.115, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.01, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.35} />
        </mesh>

        <BindingLabel drumId="tom1" pos={[0, 0.25, 0]} />
      </group>

      {/* 5. TOM 2 (Mid Tom) */}
      <group position={[0.22, 0.58, -0.22]}>
        <mesh
          ref={el => meshRefs.current.tom2 = el}
          castShadow={!isPerformance}
          onClick={(e) => { e.stopPropagation(); if (isFocused) triggerDrum('tom2'); }}
        >
          <cylinderGeometry args={[0.22, 0.22, 0.22, 16]} />
          <meshStandardMaterial 
            color={isDrumTutorial('tom2') ? highlightColor : shellColor} 
            roughness={0.2} 
            metalness={0.7}
          />
        </mesh>
        <mesh position={[0, 0.115, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.01, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.35} />
        </mesh>

        <BindingLabel drumId="tom2" pos={[0, 0.25, 0]} />
      </group>

      {/* 6. TOM 3 (Floor Tom) */}
      <group position={[0.75, 0.22, 0.22]}>
        <mesh
          ref={el => meshRefs.current.tom3 = el}
          castShadow={!isPerformance}
          onClick={(e) => { e.stopPropagation(); if (isFocused) triggerDrum('tom3'); }}
        >
          <cylinderGeometry args={[0.3, 0.3, 0.35, 16]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              color={isDrumTutorial('tom3') ? highlightColor : shellColor} 
              roughness={0.08} 
              metalness={0.92}
              clearcoat={1.0}
            />
          ) : (
            <meshStandardMaterial 
              color={isDrumTutorial('tom3') ? highlightColor : shellColor} 
              roughness={0.2} 
              metalness={0.7}
            />
          )}
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.01, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.35} />
        </mesh>
        
        {/* Floor Tom Legs */}
        {[-0.26, 0.26].map((x, idx) => (
          <mesh key={idx} position={[x, -0.4, idx === 0 ? 0.15 : -0.15]} rotation={[0.2, 0, x * 0.5]}>
            <cylinderGeometry args={[0.012, 0.012, 0.55]} />
            <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.1} />
          </mesh>
        ))}

        <BindingLabel drumId="tom3" pos={[0, 0.32, 0]} />
      </group>

      {/* 7. CRASH CYMBAL */}
      <group position={[0.65, 0.85, -0.4]}>
        <mesh
          ref={el => meshRefs.current.crash = el}
          castShadow={!isPerformance}
          rotation={[-Math.PI / 2, 0.05, 0]}
          onClick={(e) => { e.stopPropagation(); if (isFocused) triggerDrum('crash'); }}
        >
          <cylinderGeometry args={[0.36, 0.36, 0.018, 20]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              color={cymbalColor} 
              metalness={1.0} 
              roughness={0.1}
              clearcoat={1.0}
              clearcoatRoughness={0.05}
              emissive={isDrumTutorial('crash') ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={isDrumTutorial('crash') ? 0.8 : 0}
            />
          ) : (
            <meshStandardMaterial 
              color={cymbalColor} 
              metalness={0.8} 
              roughness={0.2}
              emissive={isDrumTutorial('crash') ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={isDrumTutorial('crash') ? 0.8 : 0}
            />
          )}
        </mesh>
        
        {/* Boom stand */}
        <mesh position={[0, -0.68, 0.05]} rotation={[-0.1, 0, -0.05]}>
          <cylinderGeometry args={[0.016, 0.016, 1.45]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.1} />
        </mesh>

        <BindingLabel drumId="crash" pos={[0, 0.35, 0]} />
      </group>

      {/* 8. RIDE CYMBAL */}
      <group position={[0.85, 0.72, 0.15]}>
        <mesh
          ref={el => meshRefs.current.ride = el}
          castShadow={!isPerformance}
          rotation={[-Math.PI / 2, 0.05, 0]}
          onClick={(e) => { e.stopPropagation(); if (isFocused) triggerDrum('ride'); }}
        >
          <cylinderGeometry args={[0.44, 0.44, 0.02, 24]} />
          {isUltra ? (
            <meshPhysicalMaterial 
              color={cymbalColor} 
              metalness={1.0} 
              roughness={0.1}
              clearcoat={1.0}
              clearcoatRoughness={0.05}
              emissive={isDrumTutorial('ride') ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={isDrumTutorial('ride') ? 0.8 : 0}
            />
          ) : (
            <meshStandardMaterial 
              color={cymbalColor} 
              metalness={0.8} 
              roughness={0.2}
              emissive={isDrumTutorial('ride') ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
              emissiveIntensity={isDrumTutorial('ride') ? 0.8 : 0}
            />
          )}
        </mesh>
        
        {/* Ride stand */}
        <mesh position={[0, -0.58, 0.05]} rotation={[-0.05, 0, -0.1]}>
          <cylinderGeometry args={[0.016, 0.016, 1.25]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.1} />
        </mesh>

        <BindingLabel drumId="ride" pos={[0, 0.35, 0]} />
      </group>
    </group>
  );
};
