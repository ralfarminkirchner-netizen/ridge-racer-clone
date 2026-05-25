import { RapierRigidBody } from '@react-three/rapier';
import { Quaternion, Euler } from 'three';

export class VehicleController {
  speed = 0;
  velocityAngle = 0; // The direction the car is actually moving
  driftAngle = 0;    // The visual offset angle for the car body when drifting
  isDrifting = false;
  gasReleasedTimer = 0;

  update(delta: number, keys: any, body: RapierRigidBody, settings: any) {
    const { forward, backward, left, right, brake } = keys;
    
    // 1. Acceleration & Braking
    if (forward) {
      this.speed += settings.acceleration * delta;
    } else if (backward || brake) {
      this.speed -= settings.brakeForce * delta;
    } else {
      this.speed -= settings.deceleration * delta; // coasting
    }
    
    // Clamp speed
    this.speed = Math.max(-10, Math.min(this.speed, settings.maxSpeed));
    if (this.speed < 0 && !backward) {
      this.speed = 0;
    }

    // 2. Drift Initiation (The "Ridge Racer Snap")
    if (!forward) {
      this.gasReleasedTimer += delta;
    } else {
      // If gas is pressed again after a short release AND we are turning -> SNAP DRIFT
      if (this.gasReleasedTimer > 0 && this.gasReleasedTimer < settings.driftInitiationWindow && (left || right)) {
        if (!this.isDrifting && this.speed > settings.minDriftSpeed) {
          this.isDrifting = true;
          // Snap the car sideways instantly
          this.driftAngle = left ? settings.driftMaxAngle * 0.8 : -settings.driftMaxAngle * 0.8;
          // Small speed boost or maintain speed for excitement
          this.speed = Math.min(this.speed + 5, settings.maxSpeed);
        }
      }
      this.gasReleasedTimer = 0;
    }
    
    // Brake tap while turning also initiates drift
    if ((left || right) && brake && this.speed > settings.minDriftSpeed && !this.isDrifting) {
      this.isDrifting = true;
      this.driftAngle = left ? settings.driftMaxAngle * 0.8 : -settings.driftMaxAngle * 0.8;
    }

    // 3. Steering & Drifting Logic
    let steerInput = 0;
    if (left) steerInput += 1;
    if (right) steerInput -= 1;

    if (this.isDrifting) {
      // In drift, steering affects the drift angle and turn speed
      this.driftAngle += steerInput * settings.driftControl * delta;
      
      // Clamp drift angle
      const driftMax = settings.driftMaxAngle;
      if (this.driftAngle > driftMax) this.driftAngle = driftMax;
      if (this.driftAngle < -driftMax) this.driftAngle = -driftMax;
      
      // The car rotates through the curve much faster while drifting
      const turnDir = Math.sign(this.driftAngle);
      this.velocityAngle += turnDir * settings.driftTurnSpeed * delta * (this.speed / settings.maxSpeed);
      
      // Counter-steering (steering opposite to the drift) recovers from drift
      if ((this.driftAngle > 0 && steerInput < 0) || (this.driftAngle < 0 && steerInput > 0)) {
         // Snappy recovery
         this.driftAngle += steerInput * settings.driftCounter * delta;
         
         if (Math.abs(this.driftAngle) < 0.1) {
            this.isDrifting = false;
            this.driftAngle = 0;
            // Grip restored, maybe a small "rocket start" boost if timed perfectly?
            this.speed = Math.min(this.speed + 2, settings.maxSpeed);
         }
      }
      
      // Minimal speed loss while drifting (arcade feel)
      this.speed -= settings.driftSpeedLoss * delta;
      
    } else {
      // Normal Grip Steering
      this.driftAngle = 0;
      // Grip steering is tighter at low speeds, wider at high speeds
      const speedFactor = Math.min(this.speed / 10, 1.0) * (1.0 - (this.speed / settings.maxSpeed) * 0.4);
      this.velocityAngle += steerInput * settings.turnSpeed * delta * speedFactor;
    }

    if (this.speed < settings.minDriftSpeed / 2) {
      this.isDrifting = false;
      this.driftAngle = 0;
    }

    // 4. Apply to Physics Body
    const dirX = Math.sin(this.velocityAngle);
    const dirZ = -Math.cos(this.velocityAngle); // -Z is forward

    const currentVel = body.linvel();
    body.setLinvel({ 
      x: dirX * this.speed, 
      y: currentVel.y, // keep vertical velocity for jumps/hills
      z: dirZ * this.speed 
    }, true);

    // Visual rotation of the car body
    const facingAngle = this.velocityAngle + this.driftAngle;
    const euler = new Euler(0, facingAngle, 0);
    const quat = new Quaternion().setFromEuler(euler);
    
    body.setRotation(quat, true);
  }
}
