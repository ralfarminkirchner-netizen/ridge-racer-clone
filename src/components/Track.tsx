import { useMemo } from 'react';
import * as THREE from 'three';
import { RigidBody } from '@react-three/rapier';

export default function Track() {
  const { fullRoadGeom, curve } = useMemo(() => {
    // A much more exciting Ridge Racer style track:
    const points = [
      new THREE.Vector3(0, 0, 0),             // Start/Finish straight
      new THREE.Vector3(0, 0, -200),          // Long straight for top speed
      new THREE.Vector3(-50, 0, -400),        // Sweeping left into tunnel
      new THREE.Vector3(-150, -5, -450),      // Tunnel dip
      new THREE.Vector3(-300, -5, -350),      // Tunnel right curve
      new THREE.Vector3(-250, 10, -100),      // Tunnel exit, steep climb
      new THREE.Vector3(-150, 30, 100),       // Mountain pass top
      new THREE.Vector3(0, 20, 200),          // Sweeping right downhill
      new THREE.Vector3(150, 0, 300),         // Coastline straight
      new THREE.Vector3(300, 0, 300),         // Coastline flat out
      new THREE.Vector3(350, 0, 150),         // Hard braking right
      new THREE.Vector3(250, 0, 50),          // Tight hairpin left
      new THREE.Vector3(100, 0, 50),          // Acceleration zone
      new THREE.Vector3(0, 0, 100),           // Final curve back to start
    ];

    const curve = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5);

    // Track Profile
    const roadWidth = 12;
    const wallHeight = 2.0;
    const wallThickness = 1.0;
    const shape = new THREE.Shape();
    
    // U-Shape
    shape.moveTo(-roadWidth - wallThickness, -1);
    shape.lineTo(-roadWidth - wallThickness, wallHeight);
    shape.lineTo(-roadWidth, wallHeight);
    shape.lineTo(-roadWidth, 0); // Left edge of road
    shape.lineTo(roadWidth, 0);  // Right edge of road
    shape.lineTo(roadWidth, wallHeight);
    shape.lineTo(roadWidth + wallThickness, wallHeight);
    shape.lineTo(roadWidth + wallThickness, -1);
    shape.lineTo(-roadWidth - wallThickness, -1);

    const extrudeSettings = {
      steps: 800, // Very high steps for smooth high-speed driving
      bevelEnabled: false,
      extrudePath: curve,
    };

    const fullRoadGeom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    fullRoadGeom.computeVertexNormals();

    // Map UVs so we can apply a repeating road texture for speed sensation
    const uvAttribute = fullRoadGeom.attributes.uv;
    for (let i = 0; i < uvAttribute.count; i++) {
      let u = uvAttribute.getX(i);
      let v = uvAttribute.getY(i);
      // Scale UVs heavily along the track length (V) to make stripes
      uvAttribute.setXY(i, u * 1, v * 300);
    }

    return { fullRoadGeom, curve };
  }, []);

  // Tunnel Arches
  const tunnelArches = useMemo(() => {
    const arches = [];
    for (let t = 0.15; t <= 0.35; t += 0.01) {
      const pos = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
      arches.push({ position: pos, quaternion });
    }
    return arches;
  }, [curve]);

  // Road shader to simulate moving asphalt and lane lines
  const roadMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        color1: { value: new THREE.Color('#333333') },
        color2: { value: new THREE.Color('#222222') },
        lineColor: { value: new THREE.Color('#ffffff') }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 color1;
        uniform vec3 color2;
        uniform vec3 lineColor;
        varying vec2 vUv;
        void main() {
          // Asphalt grid
          float grid = step(0.9, fract(vUv.x * 20.0)) + step(0.9, fract(vUv.y * 2.0));
          vec3 baseColor = mix(color1, color2, clamp(grid, 0.0, 1.0));
          
          // Center dashed line
          float isCenter = step(0.48, vUv.x) * step(vUv.x, 0.52);
          float isDash = step(0.5, fract(vUv.y * 5.0));
          vec3 finalColor = mix(baseColor, lineColor, isCenter * isDash);
          
          // Edge lines
          float isEdge = step(0.05, vUv.x) * step(vUv.x, 0.07) + step(0.93, vUv.x) * step(vUv.x, 0.95);
          finalColor = mix(finalColor, lineColor, isEdge);

          gl_FragColor = vec4(finalColor, 1.0);
        }
      `
    });
  }, []);

  return (
    <>
      <RigidBody type="fixed" colliders="trimesh">
        <mesh geometry={fullRoadGeom} material={roadMaterial} receiveShadow castShadow />
      </RigidBody>

      {/* Start/Finish Banner */}
      <group position={[0, 5, 0]}>
         <mesh castShadow receiveShadow position={[-14, 0, 0]}>
           <boxGeometry args={[1, 10, 1]} />
           <meshStandardMaterial color="#888" />
         </mesh>
         <mesh castShadow receiveShadow position={[14, 0, 0]}>
           <boxGeometry args={[1, 10, 1]} />
           <meshStandardMaterial color="#888" />
         </mesh>
         <mesh castShadow receiveShadow position={[0, 4.5, 0]}>
           <boxGeometry args={[29, 2, 1]} />
           <meshStandardMaterial color="#ffcc00" />
         </mesh>
      </group>

      {/* Tunnel Section */}
      {tunnelArches.map((arch, i) => (
        <group key={`arch-${i}`} position={arch.position} quaternion={arch.quaternion}>
          <mesh position={[0, 7, 0]} castShadow receiveShadow>
            <boxGeometry args={[26, 1, 4]} />
            <meshStandardMaterial color="#ff3366" />
          </mesh>
          <mesh position={[-13, 3.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[1, 8, 4]} />
            <meshStandardMaterial color="#ff3366" />
          </mesh>
          <mesh position={[13, 3.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[1, 8, 4]} />
            <meshStandardMaterial color="#ff3366" />
          </mesh>
        </group>
      ))}

      {/* Ocean / Beach */}
      <mesh position={[200, -2, 200]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[800, 800]} />
        <meshPhysicalMaterial color="#0077be" transmission={0.9} opacity={1} transparent roughness={0.1} />
      </mesh>
      
      {/* Huge Background Mountains */}
      <mesh position={[-200, -20, -100]} receiveShadow>
        <coneGeometry args={[250, 150, 32]} />
        <meshStandardMaterial color="#1a3300" flatShading />
      </mesh>
      <mesh position={[0, -20, -300]} receiveShadow>
        <coneGeometry args={[300, 200, 32]} />
        <meshStandardMaterial color="#2d4c1e" flatShading />
      </mesh>

      {/* Floor */}
      <RigidBody type="fixed">
        <mesh position={[0, -25, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4000, 4000]} />
          <meshStandardMaterial color="#112200" />
        </mesh>
      </RigidBody>
    </>
  );
}
