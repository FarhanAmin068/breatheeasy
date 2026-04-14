import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, OrbitControls, Stars } from '@react-three/drei';
import { PHASE_COLORS } from '../../utils/breathingModes';

function BreathingSphere({ phase, progress }) {
  const meshRef = useRef();

  const targetScale = useMemo(() => {
    if (phase === 'inhale') return 0.8 + progress * 0.55;
    if (phase === 'exhale') return 1.35 - progress * 0.55;
    if (phase === 'hold1') return 1.35;
    return 0.8;
  }, [phase, progress]);

  const color = PHASE_COLORS[phase] || '#667eea';

  useFrame((state) => {
    if (!meshRef.current) return;
    const current = meshRef.current.scale.x;
    const next = current + (targetScale - current) * 0.05;
    meshRef.current.scale.set(next, next, next);
    meshRef.current.rotation.y += 0.003;
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
  });

  return (
    <group>
      {/* Outer halo */}
      <Sphere ref={meshRef} args={[1.5, 64, 64]}>
        <MeshDistortMaterial
          color={color}
          attach="material"
          distort={0.35}
          speed={2}
          roughness={0.1}
          metalness={0.3}
          transparent
          opacity={0.85}
        />
      </Sphere>

      {/* Inner glow core */}
      <Sphere args={[1.0, 32, 32]}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.4}
          transparent
          opacity={0.3}
        />
      </Sphere>
    </group>
  );
}

export default function SphereBreathing({ phase = 'inhale', progress = 0 }) {
  return (
    <Canvas camera={{ position: [0, 0, 4.5], fov: 50 }} style={{ width: '100%', height: '100%' }}>
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={1.2} color="#ffffff" />
      <pointLight position={[-5, -3, -5]} intensity={0.5} color="#9b59b6" />
      <pointLight position={[0, 5, -3]} intensity={0.4} color="#4facfe" />

      <Stars radius={80} depth={40} count={800} factor={4} saturation={0} fade speed={1} />

      <BreathingSphere phase={phase} progress={progress} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        maxPolarAngle={Math.PI * 0.75}
        minPolarAngle={Math.PI * 0.25}
      />
    </Canvas>
  );
}
