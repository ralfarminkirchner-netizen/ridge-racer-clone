import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { KeyboardControls } from '@react-three/drei';
import GameScene from './components/GameScene';
import './index.css';

export default function App() {
  return (
    <KeyboardControls
      map={[
        { name: 'forward', keys: ['ArrowUp', 'w', 'W'] },
        { name: 'backward', keys: ['ArrowDown', 's', 'S'] },
        { name: 'left', keys: ['ArrowLeft', 'a', 'A'] },
        { name: 'right', keys: ['ArrowRight', 'd', 'D'] },
        { name: 'brake', keys: ['Space'] },
      ]}
    >
      <div style={{ width: '100vw', height: '100vh' }}>
        <Canvas shadows dpr={[1, 2]} gl={{ antialias: false }} camera={{ position: [0, 5, 10], fov: 60 }}>
          <Physics timeStep="vary">
            <GameScene />
          </Physics>
        </Canvas>
        
        {/* UI Overlay */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', padding: '20px', boxSizing: 'border-box', color: 'white', fontFamily: 'monospace' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <h1 style={{ margin: 0, fontSize: '3rem', fontStyle: 'italic', color: '#ffcc00', textShadow: '2px 2px 4px #000' }}>RIDGE RACER</h1>
              <h2 style={{ margin: 0, fontSize: '2rem', textShadow: '1px 1px 2px #000' }}>LAP 1/3</h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <h2 style={{ margin: 0, fontSize: '2rem', color: '#00ffcc', textShadow: '1px 1px 2px #000' }}>TIME 00:00.00</h2>
              <h2 style={{ margin: 0, fontSize: '2rem', color: '#ff3366', textShadow: '1px 1px 2px #000' }}>RECORD 01:23.45</h2>
            </div>
          </div>
          <div style={{ position: 'absolute', bottom: '40px', right: '40px', textAlign: 'right' }}>
            <h1 style={{ margin: 0, fontSize: '4rem', fontStyle: 'italic', textShadow: '3px 3px 6px #000' }}>124 <span style={{fontSize: '2rem'}}>km/h</span></h1>
            <div style={{ width: '200px', height: '20px', background: 'rgba(0,0,0,0.5)', border: '2px solid white', marginTop: '10px' }}>
              <div style={{ width: '60%', height: '100%', background: 'linear-gradient(90deg, #00ff00, #ff0000)' }}></div>
            </div>
          </div>
        </div>
      </div>
    </KeyboardControls>
  );
}
