import { Suspense, useRef, useState, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';

function Model({ modelPath }) {
  const { scene } = useGLTF(modelPath);
  const modelRef = useRef();

  useEffect(() => {
    if (modelRef.current && scene) {
      try {
        const box = new THREE.Box3().setFromObject(modelRef.current);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 0) {
          const scale = 1.2 / maxDim;
          modelRef.current.scale.multiplyScalar(scale);
          modelRef.current.position.sub(center.multiplyScalar(scale));
        }
      } catch (error) {}
    }
  }, [scene]);

  const clonedScene = useMemo(() => {
    if (!scene) return null;
    try {
      return scene.clone();
    } catch (error) {
      return scene;
    }
  }, [scene]);

  if (!clonedScene) return null;

  return <primitive ref={modelRef} object={clonedScene} />;
}

function Loader() {
  return (
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#3b82f6" />
    </mesh>
  );
}

export default function Product3DViewer({
  modelPath = '/models/iphone_11.glb',
  autoRotate = true,
  backgroundColor = '#f5f5f5',
  height = 400,
  isUsed = false
}) {
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const [error, setError] = useState(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const controlsRef = useRef();
  const canvasContainerRef = useRef(null);
  const tooltipTimeoutRef = useRef(null);

  useEffect(() => {
    if (isUsed && canvasContainerRef.current) {
      const container = canvasContainerRef.current;
      
      const handleMouseEnter = () => {
        tooltipTimeoutRef.current = setTimeout(() => {
          setShowTooltip(true);
        }, 2000);
      };
      
      const handleMouseLeave = () => {
        if (tooltipTimeoutRef.current) {
          clearTimeout(tooltipTimeoutRef.current);
          tooltipTimeoutRef.current = null;
        }
        setShowTooltip(false);
      };
      
      container.addEventListener('mouseenter', handleMouseEnter);
      container.addEventListener('mouseleave', handleMouseLeave);
      
      return () => {
        container.removeEventListener('mouseenter', handleMouseEnter);
        container.removeEventListener('mouseleave', handleMouseLeave);
        if (tooltipTimeoutRef.current) {
          clearTimeout(tooltipTimeoutRef.current);
        }
      };
    }
  }, [isUsed]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        useGLTF.preload('/models/iphone_11.glb');
        useGLTF.preload('/models/iphone_11_pro.glb');
        useGLTF.preload('/models/iphone-11-pro-max.glb');
        useGLTF.preload('/models/iphone_12.glb');
        useGLTF.preload('/models/iphone-12-pro_max.glb');
        useGLTF.preload('/models/iphone_13.glb');
        useGLTF.preload('/models/iphone_13_pro.glb');
        useGLTF.preload('/models/iphone_13_pro_max.glb');
        useGLTF.preload('/models/iphone_14.glb');
        useGLTF.preload('/models/iphone_14_pro.glb');
        useGLTF.preload('/models/iphone_15.glb');
        useGLTF.preload('/models/iphone_15_pro.glb');
        useGLTF.preload('/models/iphone_15_pro_max.glb');
      } catch (err) {}
    }
  }, []);

  useEffect(() => {
    let timeoutId = null;

    const handleInteraction = () => {
      setIsUserInteracting(true);
      if (controlsRef.current) {
        controlsRef.current.autoRotate = false;
      }
      
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      
      timeoutId = setTimeout(() => {
        setIsUserInteracting(false);
        if (controlsRef.current && autoRotate) {
          controlsRef.current.autoRotate = true;
        }
      }, 3000);
    };

    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('mousedown', handleInteraction);
      canvas.addEventListener('touchstart', handleInteraction);
      return () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        canvas.removeEventListener('mousedown', handleInteraction);
        canvas.removeEventListener('touchstart', handleInteraction);
      };
    }
  }, [autoRotate]);

  if (error) {
    return (
      <div
        style={{
          width: '100%',
          height: `${height}px`,
          background: backgroundColor,
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#666',
          fontSize: '14px'
        }}
      >
        Error al cargar el modelo 3D
      </div>
    );
  }

  return (
    <div
      ref={canvasContainerRef}
      style={{
        width: '100%',
        height: `${height}px`,
        background: backgroundColor,
        borderRadius: '12px',
        overflow: 'hidden',
        position: 'relative',
        border: 'none'
      }}
    >
      {isUsed && showTooltip && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(0, 0, 0, 0.85)',
            color: '#fff',
            padding: '6px 10px',
            borderRadius: '6px',
            fontSize: '10px',
            fontWeight: '500',
            textAlign: 'center',
            zIndex: 1000,
            pointerEvents: 'none',
            maxWidth: '180px',
            lineHeight: '1.3',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
            animation: 'fadeIn 0.3s ease'
          }}
        >
          ⚠️ Modelo de referencia
          <br />
          <span style={{ fontSize: '9px', opacity: 0.8 }}>
            (El estado real puede variar)
          </span>
        </div>
      )}
      <Canvas
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5], fov: 50 }}
        onError={(error) => {
          setError(error);
        }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} />
        <directionalLight position={[-5, -5, -5]} intensity={0.4} />
        <pointLight position={[0, 10, 0]} intensity={0.5} />
        <Environment preset="city" />
        <OrbitControls
          ref={controlsRef}
          enableZoom={true}
          enablePan={false}
          autoRotate={autoRotate && !isUserInteracting}
          autoRotateSpeed={1}
          minDistance={3}
          maxDistance={10}
          minPolarAngle={0}
          maxPolarAngle={Math.PI}
          enableDamping
          dampingFactor={0.05}
        />
        <Suspense fallback={<Loader />}>
          <Model modelPath={modelPath} />
        </Suspense>
      </Canvas>
    </div>
  );
}


