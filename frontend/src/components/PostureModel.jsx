import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';

// A simple abstract proxy for a human torso using basic shapes
// For a real project, replace this with a GLTF model using useGLTF loader
const AbstractTorso = ({ pitch, roll }) => {
  const group = useRef();

  useFrame(() => {
    if (group.current) {
      // Smooth interpolation would go here, currently direct mapping
      // Convert degrees to radians for Three.js
      group.current.rotation.x = pitch * (Math.PI / 180);
      group.current.rotation.z = -roll * (Math.PI / 180);
    }
  });

  return (
    <group ref={group} position={[0, 1, 0]}>
      {/* Torso/Spine representation */}
      <mesh position={[0, 0, 0]} castShadow>
        <capsuleGeometry args={[0.5, 2, 4, 16]} />
        <meshStandardMaterial color="#3B82F6" roughness={0.2} metalness={0.8} />
      </mesh>
      
      {/* Head representation */}
      <mesh position={[0, 1.8, 0]} castShadow>
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshStandardMaterial color="#60A5FA" roughness={0.3} metalness={0.5} />
      </mesh>
      
      {/* Shoulders */}
      <mesh position={[0, 1.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.2, 1.5, 4, 16]} />
        <meshStandardMaterial color="#2563EB" roughness={0.4} />
      </mesh>
    </group>
  );
};

const PostureModel = ({ pitch, roll }) => {
  return (
    <div className="w-full h-full absolute inset-0 cursor-move">
      <Canvas camera={{ position: [0, 2, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        <AbstractTorso pitch={pitch} roll={roll} />
        
        <ContactShadows position={[0, -0.5, 0]} opacity={0.4} scale={10} blur={2} far={4} />
        <Environment preset="city" />
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2} />
      </Canvas>
      <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-gray-500 pointer-events-none">
        Drag to rotate camera
      </div>
    </div>
  );
};

export default PostureModel;
