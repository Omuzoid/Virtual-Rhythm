import React, { useRef, useState, useEffect, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useAudio } from '../context/AudioContext';
import { PianoInstrument } from './PianoInstrument';
import { DrumInstrument } from './DrumInstrument';
import { SynthInstrument } from './SynthInstrument';
import { GuitarInstrument } from './GuitarInstrument';
import { SaxInstrument } from './SaxInstrument';
import { FluteInstrument } from './FluteInstrument';
import { ViolinInstrument } from './ViolinInstrument';
import { MarimbaInstrument } from './MarimbaInstrument';
import { ClarinetInstrument } from './ClarinetInstrument';
import { TrumpetInstrument } from './TrumpetInstrument';
import { CelloInstrument } from './CelloInstrument';

// ================= THEME PARAMETERS CONFIGURATION =================
const THEMES = {
  warm: {
    background: '#FAF5ED',
    ambientColor: '#FFF8F0',
    ambientIntensity: 1.25,
    sunColor: '#FFF2E6',
    sunIntensity: 1.5,
    neonCeilingColor: '#FF3399',
    neonCeilingIntensity: 3.5,
    neonSlatColor: '#9933FF',
    neonSlatIntensity: 3.5,
    spotPianoColor: '#FFEAA7',
    spotPianoIntensity: 3.8,
    spotDrumColor: '#FF99CC',
    spotDrumIntensity: 2.8,
    spotSynthColor: '#33CCFF',
    spotSynthIntensity: 3.2,
    wallColor: '#EADCD0',      
    floorColor: '#C68B59',     
    sofaColor: '#E6DFD3',
    cushionLColor: '#FF8A8A',  
    cushionRColor: '#60A5FA',  
    slatColor: '#8C5B3E',
    tableColor: '#B07D5A'
  },
  cyber: {
    background: '#07070A',
    ambientColor: '#111827',
    ambientIntensity: 0.6,
    sunColor: '#00FFFF',
    sunIntensity: 1.0,
    neonCeilingColor: '#00FFFF',
    neonCeilingIntensity: 4.5,
    neonSlatColor: '#FF00FF',
    neonSlatIntensity: 4.5,
    spotPianoColor: '#D946EF',
    spotPianoIntensity: 3.8,
    spotDrumColor: '#06B6D4',
    spotDrumIntensity: 4.0,
    spotSynthColor: '#00FF99',
    spotSynthIntensity: 4.2,
    wallColor: '#1A1A24',
    floorColor: '#08080C',
    sofaColor: '#1E1E24',
    cushionLColor: '#00FFFF',
    cushionRColor: '#FF00FF',
    slatColor: '#1F2937',
    tableColor: '#0F172A'
  },
  sunset: {
    background: '#180B18',
    ambientColor: '#361538',
    ambientIntensity: 1.0,
    sunColor: '#FB923C',
    sunIntensity: 1.3,
    neonCeilingColor: '#FF5500',
    neonCeilingIntensity: 4.0,
    neonSlatColor: '#9D178D',
    neonSlatIntensity: 4.0,
    spotPianoColor: '#F59E0B',
    spotPianoIntensity: 3.6,
    spotDrumColor: '#EC4899',
    spotDrumIntensity: 3.2,
    spotSynthColor: '#8B5CF6',
    spotSynthIntensity: 3.8,
    wallColor: '#3A2222',
    floorColor: '#2B1107',
    sofaColor: '#452D26',
    cushionLColor: '#F97316',
    cushionRColor: '#8B5CF6',
    slatColor: '#402211',
    tableColor: '#2B1107'
  }
};

// 1. Camera & Viewport Controller
const CameraController = ({ focusedInstrument }) => {
  const { camera } = useThree();
  
  const targets = {
    global: {
      position: new THREE.Vector3(0, 4.4, 7.8),
      lookAt: new THREE.Vector3(0, 0.6, 0.5)
    },
    piano: {
      position: new THREE.Vector3(0.7, 2.0, 2.3),
      lookAt: new THREE.Vector3(0.7, 0.7, 0.3)
    },
    drum: {
      position: new THREE.Vector3(-2.8, 1.8, 0.4),
      lookAt: new THREE.Vector3(-3.2, 0.6, -1.4)
    },
    synth: {
      position: new THREE.Vector3(2.5, 1.8, 0.6),
      lookAt: new THREE.Vector3(3.2, 0.95, -0.5)
    },
    guitar: {
      position: new THREE.Vector3(-2.4, 0.5, 3.7),
      lookAt: new THREE.Vector3(-2.8, 0.2, 2.5)
    },
    sax: {
      position: new THREE.Vector3(-1.6, 0.5, 3.9),
      lookAt: new THREE.Vector3(-2.0, 0.2, 2.8)
    },
    flute: {
      position: new THREE.Vector3(-0.9, 0.5, 4.0),
      lookAt: new THREE.Vector3(-1.2, 0.2, 3.0)
    },
    violin: {
      position: new THREE.Vector3(-0.1, 0.5, 4.1),
      lookAt: new THREE.Vector3(-0.4, 0.2, 3.1)
    },
    marimba: {
      position: new THREE.Vector3(0.6, 0.6, 4.1),
      lookAt: new THREE.Vector3(0.6, 0.1, 3.1)
    },
    clarinet: {
      position: new THREE.Vector3(1.3, 0.5, 3.9),
      lookAt: new THREE.Vector3(1.6, 0.2, 2.9)
    },
    trumpet: {
      position: new THREE.Vector3(2.0, 0.5, 3.6),
      lookAt: new THREE.Vector3(2.4, 0.2, 2.6)
    },
    cello: {
      position: new THREE.Vector3(2.8, 0.5, 3.1),
      lookAt: new THREE.Vector3(3.2, 0.2, 2.1)
    }
  };

  const currentTarget = targets[focusedInstrument || 'global'];
  const currentLookAt = useRef(new THREE.Vector3(0, 0.6, 0.5));

  useFrame((state, delta) => {
    camera.position.lerp(currentTarget.position, 4.5 * delta);
    currentLookAt.current.lerp(currentTarget.lookAt, 4.5 * delta);
    camera.lookAt(currentLookAt.current);
  });

  return null;
};

// 2. Background Floating Particles
const FloatingParticles = ({ count = 35, themeName }) => {
  const pointsRef = useRef();
  const particles = useRef([]);

  useEffect(() => {
    particles.current = Array.from({ length: count }, () => ({
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        Math.random() * 5 - 1.5,
        (Math.random() - 0.5) * 8 - 2
      ),
      speedY: 0.15 + Math.random() * 0.25,
      speedX: (Math.random() - 0.5) * 0.1,
      size: 0.05 + Math.random() * 0.08
    }));
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    
    const positions = pointsRef.current.geometry.attributes.position.array;
    const time = state.clock.getElapsedTime();

    particles.current.forEach((p, i) => {
      p.position.y += p.speedY * delta;
      p.position.x += Math.sin(time * 0.8 + i) * p.speedX * delta;
      
      if (p.position.y > 4.5) {
        p.position.y = -1.5;
        p.position.x = (Math.random() - 0.5) * 10;
        p.position.z = (Math.random() - 0.5) * 8 - 2;
      }

      positions[i * 3] = p.position.x;
      positions[i * 3 + 1] = p.position.y;
      positions[i * 3 + 2] = p.position.z;
    });

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  const particleColor = useMemo(() => {
    if (themeName === 'cyber') return new THREE.Color("#00FFFF");
    if (themeName === 'sunset') return new THREE.Color("#FF5500");
    return new THREE.Color("#FF3399");
  }, [themeName]);

  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = 0;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = 0;

    colors[i * 3] = particleColor.r;
    colors[i * 3 + 1] = particleColor.g;
    colors[i * 3 + 2] = particleColor.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial 
        size={0.15} 
        vertexColors 
        transparent 
        opacity={0.6} 
        sizeAttenuation 
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

// 3. Glowing Neon G-Clef Sign
const NeonGClef = ({ neonColor }) => {
  return (
    <group position={[0, 0.4, 0.05]} scale={[0.8, 0.8, 0.8]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.9, 12]} />
        <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={3.5} />
      </mesh>
      <mesh position={[0.08, 0.22, 0]} rotation={[0, 0, 0.6]} castShadow>
        <torusGeometry args={[0.11, 0.014, 8, 24]} />
        <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={3.5} />
      </mesh>
      <mesh position={[-0.09, -0.16, 0]} rotation={[0, 0, -0.6]} castShadow>
        <torusGeometry args={[0.18, 0.014, 8, 24]} />
        <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={3.5} />
      </mesh>
      <mesh position={[-0.17, -0.34, 0]} rotation={[0, 0, 1.2]} castShadow>
        <torusGeometry args={[0.07, 0.012, 8, 16, Math.PI]} />
        <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={3.5} />
      </mesh>
    </group>
  );
};

// 4. Glowing Neon Music Note
const NeonNote = ({ color, position, rotation, scale = [1, 1, 1] }) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow position={[-0.04, -0.1, 0]} rotation={[Math.PI / 2, 0.25, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.02, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3.5} />
      </mesh>
      <mesh position={[0.01, 0.02, 0]}>
        <boxGeometry args={[0.014, 0.22, 0.014]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3.5} />
      </mesh>
      <mesh position={[0.05, 0.11, 0]} rotation={[0, 0, -0.4]}>
        <boxGeometry args={[0.08, 0.016, 0.014]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3.5} />
      </mesh>
    </group>
  );
};

// 5. Hanging Pendant Lamps
const PendantLamp = ({ position }) => {
  return (
    <group position={position}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 1.8, 8]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.08, 12]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.15} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.038, 12, 12]} />
        <meshPhysicalMaterial 
          color="#FFD699" 
          emissive="#FF8822" 
          emissiveIntensity={4.0} 
          roughness={0.05}
        />
      </mesh>
      <pointLight distance={3.5} intensity={2.0} color="#FF8822" />
    </group>
  );
};

// 6. Arched window frame component
const ArchedWindow = () => {
  return (
    <group position={[-6.44, 2.3, 0]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow>
        <boxGeometry args={[3.2, 0.06, 0.08]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
      </mesh>
      <mesh position={[-1.6, -1.2, 0]}>
        <boxGeometry args={[0.08, 2.4, 0.08]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
      </mesh>
      <mesh position={[1.6, -1.2, 0]}>
        <boxGeometry args={[0.08, 2.4, 0.08]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
      </mesh>
      <mesh position={[0, -2.4, 0]}>
        <boxGeometry args={[3.4, 0.08, 0.16]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
      </mesh>
      {[-1.6, -0.4, 0.8].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]}>
          <boxGeometry args={[3.2, 0.04, 0.06]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, -1.2, 0]}>
        <boxGeometry args={[0.04, 2.4, 0.06]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI]}>
        <ringGeometry args={[1.56, 1.64, 32, 1, 0, Math.PI]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// 7. Floating wooden wall shelves
const WallShelf = ({ position, woodTexture }) => {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.03, 0.22]} />
        <meshStandardMaterial map={woodTexture} color="#8E5224" roughness={0.5} />
      </mesh>
      <mesh position={[-0.55, -0.06, -0.08]}>
        <boxGeometry args={[0.02, 0.1, 0.02]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0.55, -0.06, -0.08]}>
        <boxGeometry args={[0.02, 0.1, 0.02]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <group position={[-0.35, 0.08, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.04, 0.14, 0.14]} />
          <meshStandardMaterial color="#2563EB" roughness={0.7} />
        </mesh>
        <mesh position={[0.05, 0, 0]}>
          <boxGeometry args={[0.03, 0.16, 0.15]} />
          <meshStandardMaterial color="#DC2626" roughness={0.7} />
        </mesh>
        <mesh position={[0.1, -0.02, 0.02]} rotation={[0, 0, -0.25]}>
          <boxGeometry args={[0.04, 0.13, 0.13]} />
          <meshStandardMaterial color="#EAB308" roughness={0.7} />
        </mesh>
      </group>
      <group position={[0.35, 0.05, 0.02]}>
        <mesh>
          <cylinderGeometry args={[0.06, 0.045, 0.1, 10]} />
          <meshStandardMaterial color="#F3F4F6" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#16A34A" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};

// 8. Vintage Microphone Stand
const VintageMicrophone = ({ position, rotation }) => {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow position={[0, -0.58, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.02, 12]} />
        <meshStandardMaterial color="#2d2d2d" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 1.4, 8]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.95} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#2d2d2d" />
      </mesh>
      <group position={[0, 0.82, 0]} rotation={[0.4, 0, 0]}>
        <mesh castShadow position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.22, 8]} />
          <meshStandardMaterial color="#c0c0c0" metalness={0.95} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.04, 0.006, 8, 16]} />
          <meshStandardMaterial color="#2d2d2d" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.18, 0.01]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.06, 12]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.22, 0.01]} castShadow>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial color="#e0e0e0" metalness={0.95} roughness={0.08} />
        </mesh>
      </group>
    </group>
  );
};

// 9. Studio Headphones (resting on sofa)
const StudioHeadphones = ({ position, rotation }) => {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[-0.07, 0, 0]} castShadow>
        <boxGeometry args={[0.028, 0.06, 0.045]} />
        <meshStandardMaterial color="#222" roughness={0.5} />
      </mesh>
      <mesh position={[-0.05, 0, 0]}>
        <boxGeometry args={[0.012, 0.05, 0.035]} />
        <meshStandardMaterial color="#111" roughness={0.8} />
      </mesh>
      <mesh position={[0.07, 0, 0]} castShadow>
        <boxGeometry args={[0.028, 0.06, 0.045]} />
        <meshStandardMaterial color="#222" roughness={0.5} />
      </mesh>
      <mesh position={[0.05, 0, 0]}>
        <boxGeometry args={[0.012, 0.05, 0.035]} />
        <meshStandardMaterial color="#111" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.04, 0]} rotation={[0, 0, Math.PI]}>
        <ringGeometry args={[0.066, 0.074, 16, 1, 0, Math.PI]} />
        <meshStandardMaterial color="#222" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// 10. Hard-shell Guitar Case Leaning
const GuitarCase = ({ position, rotation }) => {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow position={[0, 0.3, 0]}>
        <boxGeometry args={[0.34, 0.6, 0.16]} />
        <meshStandardMaterial color="#1c1c1f" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[0, 0.72, -0.02]}>
        <boxGeometry args={[0.22, 0.38, 0.14]} />
        <meshStandardMaterial color="#1c1c1f" roughness={0.85} />
      </mesh>
      <mesh position={[0.18, 0.45, 0]}>
        <boxGeometry args={[0.02, 0.08, 0.02]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
      </mesh>
      {[-0.18, 0.18].map((x, idx) => (
        [0.2, 0.5, 0.8].map((y, yidx) => (
          <mesh key={`${idx}-${yidx}`} position={[x, y, 0]} scale={[0.008, 0.008, 0.008]}>
            <sphereGeometry />
            <meshBasicMaterial color="#D4AF37" />
          </mesh>
        ))
      ))}
    </group>
  );
};

// 11. Sheet Music Stand
const SheetMusicStand = ({ position, rotation, sheetMusicTexture }) => {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow position={[0, -0.58, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.02, 10]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 1.2, 8]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.6} />
      </mesh>
      <group position={[0, 0.65, 0]} rotation={[0.4, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.32, 0.015]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.155, 0.015]}>
          <boxGeometry args={[0.42, 0.02, 0.04]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[0.38, 0.28]} />
          <meshStandardMaterial map={sheetMusicTexture} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
};

// 12. Jigglypuff Photo Frame
const JigglypuffFrame = ({ texture, quality }) => {
  const isUltra = quality === 'ultra';
  
  return (
    <group position={[6.44, 2.3, -0.6]} rotation={[0, -Math.PI / 2, 0]}>
      {/* Outer Sleek Black Frame */}
      <mesh castShadow>
        <boxGeometry args={[1.2, 1.2, 0.04]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.6} />
      </mesh>
      
      {/* Inner Gold Accent Rim */}
      <mesh position={[0, 0, 0.015]}>
        <boxGeometry args={[1.06, 1.06, 0.01]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.15} />
      </mesh>

      {/* White Matte Border (Passpartout) */}
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[1.0, 1.0]} />
        <meshStandardMaterial color="#FAF9F6" roughness={0.8} />
      </mesh>

      {/* Jigglypuff Photo Face */}
      {texture && (
        <mesh position={[0, 0, 0.023]}>
          <planeGeometry args={[0.8, 0.8]} />
          <meshStandardMaterial map={texture} roughness={0.35} />
        </mesh>
      )}

      {/* Glossy Reflective Glass Sheet */}
      {isUltra && (
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[1.0, 1.0]} />
          <meshPhysicalMaterial 
            color="#ffffff"
            transparent 
            opacity={0.15} 
            transmission={0.9} 
            roughness={0.05} 
            metalness={0.1}
          />
        </mesh>
      )}
    </group>
  );
};

// 13. High Fidelity Monstera / Curved Leaf Plant
const HighFidelityPlant = ({ potColor }) => {
  return (
    <group>
      <mesh castShadow position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.22, 0.15, 0.36, 16]} />
        <meshStandardMaterial color={potColor} roughness={0.4} metalness={0.1} />
      </mesh>
      <mesh castShadow position={[0, 0.35, 0]} rotation={[Math.PI/2, 0, 0]}>
        <torusGeometry args={[0.21, 0.02, 8, 24]} />
        <meshStandardMaterial color={potColor} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.33, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.02, 12]} />
        <meshStandardMaterial color="#3d2a1c" roughness={0.9} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => {
        const angle = (i * Math.PI * 2) / 8;
        const radius = 0.12 + Math.random() * 0.1;
        const length = 0.35 + Math.random() * 0.15;
        const dip = 0.2 + Math.random() * 0.4;
        
        return (
          <group 
            key={i} 
            position={[Math.cos(angle) * radius, 0.36, Math.sin(angle) * radius]} 
            rotation={[dip, -angle + Math.PI/2, (Math.random() - 0.5) * 0.3]}
          >
            <mesh castShadow>
              <cylinderGeometry args={[0.008, 0.014, length, 8]} position={[0, length/2, 0]} />
              <meshStandardMaterial color="#224D28" roughness={0.8} />
            </mesh>
            <mesh castShadow position={[0, length, 0.01]} rotation={[-0.2, 0, 0]}>
              <cylinderGeometry args={[0.08, 0.005, length * 0.8, 12, 1, true]} />
              <meshStandardMaterial color="#2E6B3E" roughness={0.65} metalness={0.05} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// 13. Room Interior Environment Component
const RoomEnvironment = ({ 
  theme, 
  quality, 
  woodTexture, 
  darkWoodTexture, 
  stuccoNormalMap,
  createPosterTex,
  feelPosterTex,
  inspirePosterTex,
  gardenTexture,
  sheetMusicTexture,
  jigglypuffTex
}) => {
  const activeParams = THEMES[theme || 'warm'];
  const isUltra = quality === 'ultra';
  const isPerformance = quality === 'performance';

  const wallMat = useMemo(() => {
    return (
      <meshStandardMaterial 
        color={activeParams.wallColor} 
        roughness={0.8}
        normalMap={!isPerformance ? stuccoNormalMap : null}
        normalScale={new THREE.Vector2(0.04, 0.04)}
      />
    );
  }, [activeParams.wallColor, isPerformance, stuccoNormalMap]);

  const floorMat = useMemo(() => {
    if (isPerformance) {
      return <meshStandardMaterial color={activeParams.floorColor} roughness={0.6} />;
    }
    return (
      <meshStandardMaterial 
        map={woodTexture} 
        color={activeParams.floorColor} 
        roughness={isUltra ? 0.22 : 0.4} 
        metalness={isUltra ? 0.12 : 0.05} 
      />
    );
  }, [activeParams.floorColor, isUltra, isPerformance, woodTexture]);

  return (
    <group>
      {/* 3D Wood Planks Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]}>
        <planeGeometry args={[16, 12]} />
        {floorMat}
      </mesh>

      {/* Plaster Walls (Stucco normal mapping) */}
      <mesh receiveShadow position={[0, 2.4, -4.5]}>
        <planeGeometry args={[16, 6]} />
        {wallMat}
      </mesh>
      <mesh receiveShadow position={[-6.5, 2.4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[12, 6]} />
        {wallMat}
      </mesh>
      <mesh receiveShadow position={[6.5, 2.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[12, 6]} />
        {wallMat}
      </mesh>

      {/* Sunny Garden Emissive Scene behind window */}
      <mesh position={[-6.48, 2.4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[4.2, 4.8]} />
        <meshBasicMaterial map={gardenTexture} side={THREE.DoubleSide} />
      </mesh>
      {/* White Arched window frame */}
      <ArchedWindow />

      {/* Ceiling Neon Light Strips */}
      <mesh position={[0, 4.4, -4.45]}>
        <boxGeometry args={[13, 0.08, 0.08]} />
        <meshStandardMaterial 
          color={activeParams.neonCeilingColor} 
          emissive={activeParams.neonCeilingColor} 
          emissiveIntensity={activeParams.neonCeilingIntensity} 
        />
      </mesh>
      <mesh position={[0, 4.42, -4.43]}>
        <boxGeometry args={[11, 0.04, 0.04]} />
        <meshStandardMaterial 
          color={activeParams.neonSlatColor} 
          emissive={activeParams.neonSlatColor} 
          emissiveIntensity={activeParams.neonSlatIntensity} 
        />
      </mesh>

      {/* Floating Neon Music Notes */}
      <NeonNote color="#FF3399" position={[-1.7, 3.3, -4.43]} rotation={[0, 0, 0.1]} scale={[0.8, 0.8, 0.8]} />
      <NeonNote color="#F59E0B" position={[-0.6, 3.4, -4.43]} rotation={[0, 0, -0.15]} scale={[0.8, 0.8, 0.8]} />
      <NeonNote color="#00FFFF" position={[0.5, 3.3, -4.43]} rotation={[0, 0, 0.25]} scale={[0.8, 0.8, 0.8]} />
      <NeonNote color="#FF7700" position={[2.1, 3.4, -4.43]} rotation={[0, 0, -0.2]} scale={[0.8, 0.8, 0.8]} />
      <NeonNote color="#9933FF" position={[-4.3, 3.2, -4.43]} rotation={[0, 0, 0.3]} scale={[0.8, 0.8, 0.8]} />
      <NeonNote color="#FF3399" position={[-6.4, 3.0, -1.8]} rotation={[0, Math.PI / 2, 0.15]} scale={[0.8, 0.8, 0.8]} />
      <NeonNote color="#00FFFF" position={[6.4, 2.9, -1.2]} rotation={[0, -Math.PI / 2, -0.1]} scale={[0.8, 0.8, 0.8]} />

      {/* Hanging Pendant Bulbs over table */}
      <PendantLamp position={[2.7, 2.5, -0.6]} />
      <PendantLamp position={[3.3, 2.7, -1.0]} />
      <PendantLamp position={[3.9, 2.4, -0.4]} />

      {/* Floating Wall Shelves */}
      <WallShelf position={[-3.3, 1.8, -4.43]} woodTexture={woodTexture} />
      <WallShelf position={[-3.3, 2.6, -4.43]} woodTexture={woodTexture} />

      {/* Sheet Music Stand next to violin/piano */}
      <SheetMusicStand position={[-0.9, 0.1, 1.8]} rotation={[0, 0.4, 0]} sheetMusicTexture={sheetMusicTexture} />

      {/* Vintage Microphone Stand */}
      <VintageMicrophone position={[1.8, 0.2, 1.4]} rotation={[0, -0.6, 0]} />

      {/* Hard-shell Guitar Case leaning next to Sofa */}
      <GuitarCase position={[-5.3, -0.1, 2.0]} rotation={[0.2, 0.4, -0.1]} />

      {/* 3 Framed Posters (CREATE, FEEL, INSPIRE) */}
      <group position={[-1.7, 2.3, -4.44]}>
        <mesh castShadow={!isPerformance}>
          <boxGeometry args={[0.74, 1.14, 0.02]} />
          <meshStandardMaterial color="#0A0A0F" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[0.7, 1.1]} />
          <meshStandardMaterial map={createPosterTex} roughness={0.2} emissive="#FF3399" emissiveIntensity={0.15} />
        </mesh>
      </group>
      <group position={[-0.6, 2.3, -4.44]}>
        <mesh castShadow={!isPerformance}>
          <boxGeometry args={[0.74, 1.14, 0.02]} />
          <meshStandardMaterial color="#0A0A0F" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[0.7, 1.1]} />
          <meshStandardMaterial map={feelPosterTex} roughness={0.2} emissive="#9933FF" emissiveIntensity={0.15} />
        </mesh>
      </group>
      <group position={[0.5, 2.3, -4.44]}>
        <mesh castShadow={!isPerformance}>
          <boxGeometry args={[0.74, 1.14, 0.02]} />
          <meshStandardMaterial color="#0A0A0F" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[0.7, 1.1]} />
          <meshStandardMaterial map={inspirePosterTex} roughness={0.2} emissive="#00FFFF" emissiveIntensity={0.15} />
        </mesh>
      </group>

      {/* Neon pink "Good Vibes" Sign */}
      <group position={[4.6, 2.8, -4.43]} rotation={[0, 0, -0.04]}>
        <mesh opacity={0.15} transparent>
          <boxGeometry args={[2.1, 0.6, 0.01]} />
          <meshPhysicalMaterial color="#FF3399" transmission={0.9} roughness={0.1} />
        </mesh>
        <Suspense fallback={null}>
          <Text
            position={[0, 0, 0.01]}
            fontSize={0.24}
            color="#FF3399"
            material-emissive="#FF3399"
            material-emissiveIntensity={4.5}
            anchorX="center"
            anchorY="middle"
          >
            Good Vibes
          </Text>
        </Suspense>
      </group>

      {/* Slat Wall with G-Clef */}
      <group position={[2.4, 1.9, -4.48]}>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[(i - 4) * 0.15, 0, 0]} castShadow={!isPerformance}>
            <boxGeometry args={[0.06, 3.2, 0.04]} />
            <meshStandardMaterial 
              map={!isPerformance ? woodTexture : null}
              color={activeParams.slatColor} 
              roughness={0.5} 
            />
          </mesh>
        ))}
        <NeonGClef neonColor={activeParams.neonSlatColor} />
      </group>

      {/* Vinyl Record Frames */}
      <group position={[4.5, 2.1, -4.46]}>
        <group position={[-0.5, 0.4, 0]}>
          <mesh castShadow={!isPerformance}>
            <boxGeometry args={[0.62, 0.62, 0.02]} />
            <meshStandardMaterial 
              map={!isPerformance ? darkWoodTexture : null} 
              color={theme === 'cyber' ? '#1F2937' : '#3E2B1E'} 
              roughness={0.6} 
            />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <cylinderGeometry args={[0.22, 0.22, 0.01, 24]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#111" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.021]}>
            <cylinderGeometry args={[0.06, 0.06, 0.01, 12]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color={activeParams.neonCeilingColor} roughness={0.6} />
          </mesh>
        </group>
        <group position={[0.5, 0.4, 0]}>
          <mesh castShadow={!isPerformance}>
            <boxGeometry args={[0.62, 0.62, 0.02]} />
            <meshStandardMaterial 
              map={!isPerformance ? darkWoodTexture : null}
              color={theme === 'cyber' ? '#1F2937' : '#3E2B1E'} 
              roughness={0.6} 
            />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <cylinderGeometry args={[0.22, 0.22, 0.01, 24]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#111" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.021]}>
            <cylinderGeometry args={[0.06, 0.06, 0.01, 12]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color={activeParams.neonSlatColor} roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* Modern Sofa */}
      <group position={[-4.5, -0.2, 0.8]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow={!isPerformance} position={[0, 0.12, 0]}>
          <boxGeometry args={[1.2, 0.28, 2.6]} />
          <meshStandardMaterial color={activeParams.sofaColor} roughness={0.8} />
        </mesh>
        <mesh castShadow={!isPerformance} position={[-0.45, 0.5, 0]}>
          <boxGeometry args={[0.3, 0.6, 2.6]} />
          <meshStandardMaterial color={activeParams.sofaColor} roughness={0.8} />
        </mesh>
        <mesh castShadow={!isPerformance} position={[0, 0.35, -1.25]}>
          <boxGeometry args={[1.1, 0.45, 0.22]} />
          <meshStandardMaterial color={activeParams.sofaColor} roughness={0.8} />
        </mesh>
        <mesh castShadow={!isPerformance} position={[0, 0.35, 1.25]}>
          <boxGeometry args={[1.1, 0.45, 0.22]} />
          <meshStandardMaterial color={activeParams.sofaColor} roughness={0.8} />
        </mesh>
        <mesh castShadow={!isPerformance} position={[0.1, 0.32, -0.6]} rotation={[0, 0, 0.1]}>
          <boxGeometry args={[0.8, 0.15, 0.9]} />
          <meshStandardMaterial color={activeParams.cushionLColor} roughness={0.7} />
        </mesh>
        <mesh castShadow={!isPerformance} position={[0.1, 0.32, 0.6]} rotation={[0, 0, -0.1]}>
          <boxGeometry args={[0.8, 0.15, 0.9]} />
          <meshStandardMaterial color={activeParams.cushionRColor} roughness={0.7} />
        </mesh>
        {/* Studio Headphones resting on sofa left cushion */}
        <StudioHeadphones position={[0.1, 0.4, -0.6]} rotation={[0.2, 0.4, 0.1]} />
      </group>

      {/* Synth Table */}
      <group position={[3.3, -0.3, -0.6]} rotation={[0, 0, 0]}>
        <mesh castShadow={!isPerformance} position={[0, 0.32, 0]}>
          <boxGeometry args={[1.5, 0.06, 0.8]} />
          <meshStandardMaterial 
            map={!isPerformance ? woodTexture : null}
            color={activeParams.tableColor} 
            roughness={0.4} 
          />
        </mesh>
        {[-0.68, 0.68].map((x, xi) => (
          [-0.32, 0.32].map((z, zi) => (
            <mesh key={`${xi}-${zi}`} position={[x, 0, z]} castShadow={!isPerformance}>
              <cylinderGeometry args={[0.03, 0.03, 0.64]} />
              <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
            </mesh>
          ))
        ))}
        <mesh position={[-0.55, 0.39, 0.18]} castShadow={!isPerformance}>
          <cylinderGeometry args={[0.035, 0.035, 0.08]} />
          <meshStandardMaterial color={activeParams.cushionLColor} roughness={0.2} />
        </mesh>
        <group position={[0.6, 0.35, 0.22]}>
          <mesh castShadow={!isPerformance}>
            <cylinderGeometry args={[0.06, 0.04, 0.08, 10]} />
            <meshStandardMaterial color="#CD7F32" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.035, 6, 6]} />
            <meshStandardMaterial color="#557A46" roughness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Monstera plant */}
      <group position={[-5, -0.6, -1.8]}>
        <HighFidelityPlant potColor={theme === 'cyber' ? '#27272A' : '#CD7F32'} />
      </group>
      {/* Snake plant */}
      <group position={[4.3, -0.6, 0.8]}>
        <HighFidelityPlant potColor={theme === 'cyber' ? '#1F2937' : '#DCE3E6'} />
      </group>
      
      {/* Jigglypuff Photo Frame on right wall above synth desk */}
      <JigglypuffFrame texture={jigglypuffTex} quality={quality} />
    </group>
  );
};

export const VirtualRoom = ({ 
  focusedInstrument, 
  setFocusedInstrument,
  activeTutorialNote,
  onPlayNote,
  onPlayDrum
}) => {
  const {
    playPianoNote,
    playDrumHit,
    playGuitarNote,
    playSaxNote,
    playFluteNote,
    playViolinNote,
    playMarimbaNote,
    playClarinetNote,
    playTrumpetNote,
    playCelloNote,
    playSynthNote,
    startSynthNote,
    stopSynthNote,
    synthCutoff,
    synthResonance,
    visualTheme,
    graphicsQuality
  } = useAudio();

  const themeParams = THEMES[visualTheme || 'warm'];
  const isUltra = graphicsQuality === 'ultra';
  const isPerformance = graphicsQuality === 'performance';

  // Load Jigglypuff texture asynchronously
  const [jigglypuffTex, setJigglypuffTex] = useState(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load('/jigglypuff.png', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      setJigglypuffTex(tex);
    }, undefined, (err) => {
      console.error("Failed to load jigglypuff texture", err);
    });
  }, []);

  // Helper function to create canvas textures for posters
  const createPosterTexture = (text, waveColor) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');
    
    const grad = ctx.createLinearGradient(0, 0, 0, 384);
    grad.addColorStop(0, '#0F0C20');
    grad.addColorStop(1, '#05030A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 384);
    
    ctx.fillStyle = waveColor;
    ctx.globalAlpha = 0.15;
    ctx.beginPath();
    ctx.arc(128, 220, 75, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    ctx.strokeStyle = waveColor;
    ctx.lineWidth = 3.5;
    ctx.shadowColor = waveColor;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let x = 10; x < 246; x++) {
      const envelope = Math.sin((x - 10) / 236 * Math.PI);
      const y = 220 + Math.sin(x * 0.12) * 32 * envelope * Math.cos(x * 0.02);
      if (x === 10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 128, 90);
    
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  };

  // 1. Procedural Poster Textures (CREATE, FEEL, INSPIRE)
  const createPosterTex = useMemo(() => createPosterTexture('CREATE', '#FF3399'), []);
  const feelPosterTex = useMemo(() => createPosterTexture('FEEL', '#9933FF'), []);
  const inspirePosterTex = useMemo(() => createPosterTexture('INSPIRE', '#00FFFF'), []);

  // 2. Procedural Garden Backdrop Texture
  const gardenTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#53C2FF');
    grad.addColorStop(0.5, '#FFF2D4');
    grad.addColorStop(1, '#66BB6A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    
    ctx.fillStyle = '#FFE596';
    ctx.beginPath();
    ctx.arc(380, 200, 75, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#2E7D32';
    for (let i = 0; i < 15; i++) {
      const cx = Math.random() * 512;
      const cy = 350 + Math.random() * 100;
      const cr = 45 + Math.random() * 50;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.fillStyle = '#4CAF50';
    for (let i = 0; i < 10; i++) {
      const cx = Math.random() * 512;
      const cy = 380 + Math.random() * 80;
      const cr = 35 + Math.random() * 40;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
    
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, []);

  // 3. Procedural Sheet Music Texture
  const sheetMusicTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(0, 0, 256, 256);
    
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    
    const drawStave = (y) => {
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(15, y + i * 8);
        ctx.lineTo(241, y + i * 8);
        ctx.stroke();
      }
    };
    
    drawStave(40);
    drawStave(100);
    drawStave(160);
    
    ctx.fillStyle = '#111';
    const drawNote = (x, y) => {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 4, y);
      ctx.lineTo(x + 4, y - 20);
      ctx.stroke();
    };
    
    drawNote(40, 48);
    drawNote(70, 56);
    drawNote(100, 40);
    drawNote(130, 48);
    
    drawNote(50, 108);
    drawNote(80, 116);
    drawNote(110, 100);
    drawNote(140, 108);
    
    drawNote(60, 168);
    drawNote(90, 176);
    drawNote(120, 160);
    drawNote(150, 168);

    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, []);

  // 4. Procedural Wood Grain Texture (Light Oak)
  const woodTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#EBE3D0';
    ctx.fillRect(0, 0, 512, 512);
    
    ctx.strokeStyle = '#D1C2A5';
    for (let i = 0; i < 150; i++) {
      ctx.beginPath();
      let x = Math.random() * 512;
      ctx.moveTo(x, 0);
      for (let y = 0; y <= 512; y += 20) {
        x += Math.sin(y * 0.035 + i) * 0.6;
        ctx.lineTo(x, y);
      }
      ctx.lineWidth = 0.5 + Math.random() * 1.5;
      ctx.stroke();
    }
    
    ctx.strokeStyle = '#BAAC8D';
    ctx.lineWidth = 2.5;
    for (let x = 0; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }, []);

  // 5. Procedural Dark Mahogany wood
  const darkWoodTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#4D240E';
    ctx.fillRect(0, 0, 512, 512);
    
    ctx.strokeStyle = '#311608';
    for (let i = 0; i < 160; i++) {
      ctx.beginPath();
      let x = Math.random() * 512;
      ctx.moveTo(x, 0);
      for (let y = 0; y <= 512; y += 15) {
        x += Math.sin(y * 0.04 + i) * 0.5;
        ctx.lineTo(x, y);
      }
      ctx.lineWidth = 0.5 + Math.random() * 1.2;
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }, []);

  // 6. Stucco wall micro normal map
  const stuccoNormalMap = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(256, 256);
    const data = imgData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 128 + (Math.random() - 0.5) * 30; // X
      data[i + 1] = 128 + (Math.random() - 0.5) * 30; // Y
      data[i + 2] = 255; // Z
      data[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
  }, []);

  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows={!isPerformance}
        camera={{ position: [0, 4.4, 7.8], fov: 45 }}
        gl={{ 
          antialias: true, 
          alpha: false, 
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15
        }}
      >
        <color attach="background" args={[themeParams.background]} />
        
        <CameraController focusedInstrument={focusedInstrument} />
        
        <FloatingParticles count={isPerformance ? 15 : 45} themeName={visualTheme} />

        <ambientLight 
          intensity={themeParams.ambientIntensity} 
          color={themeParams.ambientColor} 
        />
        
        <directionalLight
          castShadow={!isPerformance}
          position={[6, 9, 4]}
          intensity={themeParams.sunIntensity}
          color={themeParams.sunColor}
          shadow-mapSize-width={isUltra ? 2048 : 1024}
          shadow-mapSize-height={isUltra ? 2048 : 1024}
          shadow-camera-far={25}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
          shadow-bias={-0.0005}
        />

        <spotLight
          position={[-3.5, 4.0, -2]}
          angle={0.7}
          penumbra={0.9}
          intensity={themeParams.spotDrumIntensity}
          color={themeParams.spotDrumColor}
          castShadow={!isPerformance}
          shadow-mapSize-width={isUltra ? 2048 : 1024}
          shadow-mapSize-height={isUltra ? 2048 : 1024}
          shadow-bias={-0.0002}
        />

        <spotLight
          position={[3.3, 3.8, -0.6]}
          angle={0.6}
          penumbra={0.8}
          intensity={themeParams.spotSynthIntensity}
          color={themeParams.spotSynthColor}
          castShadow={!isPerformance}
          shadow-mapSize-width={isUltra ? 2048 : 1024}
          shadow-mapSize-height={isUltra ? 2048 : 1024}
          shadow-bias={-0.0002}
        />

        <spotLight
          position={[0.7, 4.5, 0.4]}
          angle={0.8}
          penumbra={0.9}
          intensity={themeParams.spotPianoIntensity}
          color={themeParams.spotPianoColor}
          castShadow={!isPerformance}
          shadow-mapSize-width={isUltra ? 2048 : 1024}
          shadow-mapSize-height={isUltra ? 2048 : 1024}
          shadow-bias={-0.0002}
        />

        {/* 4. Room Geometry & Decorative Props */}
        <RoomEnvironment 
          theme={visualTheme} 
          quality={graphicsQuality}
          woodTexture={woodTexture}
          darkWoodTexture={darkWoodTexture}
          stuccoNormalMap={stuccoNormalMap}
          createPosterTex={createPosterTex}
          feelPosterTex={feelPosterTex}
          inspirePosterTex={inspirePosterTex}
          gardenTexture={gardenTexture}
          sheetMusicTexture={sheetMusicTexture}
          jigglypuffTex={jigglypuffTex}
        />

        {/* Central Decorative Rug */}
        <mesh position={[0.2, -0.575, 2.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0, 3.4, 64]} />
          <meshStandardMaterial 
            color={visualTheme === 'cyber' ? '#1F2937' : visualTheme === 'sunset' ? '#523B33' : '#D1C2A5'} 
            roughness={0.95} 
          />
        </mesh>

        {/* Piano (Center Back) */}
        <group position={[-0.35, -0.07, 0]} rotation={[0, 0.35, 0]} scale={[0.9, 0.9, 0.9]}>
          <Suspense fallback={null}>
            <PianoInstrument 
              isFocused={focusedInstrument === 'piano'} 
              onFocus={() => setFocusedInstrument('piano')} 
              activeTutorialNote={focusedInstrument === 'piano' ? activeTutorialNote : null}
              onPlayNote={onPlayNote}
              playPianoNote={playPianoNote}
              theme={visualTheme}
              quality={graphicsQuality}
            />
          </Suspense>
          {/* Decorative Plant Pot on piano back-right corner */}
          <group position={[1.4, 0.65, -0.9]} scale={[0.8, 0.8, 0.8]}>
            <mesh>
              <cylinderGeometry args={[0.07, 0.05, 0.12, 10]} />
              <meshStandardMaterial color="#D1B894" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.07, 0]}>
              <sphereGeometry args={[0.065, 8, 8]} />
              <meshStandardMaterial color="#224D28" roughness={0.8} />
            </mesh>
          </group>
        </group>

        {/* Drum Kit */}
        <group position={[-3.2, 0.5, -2.0]} rotation={[0, 0.6, 0]} scale={[0.9, 0.9, 0.9]}>
          <Suspense fallback={null}>
            <DrumInstrument 
              isFocused={focusedInstrument === 'drum'} 
              onFocus={() => setFocusedInstrument('drum')} 
              activeTutorialNote={focusedInstrument === 'drum' ? activeTutorialNote : null}
              onPlayDrum={onPlayDrum}
              playDrumHit={playDrumHit}
              theme={visualTheme}
              quality={graphicsQuality}
            />
          </Suspense>
        </group>

        {/* Synthesizer */}
        <group position={[3.3, 0.05, -0.6]} rotation={[0, -0.1, 0]} scale={[0.65, 0.65, 0.65]}>
          <Suspense fallback={null}>
            <SynthInstrument 
              isFocused={focusedInstrument === 'synth'} 
              onFocus={() => setFocusedInstrument('synth')} 
              playSynthNote={playSynthNote}
              startSynthNote={startSynthNote}
              stopSynthNote={stopSynthNote}
              synthCutoff={synthCutoff}
              synthResonance={synthResonance}
              theme={visualTheme}
              quality={graphicsQuality}
              darkWoodTexture={darkWoodTexture}
            />
          </Suspense>
        </group>

        {/* Guitar */}
        <group position={[-2.8, -0.2, 2.5]} rotation={[0, 0.6, 0]} scale={[0.95, 0.95, 0.95]}>
          <Suspense fallback={null}>
            <GuitarInstrument 
              isFocused={focusedInstrument === 'guitar'}
              onFocus={() => setFocusedInstrument('guitar')}
              activeTutorialNote={focusedInstrument === 'guitar' ? activeTutorialNote : null}
              onPlayNote={onPlayNote}
              playGuitarNote={playGuitarNote}
              woodTexture={woodTexture}
              darkWoodTexture={darkWoodTexture}
              theme={visualTheme}
              quality={graphicsQuality}
            />
          </Suspense>
        </group>

        {/* Saxophone */}
        <group position={[-2.0, -0.2, 2.8]} rotation={[0, 0.4, 0]} scale={[0.95, 0.95, 0.95]}>
          <Suspense fallback={null}>
            <SaxInstrument 
              isFocused={focusedInstrument === 'sax'}
              onFocus={() => setFocusedInstrument('sax')}
              activeTutorialNote={focusedInstrument === 'sax' ? activeTutorialNote : null}
              onPlayNote={onPlayNote}
              playSaxNote={playSaxNote}
              theme={visualTheme}
              quality={graphicsQuality}
            />
          </Suspense>
        </group>

        {/* Flute */}
        <group position={[-1.2, -0.2, 3.0]} rotation={[0, 0.2, 0]} scale={[0.95, 0.95, 0.95]}>
          <Suspense fallback={null}>
            <FluteInstrument 
              isFocused={focusedInstrument === 'flute'}
              onFocus={() => setFocusedInstrument('flute')}
              activeTutorialNote={focusedInstrument === 'flute' ? activeTutorialNote : null}
              onPlayNote={onPlayNote}
              playFluteNote={playFluteNote}
              theme={visualTheme}
              quality={graphicsQuality}
            />
          </Suspense>
        </group>

        {/* Violin */}
        <group position={[-0.4, -0.2, 3.1]} rotation={[0, 0, 0]} scale={[0.95, 0.95, 0.95]}>
          <Suspense fallback={null}>
            <ViolinInstrument 
              isFocused={focusedInstrument === 'violin'}
              onFocus={() => setFocusedInstrument('violin')}
              activeTutorialNote={focusedInstrument === 'violin' ? activeTutorialNote : null}
              onPlayNote={onPlayNote}
              playViolinNote={playViolinNote}
              woodTexture={woodTexture}
              darkWoodTexture={darkWoodTexture}
              theme={visualTheme}
              quality={graphicsQuality}
            />
          </Suspense>
        </group>

        {/* Marimba */}
        <group position={[0.6, -0.2, 3.1]} rotation={[0, -0.1, 0]} scale={[0.95, 0.95, 0.95]}>
          <Suspense fallback={null}>
            <MarimbaInstrument 
              isFocused={focusedInstrument === 'marimba'}
              onFocus={() => setFocusedInstrument('marimba')}
              activeTutorialNote={focusedInstrument === 'marimba' ? activeTutorialNote : null}
              onPlayNote={onPlayNote}
              playMarimbaNote={playMarimbaNote}
              woodTexture={woodTexture}
              darkWoodTexture={darkWoodTexture}
              theme={visualTheme}
              quality={graphicsQuality}
            />
          </Suspense>
        </group>

        {/* Clarinet */}
        <group position={[1.6, -0.2, 2.9]} rotation={[0, -0.3, 0]} scale={[0.95, 0.95, 0.95]}>
          <Suspense fallback={null}>
            <ClarinetInstrument 
              isFocused={focusedInstrument === 'clarinet'}
              onFocus={() => setFocusedInstrument('clarinet')}
              activeTutorialNote={focusedInstrument === 'clarinet' ? activeTutorialNote : null}
              onPlayNote={onPlayNote}
              playClarinetNote={playClarinetNote}
              darkWoodTexture={darkWoodTexture}
              theme={visualTheme}
              quality={graphicsQuality}
            />
          </Suspense>
        </group>

        {/* Trumpet */}
        <group position={[2.4, -0.2, 2.6]} rotation={[0, -0.5, 0]} scale={[0.95, 0.95, 0.95]}>
          <Suspense fallback={null}>
            <TrumpetInstrument 
              isFocused={focusedInstrument === 'trumpet'}
              onFocus={() => setFocusedInstrument('trumpet')}
              activeTutorialNote={focusedInstrument === 'trumpet' ? activeTutorialNote : null}
              onPlayNote={onPlayNote}
              playTrumpetNote={playTrumpetNote}
              theme={visualTheme}
              quality={graphicsQuality}
            />
          </Suspense>
        </group>

        {/* Cello */}
        <group position={[3.2, -0.2, 2.1]} rotation={[0, -0.7, 0]} scale={[0.95, 0.95, 0.95]}>
          <Suspense fallback={null}>
            <CelloInstrument 
              isFocused={focusedInstrument === 'cello'}
              onFocus={() => setFocusedInstrument('cello')}
              activeTutorialNote={focusedInstrument === 'cello' ? activeTutorialNote : null}
              onPlayNote={onPlayNote}
              playCelloNote={playCelloNote}
              woodTexture={woodTexture}
              darkWoodTexture={darkWoodTexture}
              theme={visualTheme}
              quality={graphicsQuality}
            />
          </Suspense>
        </group>

        {!isPerformance && (
          <ContactShadows 
            position={[0, -0.58, 0]} 
            opacity={visualTheme === 'cyber' ? 0.6 : 0.4} 
            scale={15} 
            blur={1.8} 
            far={1.5} 
          />
        )}
        
        <OrbitControls 
          enabled={!focusedInstrument}
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2 - 0.05}
          minDistance={3.5}
          maxDistance={12}
        />
      </Canvas>
    </div>
  );
};
