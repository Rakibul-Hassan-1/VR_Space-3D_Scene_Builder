import React, { useRef, useState, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Box, Sphere, Cylinder, Torus, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

// ── Color palettes per object type ──────────────────────────────────────────
const COLORS = {
  cube: ['#5b6af0', '#9b5cf6', '#3b82f6', '#06b6d4'],
  sphere: ['#f43f5e', '#fb923c', '#fbbf24', '#a3e635'],
  'custom-chair': ['#84cc16', '#22c55e', '#10b981', '#14b8a6'],
  'custom-table': ['#f97316', '#ef4444', '#ec4899', '#d946ef'],
  'custom-lamp': ['#fbbf24', '#fb923c', '#f97316', '#eab308'],
};

function getColor(type, id) {
  const palette = COLORS[type] || COLORS.cube;
  const idx = id.charCodeAt(0) % palette.length;
  return palette[idx];
}

// ── Custom geometry shapes for "custom" models ───────────────────────────────

function ChairModel({ color, hovered }) {
  return (
    <group>
      {/* Seat */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1, 0.1, 1]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </mesh>
      {/* Back */}
      <mesh position={[0, 0.5, -0.45]}>
        <boxGeometry args={[1, 1, 0.1]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </mesh>
      {/* Legs */}
      {[[-0.4, -0.3, -0.4], [0.4, -0.3, -0.4], [-0.4, -0.3, 0.4], [0.4, -0.3, 0.4]].map(
        ([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <cylinderGeometry args={[0.05, 0.05, 0.6, 8]} />
            <meshStandardMaterial
              color={hovered ? '#ffffff' : color}
              roughness={0.2}
              metalness={0.5}
            />
          </mesh>
        )
      )}
    </group>
  );
}

function TableModel({ color, hovered }) {
  return (
    <group>
      {/* Top */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[1.4, 0.08, 0.8]} />
        <meshStandardMaterial color={color} roughness={0.2} metalness={0.2} />
      </mesh>
      {/* Legs */}
      {[[-0.6, -0.3, -0.3], [0.6, -0.3, -0.3], [-0.6, -0.3, 0.3], [0.6, -0.3, 0.3]].map(
        ([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <cylinderGeometry args={[0.04, 0.04, 0.7, 8]} />
            <meshStandardMaterial
              color={hovered ? '#ffffff' : color}
              roughness={0.2}
              metalness={0.6}
            />
          </mesh>
        )
      )}
    </group>
  );
}

function LampModel({ color, hovered }) {
  return (
    <group>
      {/* Base */}
      <mesh position={[0, -0.9, 0]}>
        <cylinderGeometry args={[0.25, 0.3, 0.08, 16]} />
        <meshStandardMaterial color={hovered ? '#ffffff' : '#888'} roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Pole */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.8, 8]} />
        <meshStandardMaterial color={hovered ? '#ffffff' : '#aaa'} roughness={0.2} metalness={0.9} />
      </mesh>
      {/* Shade */}
      <mesh position={[0, 0.85, 0]}>
        <coneGeometry args={[0.3, 0.5, 16, 1, true]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.5} />
      </mesh>
      {/* Bulb glow */}
      <pointLight position={[0, 0.7, 0]} intensity={1.5} distance={4} color={color} decay={2} />
    </group>
  );
}

// ── Main SceneObject component ───────────────────────────────────────────────

export default function SceneObject({ obj, onDragEnd }) {
  const meshRef = useRef();
  const { camera, gl, scene } = useThree();
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  const color = getColor(obj.type, obj.id);

  // Drag plane: horizontal at object's Y
  const dragPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const dragOffset = useRef(new THREE.Vector3());
  const raycaster = useRef(new THREE.Raycaster());

  const getWorldPosition = useCallback(
    (event) => {
      const canvas = gl.domElement;
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.current.setFromCamera({ x, y }, camera);
      const target = new THREE.Vector3();
      raycaster.current.ray.intersectPlane(dragPlane.current, target);
      return target;
    },
    [camera, gl]
  );

  const onPointerDown = useCallback(
    (e) => {
      e.stopPropagation();
      setDragging(true);
      gl.domElement.style.cursor = 'grabbing';

      // Set drag plane at object's Y
      dragPlane.current.constant = -meshRef.current.position.y;

      const worldPos = getWorldPosition(e.nativeEvent);
      dragOffset.current.copy(worldPos).sub(meshRef.current.position);

      const onMove = (ev) => {
        const pos = getWorldPosition(ev);
        if (!pos) return;
        meshRef.current.position.x = pos.x - dragOffset.current.x;
        meshRef.current.position.z = pos.z - dragOffset.current.z;
      };

      const onUp = () => {
        setDragging(false);
        gl.domElement.style.cursor = hovered ? 'grab' : 'auto';
        const { x, y, z } = meshRef.current.position;
        onDragEnd(obj.id, { x, y, z });
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [getWorldPosition, gl, hovered, obj.id, onDragEnd]
  );

  // Floating animation when idle
  useFrame((state) => {
    if (!dragging && meshRef.current) {
      meshRef.current.position.y =
        obj.position.y + Math.sin(state.clock.elapsedTime * 0.8 + obj.position.x) * 0.05;
    }
    if (dragging && meshRef.current) {
      meshRef.current.rotation.y += 0.03;
    }
  });

  const scale = dragging ? 1.12 : hovered ? 1.06 : 1;

  const commonProps = {
    ref: meshRef,
    position: [obj.position.x, obj.position.y, obj.position.z],
    scale: [scale, scale, scale],
    onPointerDown,
    onPointerEnter: () => {
      setHovered(true);
      if (!dragging) gl.domElement.style.cursor = 'grab';
    },
    onPointerLeave: () => {
      setHovered(false);
      if (!dragging) gl.domElement.style.cursor = 'auto';
    },
    castShadow: true,
    receiveShadow: true,
  };

  const renderGeometry = () => {
    switch (obj.type) {
      case 'cube':
        return (
          <mesh {...commonProps}>
            <boxGeometry args={[0.8, 0.8, 0.8]} />
            <meshStandardMaterial
              color={dragging ? '#ffffff' : color}
              roughness={0.15}
              metalness={0.4}
              emissive={hovered ? color : '#000000'}
              emissiveIntensity={hovered ? 0.3 : 0}
            />
          </mesh>
        );
      case 'sphere':
        return (
          <mesh {...commonProps}>
            <sphereGeometry args={[0.45, 32, 32]} />
            <meshStandardMaterial
              color={dragging ? '#ffffff' : color}
              roughness={0.05}
              metalness={0.8}
              emissive={hovered ? color : '#000000'}
              emissiveIntensity={hovered ? 0.2 : 0}
            />
          </mesh>
        );
      case 'custom-chair':
        return (
          <group {...commonProps}>
            <ChairModel color={dragging ? '#ffffff' : color} hovered={hovered} />
          </group>
        );
      case 'custom-table':
        return (
          <group {...commonProps}>
            <TableModel color={dragging ? '#ffffff' : color} hovered={hovered} />
          </group>
        );
      case 'custom-lamp':
        return (
          <group {...commonProps}>
            <LampModel color={dragging ? '#ffffff' : color} hovered={hovered} />
          </group>
        );
      default:
        return (
          <mesh {...commonProps}>
            <boxGeometry args={[0.8, 0.8, 0.8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        );
    }
  };

  return renderGeometry();
}
