import { useRef } from 'react';
import * as THREE from 'three';

export default function CarModel() {
  const group = useRef<THREE.Group>(null);

  return (
    <group ref={group} position={[0, -0.5, 0]}>
      {/* Main Body */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.5, 4.2]} />
        <meshPhysicalMaterial 
          color="#cc0000" 
          metalness={0.7} 
          roughness={0.1} 
          clearcoat={1.0} 
          clearcoatRoughness={0.1} 
        />
      </mesh>

      {/* Cabin / Roof */}
      <mesh position={[0, 0.85, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.4, 1.8]} />
        <meshPhysicalMaterial 
          color="#cc0000" 
          metalness={0.7} 
          roughness={0.1} 
          clearcoat={1.0} 
        />
      </mesh>

      {/* Windshield */}
      <mesh position={[0, 0.85, 0.75]} rotation={[Math.PI / 6, 0, 0]}>
        <planeGeometry args={[1.3, 0.5]} />
        <meshPhysicalMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Rear Window */}
      <mesh position={[0, 0.85, -1.15]} rotation={[-Math.PI / 6, 0, 0]}>
        <planeGeometry args={[1.3, 0.5]} />
        <meshPhysicalMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>
      
      {/* Side Windows */}
      <mesh position={[0.71, 0.85, -0.2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.7, 0.35]} />
        <meshPhysicalMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[-0.71, 0.85, -0.2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.7, 0.35]} />
        <meshPhysicalMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Spoiler */}
      <mesh position={[0, 1.1, -1.9]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.05, 0.4]} />
        <meshPhysicalMaterial color="#cc0000" metalness={0.7} roughness={0.1} />
      </mesh>
      <mesh position={[0.8, 0.8, -1.9]} castShadow receiveShadow>
        <boxGeometry args={[0.05, 0.6, 0.3]} />
        <meshPhysicalMaterial color="#111" metalness={0.8} />
      </mesh>
      <mesh position={[-0.8, 0.8, -1.9]} castShadow receiveShadow>
        <boxGeometry args={[0.05, 0.6, 0.3]} />
        <meshPhysicalMaterial color="#111" metalness={0.8} />
      </mesh>

      {/* Headlights */}
      <mesh position={[-0.6, 0.5, 2.11]}>
        <planeGeometry args={[0.4, 0.15]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.6, 0.5, 2.11]}>
        <planeGeometry args={[0.4, 0.15]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Taillights */}
      <mesh position={[-0.6, 0.5, -2.11]}>
        <planeGeometry args={[0.4, 0.15]} />
        <meshBasicMaterial color="#ff0000" />
      </mesh>
      <mesh position={[0.6, 0.5, -2.11]}>
        <planeGeometry args={[0.4, 0.15]} />
        <meshBasicMaterial color="#ff0000" />
      </mesh>

      {/* Wheels */}
      {/* Front Left */}
      <mesh position={[0.9, 0.2, 1.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
        <meshStandardMaterial color="#222" roughness={0.9} />
      </mesh>
      <mesh position={[1.06, 0.2, 1.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 8]} />
        <meshStandardMaterial color="#ccc" metalness={1} roughness={0.2} />
      </mesh>

      {/* Front Right */}
      <mesh position={[-0.9, 0.2, 1.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
        <meshStandardMaterial color="#222" roughness={0.9} />
      </mesh>
      <mesh position={[-1.06, 0.2, 1.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 8]} />
        <meshStandardMaterial color="#ccc" metalness={1} roughness={0.2} />
      </mesh>

      {/* Rear Left */}
      <mesh position={[0.9, 0.2, -1.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.35, 16]} />
        <meshStandardMaterial color="#222" roughness={0.9} />
      </mesh>
      <mesh position={[1.08, 0.2, -1.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 8]} />
        <meshStandardMaterial color="#ccc" metalness={1} roughness={0.2} />
      </mesh>

      {/* Rear Right */}
      <mesh position={[-0.9, 0.2, -1.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.35, 16]} />
        <meshStandardMaterial color="#222" roughness={0.9} />
      </mesh>
      <mesh position={[-1.08, 0.2, -1.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 8]} />
        <meshStandardMaterial color="#ccc" metalness={1} roughness={0.2} />
      </mesh>

    </group>
  );
}
