
"use client";

import React, { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { UploadCloud } from 'lucide-react';

interface ModelViewerProps {
  modelData: string | null;
  onLoadComplete: () => void;
  onLoadError: (error: string) => void;
  className?: string;
}

const ModelViewer: React.FC<ModelViewerProps> = ({
  modelData,
  onLoadComplete,
  onLoadError,
  className,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  const cleanupScene = useCallback(() => {
    if (modelRef.current && sceneRef.current) {
      sceneRef.current.remove(modelRef.current);
      modelRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach(material => material.dispose());
          } else if (child.material) {
            child.material.dispose();
          }
        }
      });
      modelRef.current = null;
    }
  }, []);
  
  useEffect(() => {
    if (!mountRef.current) return;

    // Initialize scene, camera, renderer
    sceneRef.current = new THREE.Scene();
    sceneRef.current.background = new THREE.Color(0x262A33); // Match CSS background

    cameraRef.current = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    cameraRef.current.position.z = 5;

    rendererRef.current = new THREE.WebGLRenderer({ antialias: true });
    rendererRef.current.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    rendererRef.current.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(rendererRef.current.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5); // Softer ambient light
    sceneRef.current.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 2); // Stronger directional light
    directionalLight.position.set(5, 5, 5).normalize();
    sceneRef.current.add(directionalLight);
    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight2.position.set(-5, -5, -5).normalize();
    sceneRef.current.add(directionalLight2);


    // Controls
    controlsRef.current = new OrbitControls(cameraRef.current, rendererRef.current.domElement);
    controlsRef.current.enableDamping = true;
    controlsRef.current.dampingFactor = 0.05;
    controlsRef.current.screenSpacePanning = true;
    controlsRef.current.minDistance = 0.1; // Allow closer zoom
    controlsRef.current.maxDistance = 500;
    controlsRef.current.maxPolarAngle = Math.PI; // Allow full vertical rotation

    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);
      if (controlsRef.current) controlsRef.current.update();
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    const handleResize = () => {
      if (mountRef.current && cameraRef.current && rendererRef.current) {
        cameraRef.current.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameIdRef.current) cancelAnimationFrame(animationFrameIdRef.current);
      cleanupScene();
      if (controlsRef.current) controlsRef.current.dispose();
      if (rendererRef.current) {
        rendererRef.current.dispose();
        if (rendererRef.current.domElement.parentNode === mountRef.current) {
           mountRef.current?.removeChild(rendererRef.current.domElement);
        }
      }
      sceneRef.current = null;
      cameraRef.current = null;
      rendererRef.current = null;
    };
  }, [cleanupScene]);

  useEffect(() => {
    if (!modelData || !sceneRef.current || !cameraRef.current) {
      cleanupScene(); // Ensure previous model is cleared if modelData becomes null
      return;
    }

    try {
      cleanupScene(); // Clean up any existing model before loading a new one
      
      const loader = new OBJLoader();
      const object = loader.parse(modelData);
      modelRef.current = object;

      // Center and frame the model
      const box = new THREE.Box3().setFromObject(object);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      
      object.position.x -= center.x;
      object.position.y -= center.y;
      object.position.z -= center.z;

      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = cameraRef.current.fov * (Math.PI / 180);
      let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
      cameraZ *= 1.5; // Add some padding

      cameraRef.current.position.set(center.x, center.y, center.z + cameraZ);
      cameraRef.current.lookAt(center);
      
      if(controlsRef.current) {
        controlsRef.current.target.copy(center);
        controlsRef.current.update();
      }
      
      sceneRef.current.add(object);
      onLoadComplete();
    } catch (e: any) {
      console.error("Error loading/parsing OBJ model:", e);
      onLoadError(e.message || "Failed to parse or display OBJ model. Ensure it's a valid .obj file.");
      cleanupScene();
    }
  }, [modelData, onLoadComplete, onLoadError, cleanupScene]);

  return (
    <div ref={mountRef} className={`w-full h-full ${className || ''} relative`}>
      {!modelData && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground bg-background/50 backdrop-blur-sm rounded-lg"
             aria-label="Model placeholder">
          <UploadCloud className="w-16 h-16 mb-4 text-primary" strokeWidth={1.5}/>
          <p className="text-lg font-medium">Upload an .OBJ model to visualize</p>
          <p className="text-sm">Use controls at the bottom to select a file.</p>
        </div>
      )}
    </div>
  );
};

export default ModelViewer;
