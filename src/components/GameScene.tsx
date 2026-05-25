import { Environment, Sky } from '@react-three/drei';
import { EffectComposer, Bloom, SMAA } from '@react-three/postprocessing';
import Car from './Car';
import Track from './Track';

export default function GameScene() {
  return (
    <>
      <color attach="background" args={['#87CEEB']} />
      
      {/* Fog for distance fading */}
      <fog attach="fog" args={['#87CEEB', 50, 300]} />
      
      <ambientLight intensity={0.5} />
      <directionalLight 
        castShadow 
        position={[100, 50, 100]} 
        intensity={2.5}
        shadow-mapSize={[2048, 2048]} 
        shadow-camera-near={0.5}
        shadow-camera-far={500}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        color="#ffebd6"
      />
      
      <Sky 
        distance={450000} 
        sunPosition={[100, 20, 100]} 
        inclination={0.2} 
        azimuth={0.25} 
        mieCoefficient={0.005} 
        mieDirectionalG={0.8} 
        rayleigh={2} 
        turbidity={10} 
      />
      <Environment preset="sunset" />

      <Track />
      <Car />

      <EffectComposer multisampling={0}>
        <SMAA />
        <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.9} mipmapBlur intensity={1.0} />
      </EffectComposer>
    </>
  );
}
