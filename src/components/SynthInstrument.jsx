import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const SYNTH_KEYS = [
  { note: 'C5', key: 'q', label: 'Q' },
  { note: 'D5', key: 'w', label: 'W' },
  { note: 'E5', key: 'e', label: 'E' },
  { note: 'F5', key: 'r', label: 'R' },
  { note: 'G5', key: 't', label: 'T' },
  { note: 'A5', key: 'y', label: 'Y' },
  { note: 'B5', key: 'u', label: 'U' },
  { note: 'C6', key: 'i', label: 'I' }
];

export const SynthInstrument = ({ 
  isFocused, 
  onFocus, 
  playSynthNote, 
  startSynthNote, 
  stopSynthNote, 
  synthCutoff, 
  synthResonance,
  theme,
  quality,
  darkWoodTexture
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const synthGroup = useRef();

  const isUltra = quality === 'ultra';
  const isPerformance = quality === 'performance';

  const keyRefs = useRef({});
  const knobsRefs = useRef([]);
  const screenWaveformRef = useRef();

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
      const keyObj = SYNTH_KEYS.find(k => k.key === pressedKey);
      if (keyObj) {
        setActiveKeys(prev => new Set(prev).add(keyObj.note));
        startSynthNote(keyObj.note);
      }
    };

    const handleKeyUp = (e) => {
      const releasedKey = e.key.toLowerCase();
      const keyObj = SYNTH_KEYS.find(k => k.key === releasedKey);
      if (keyObj) {
        setActiveKeys(prev => {
          const next = new Set(prev);
          next.delete(keyObj.note);
          return next;
        });
        stopSynthNote(keyObj.note);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isFocused, startSynthNote, stopSynthNote]);

  const handleKeyTrigger = (note) => {
    if (!isFocused) return;
    setActiveKeys(prev => new Set(prev).add(note));
    playSynthNote(note, "4n");

    setTimeout(() => {
      setActiveKeys(prev => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      });
    }, 250);
  };

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    SYNTH_KEYS.forEach(k => {
      const mesh = keyRefs.current[k.note];
      if (mesh) {
        const targetRot = activeKeys.has(k.note) ? 0.08 : 0;
        mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, targetRot, 18 * delta);
        
        const targetY = activeKeys.has(k.note) ? -0.02 : 0;
        mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetY, 18 * delta);
      }
    });

    knobsRefs.current.forEach((knob, idx) => {
      if (knob) {
        if (idx === 0) {
          const angle = ((synthCutoff - 300) / 3700) * (Math.PI * 1.5) - (Math.PI * 0.75);
          knob.rotation.y = THREE.MathUtils.lerp(knob.rotation.y, angle, 10 * delta);
        } else if (idx === 1) {
          const angle = (synthResonance / 10) * (Math.PI * 1.5) - (Math.PI * 0.75);
          knob.rotation.y = THREE.MathUtils.lerp(knob.rotation.y, angle, 10 * delta);
        } else {
          knob.rotation.y = Math.sin(time * 0.5 + idx) * 1.2;
        }
      }
    });

    if (screenWaveformRef.current) {
      const scaleVal = activeKeys.size > 0 ? 1.5 : 0.5;
      const speed = activeKeys.size > 0 ? 30 : 6;
      screenWaveformRef.current.position.y = Math.sin(time * speed) * 0.04 * scaleVal;
      screenWaveformRef.current.scale.y = 1 + Math.cos(time * speed) * 0.3 * scaleVal;
    }

    if (!isFocused && synthGroup.current) {
      synthGroup.current.position.y = Math.sin(time * 1.8) * 0.015;
    } else if (synthGroup.current) {
      synthGroup.current.position.y = THREE.MathUtils.lerp(synthGroup.current.position.y, 0, 10 * delta);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && !isFocused ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, isFocused]);

  const keyWidth = 0.09;
  const keyHeight = 0.05;
  const keyDepth = 0.45;
  const spacing = 0.096;

  const bodyColor = "#34383C";
  const woodColor = theme === 'cyber' ? "#1E2937" : "#8E4F24";
  const highlightColor = theme === 'cyber' ? "#FF00FF" : theme === 'sunset' ? "#FF4500" : "#33CCFF";

  return (
    <group
      ref={synthGroup}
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
      {/* 1. Chassis Body */}
      <mesh castShadow={!isPerformance} receiveShadow={!isPerformance} position={[0, 0.05, 0]}>
        <boxGeometry args={[1.3, 0.12, 0.75]} />
        {isUltra ? (
          <meshPhysicalMaterial 
            color={bodyColor} 
            metalness={0.8} 
            roughness={0.15}
            clearcoat={1.0}
            emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
            emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
          />
        ) : (
          <meshStandardMaterial 
            color={bodyColor} 
            metalness={0.7} 
            roughness={0.3}
            emissive={hovered && !isFocused ? new THREE.Color(highlightColor) : new THREE.Color(0,0,0)}
            emissiveIntensity={hovered && !isFocused ? 0.35 : 0}
          />
        )}
      </mesh>

      {/* Slanted Panel back */}
      <mesh castShadow={!isPerformance} position={[0, 0.16, -0.15]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[1.3, 0.15, 0.45]} />
        <meshStandardMaterial color="#222528" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Retro Wood End Cheeks (Textured) */}
      <mesh castShadow={!isPerformance} position={[-0.67, 0.08, 0]}>
        <boxGeometry args={[0.04, 0.2, 0.78]} />
        <meshStandardMaterial color={woodColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.4} />
      </mesh>
      <mesh castShadow={!isPerformance} position={[0.67, 0.08, 0]}>
        <boxGeometry args={[0.04, 0.2, 0.78]} />
        <meshStandardMaterial color={woodColor} map={!isPerformance ? darkWoodTexture : null} roughness={0.4} />
      </mesh>

      {/* 2. LCD Screen */}
      <group position={[-0.32, 0.21, -0.22]} rotation={[-0.2, 0, 0]}>
        <mesh receiveShadow={!isPerformance}>
          <planeGeometry args={[0.26, 0.1]} />
          <meshStandardMaterial color="#0B1D28" emissive="#104D6B" emissiveIntensity={0.8} roughness={0.1} />
        </mesh>
        <mesh ref={screenWaveformRef} position={[0, 0, 0.002]}>
          <planeGeometry args={[0.22, 0.01]} />
          <meshBasicMaterial color={highlightColor} />
        </mesh>
        <Text position={[0, 0.038, 0.002]} fontSize={0.015} color={highlightColor}>
          ANALOG FILTER ENVELOPE
        </Text>
      </group>

      {/* 3. Glowing Control Knobs */}
      {/* Knob 1 */}
      <group position={[0.05, 0.21, -0.24]} rotation={[-0.2, 0, 0]}>
        <mesh ref={el => knobsRefs.current[0] = el} castShadow={!isPerformance}>
          <cylinderGeometry args={[0.024, 0.024, 0.025, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#555" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.015, 0.01]} scale={[0.005, 0.005, 0.005]}>
          <sphereGeometry />
          <meshBasicMaterial color={highlightColor} />
        </mesh>
        <Text position={[0, 0.05, 0]} fontSize={0.022} color="#AAA">CUTOFF</Text>
      </group>

      {/* Knob 2 */}
      <group position={[0.22, 0.21, -0.24]} rotation={[-0.2, 0, 0]}>
        <mesh ref={el => knobsRefs.current[1] = el} castShadow={!isPerformance}>
          <cylinderGeometry args={[0.024, 0.024, 0.025, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#555" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.015, 0.01]} scale={[0.005, 0.005, 0.005]}>
          <sphereGeometry />
          <meshBasicMaterial color={highlightColor} />
        </mesh>
        <Text position={[0, 0.05, 0]} fontSize={0.022} color="#AAA">RESO</Text>
      </group>

      {/* Knob 3 */}
      <group position={[0.39, 0.21, -0.24]} rotation={[-0.2, 0, 0]}>
        <mesh ref={el => knobsRefs.current[2] = el} castShadow={!isPerformance}>
          <cylinderGeometry args={[0.024, 0.024, 0.025, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#555" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.015, 0.01]} scale={[0.005, 0.005, 0.005]}>
          <sphereGeometry />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <Text position={[0, 0.05, 0]} fontSize={0.022} color="#AAA">LFO SPEED</Text>
      </group>

      {/* Knob 4 */}
      <group position={[0.54, 0.21, -0.24]} rotation={[-0.2, 0, 0]}>
        <mesh ref={el => knobsRefs.current[3] = el} castShadow={!isPerformance}>
          <cylinderGeometry args={[0.024, 0.024, 0.025, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#555" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.015, 0.01]} scale={[0.005, 0.005, 0.005]}>
          <sphereGeometry />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <Text position={[0, 0.05, 0]} fontSize={0.022} color="#AAA">VOLUME</Text>
      </group>

      {/* 4. Mini Keyboard */}
      <group position={[0, 0.08, 0.16]}>
        <mesh position={[0, -0.01, 0]}>
          <boxGeometry args={[1.2, 0.04, 0.44]} />
          <meshStandardMaterial color="#4A2F1D" roughness={0.6} />
        </mesh>

        {SYNTH_KEYS.map((k, i) => {
          const totalWidth = (SYNTH_KEYS.length - 1) * spacing;
          const xPos = (i * spacing) - (totalWidth / 2);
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
                <boxGeometry args={[keyWidth, keyHeight, keyDepth]} />
                <meshStandardMaterial color={isActive ? "#E5E5E5" : "#FFF"} roughness={0.2} />
              </mesh>

              {isFocused && (
                <Text position={[0, 0.035, 0.12]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.04} color={isActive ? highlightColor : "#444"}>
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
