import React, { useRef, useCallback } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, Stars } from '@react-three/drei';
import * as THREE from 'three';
import SceneObject from './SceneObject';

// ── Room walls and floor ─────────────────────────────────────────────────────
function Room() {
  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#0d0d1a" roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 4, -10]} receiveShadow>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial color="#0a0a14" roughness={0.9} />
      </mesh>

      {/* Left wall */}
      <mesh position={[-10, 4, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial color="#0a0a14" roughness={0.9} />
      </mesh>

      {/* Right wall */}
      <mesh position={[10, 4, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial color="#0a0a14" roughness={0.9} />
      </mesh>

      {/* Grid on floor */}
      <Grid
        position={[0, -0.99, 0]}
        args={[20, 20]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#1a1a2e"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#2a2a4e"
        fadeDistance={20}
        fadeStrength={1}
        infiniteGrid={false}
      />
    </group>
  );
}

// ── Ambient scene lighting ───────────────────────────────────────────────────
function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.3} color="#8080ff" />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.5}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={30}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <pointLight position={[-5, 4, -5]} intensity={0.8} color="#5b6af0" distance={15} decay={2} />
      <pointLight position={[5, 4, 5]} intensity={0.5} color="#9b5cf6" distance={12} decay={2} />
    </>
  );
}

// ── Empty state indicator ────────────────────────────────────────────────────
function EmptyPlaceholder() {
  const meshRef = useRef();
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.1;
    }
  });

  return (
    <group ref={meshRef} position={[0, 0, 0]}>
      {/* Wireframe cube */}
      <mesh>
        <boxGeometry args={[1.2, 1.2, 1.2]} />
        <meshStandardMaterial
          color="#5b6af0"
          wireframe
          transparent
          opacity={0.5}
        />
      </mesh>
      {/* Inner solid */}
      <mesh>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
        <meshStandardMaterial
          color="#5b6af0"
          transparent
          opacity={0.15}
          emissive="#5b6af0"
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  );
}

// ── Main Canvas ──────────────────────────────────────────────────────────────
export default function ThreeScene({ objects, onUpdatePosition }) {
  const handleDragEnd = useCallback(
    (id, position) => {
      onUpdatePosition(id, position);
    },
    [onUpdatePosition]
  );

  return (
    <Canvas
      className="scene-canvas"
      shadows
      camera={{ position: [6, 5, 8], fov: 55, near: 0.1, far: 100 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
    >
      <color attach="background" args={['#07070d']} />
      <fog attach="fog" args={['#07070d', 15, 30]} />

      <Stars radius={40} depth={20} count={800} factor={2} saturation={0.5} fade speed={0.5} />

      <SceneLights />
      <Room />

      {/* Render scene objects */}
      {objects.map((obj) => (
        <SceneObject key={obj.id} obj={obj} onDragEnd={handleDragEnd} />
      ))}

      {/* Show placeholder when scene is empty */}
      {objects.length === 0 && <EmptyPlaceholder />}

      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={3}
        maxDistance={20}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}
