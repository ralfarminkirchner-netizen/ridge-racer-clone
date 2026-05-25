import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useKeyboardControls } from '@react-three/drei';
import { RigidBody, RapierRigidBody } from '@react-three/rapier';
import { useControls } from 'leva';
import { VehicleController } from '../physics/VehicleController';
import { Vector3, MathUtils } from 'three';
import CarModel from './CarModel';

export default function Car() {
  const bodyRef = useRef<RapierRigidBody>(null);
  const [, getKeys] = useKeyboardControls();
  
  const controller = useMemo(() => new VehicleController(), []);
  
  const cameraPosition = useMemo(() => new Vector3(), []);
  const cameraTarget = useMemo(() => new Vector3(), []);

  const settings = useControls('Car Physics', {
    maxSpeed: { value: 75, min: 20, max: 150 }, // Increased max speed for speed rush
    acceleration: { value: 35, min: 5, max: 80 },
    deceleration: { value: 5, min: 1, max: 20 },
    brakeForce: { value: 50, min: 10, max: 100 },
    turnSpeed: { value: 2.0, min: 0.5, max: 5.0 },
    driftMaxAngle: { value: 0.7, min: 0.2, max: 1.5 }, // Around 40 degrees
    driftTurnSpeed: { value: 3.5, min: 1.0, max: 6.0 }, // Faster turn during drift
    driftControl: { value: 3.0, min: 0.5, max: 5.0 },
    driftCounter: { value: 5.0, min: 1.0, max: 10.0 }, // Snap out of drift
    driftSpeedLoss: { value: 2.0, min: 0, max: 20 }, // Less speed loss to maintain momentum
    driftInitiationWindow: { value: 0.3, min: 0.1, max: 1.0 },
    minDriftSpeed: { value: 30, min: 10, max: 60 },
  });

  const camSettings = useControls('Camera', {
    view: { options: ['Bumper', 'Hood', 'ThirdPerson'] },
    baseFov: { value: 75, min: 50, max: 100 },
    maxFovBoost: { value: 35, min: 0, max: 60 }, // Huge FOV boost for speed rush
  });

  useFrame((state, delta) => {
    if (!bodyRef.current) return;
    
    const keys = getKeys();
    controller.update(delta, keys, bodyRef.current, settings);
    
    // Camera follow logic
    const bodyPos = bodyRef.current.translation();
    const angle = controller.velocityAngle + controller.driftAngle; // Camera rotates with the car body
    
    let idealCameraPos = new Vector3();
    let idealTarget = new Vector3();

    if (camSettings.view === 'Bumper') {
      idealCameraPos.set(
        bodyPos.x - Math.sin(angle) * 0.0,
        bodyPos.y + 0.5,
        bodyPos.z + Math.cos(angle) * 0.0
      );
      idealTarget.set(
        bodyPos.x + Math.sin(angle) * 10,
        bodyPos.y + 0.5,
        bodyPos.z - Math.cos(angle) * 10
      );
      // Faster lerp for bumper cam
      cameraPosition.lerp(idealCameraPos, 15 * delta);
      cameraTarget.lerp(idealTarget, 20 * delta);

    } else if (camSettings.view === 'Hood') {
      idealCameraPos.set(
        bodyPos.x - Math.sin(angle) * 0.0,
        bodyPos.y + 1.2,
        bodyPos.z + Math.cos(angle) * 0.5
      );
      idealTarget.set(
        bodyPos.x + Math.sin(angle) * 10,
        bodyPos.y + 1.0,
        bodyPos.z - Math.cos(angle) * 10
      );
      cameraPosition.lerp(idealCameraPos, 15 * delta);
      cameraTarget.lerp(idealTarget, 20 * delta);
    } else {
      // Third Person
      idealCameraPos.set(
        bodyPos.x - Math.sin(angle) * 8,
        bodyPos.y + 3,
        bodyPos.z + Math.cos(angle) * 8
      );
      idealTarget.set(
        bodyPos.x + Math.sin(angle) * 5,
        bodyPos.y + 1,
        bodyPos.z - Math.cos(angle) * 5
      );
      cameraPosition.lerp(idealCameraPos, 5 * delta);
      cameraTarget.lerp(idealTarget, 10 * delta);
    }
    
    state.camera.position.copy(cameraPosition);
    state.camera.lookAt(cameraTarget);

    // Dynamic FOV for speed rush
    const speedRatio = MathUtils.clamp(controller.speed / settings.maxSpeed, 0, 1);
    const targetFov = camSettings.baseFov + (speedRatio * camSettings.maxFovBoost);
    
    // Smooth FOV transition
    // @ts-ignore - fov exists on PerspectiveCamera
    state.camera.fov = MathUtils.lerp(state.camera.fov, targetFov, delta * 5);
    state.camera.updateProjectionMatrix();

    // Update UI Elements
    const speedElement = document.getElementById('hud-speed');
    if (speedElement) {
      // Arcade speed is usually exaggerated. 1 unit/sec * 3.6 = km/h. Let's multiply by a fun factor.
      speedElement.innerText = Math.floor(controller.speed * 4.2).toString(); 
    }
  });

  return (
    <RigidBody 
      ref={bodyRef} 
      type="dynamic" 
      colliders="cuboid" 
      mass={1200} 
      position={[0, 1, 0]}
      enabledRotations={[false, true, false]} // Keep it upright for arcade feel
      linearDamping={0.5}
    >
      <CarModel />
    </RigidBody>
  );
}
