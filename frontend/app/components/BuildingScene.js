"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import { Suspense } from "react";

const FLOOR_COUNT = 12;
const TOWER_MODEL_URL =
  "https://cdn.mint.gg/owned-artifacts/7fb990653cda8d88b941cb30e03141b28e8fd1c90cceb10ab01399bfac90972a";

function useTowerAsset(targetHeight) {
  const { scene } = useGLTF(TOWER_MODEL_URL);

  return useMemo(() => {
    // The source GLB is a static, textured mesh. Clone the scene so each
    // tower can have its own transform while sharing the cached geometry.
    const model = scene.clone(true);
    const sourceBounds = new THREE.Box3().setFromObject(model);
    const sourceSize = sourceBounds.getSize(new THREE.Vector3());
    const sourceCenter = sourceBounds.getCenter(new THREE.Vector3());
    const uniformScale = targetHeight / sourceSize.y;

    model.scale.setScalar(uniformScale);
    model.position.set(
      -sourceCenter.x * uniformScale,
      -sourceBounds.min.y * uniformScale,
      -sourceCenter.z * uniformScale
    );

    return {
      model,
      width: sourceSize.x * uniformScale,
      height: sourceSize.y * uniformScale,
      depth: sourceSize.z * uniformScale,
    };
  }, [scene, targetHeight]);
}

function FloorHighlight({ width, depth, height, floor }) {
  const y = height * ((floor - 0.5) / FLOOR_COUNT);
  const bandHeight = (height / FLOOR_COUNT) * 0.76;
  const railHeight = 0.025;
  const railDepth = 0.035;
  const faceOffset = 0.018;

  const glass = (
    <meshPhysicalMaterial
      color="#f1c77f"
      emissive="#a96f2d"
      emissiveIntensity={0.46}
      metalness={0.18}
      roughness={0.2}
      transparent
      opacity={0.34}
      depthWrite={false}
      side={THREE.DoubleSide}
      clearcoat={0.9}
      clearcoatRoughness={0.16}
    />
  );
  const gold = (
    <meshStandardMaterial
      color="#f4d39a"
      emissive="#c48a3c"
      emissiveIntensity={1.35}
      metalness={0.68}
      roughness={0.22}
    />
  );

  return (
    <group position={[0, y, 0]}>
      {/* Warm translucent panels wrap the selected level on all four elevations. */}
      <mesh position={[0, 0, depth / 2 + faceOffset]}>
        <boxGeometry args={[width * 1.018, bandHeight, 0.018]} />
        {glass}
      </mesh>
      <mesh position={[0, 0, -depth / 2 - faceOffset]}>
        <boxGeometry args={[width * 1.018, bandHeight, 0.018]} />
        {glass}
      </mesh>
      <mesh position={[width / 2 + faceOffset, 0, 0]}>
        <boxGeometry args={[0.018, bandHeight, depth * 1.018]} />
        {glass}
      </mesh>
      <mesh position={[-width / 2 - faceOffset, 0, 0]}>
        <boxGeometry args={[0.018, bandHeight, depth * 1.018]} />
        {glass}
      </mesh>

      {/* Bright metallic edges keep the active level visible while orbiting. */}
      {[-1, 1].map((edge) => (
        <group key={edge} position={[0, edge * (bandHeight / 2), 0]}>
          <mesh position={[0, 0, depth / 2 + railDepth / 2]}>
            <boxGeometry args={[width * 1.055, railHeight, railDepth]} />
            {gold}
          </mesh>
          <mesh position={[0, 0, -depth / 2 - railDepth / 2]}>
            <boxGeometry args={[width * 1.055, railHeight, railDepth]} />
            {gold}
          </mesh>
          <mesh position={[width / 2 + railDepth / 2, 0, 0]}>
            <boxGeometry args={[railDepth, railHeight, depth * 1.055]} />
            {gold}
          </mesh>
          <mesh position={[-width / 2 - railDepth / 2, 0, 0]}>
            <boxGeometry args={[railDepth, railHeight, depth * 1.055]} />
            {gold}
          </mesh>
        </group>
      ))}
      <pointLight
        position={[0, 0.08, 0]}
        color="#e8bb77"
        intensity={0.72}
        distance={Math.max(width, depth) * 1.6}
      />
    </group>
  );
}

function FloorHitZones({ width, depth, height, onSelect }) {
  return Array.from({ length: FLOOR_COUNT }, (_, index) => {
    const floor = index + 1;
    const floorHeight = height / FLOOR_COUNT;

    return (
      <mesh
        key={floor}
        position={[0, height * ((floor - 0.5) / FLOOR_COUNT), 0]}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(floor);
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "grab";
        }}
      >
        <boxGeometry args={[width * 1.025, floorHeight * 0.82, depth * 1.025]} />
        <meshBasicMaterial
          transparent
          opacity={0}
          colorWrite={false}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    );
  });
}

function ArchitecturalTower({
  activeFloor,
  onSelect,
  position,
  targetHeight,
  rotationY = 0,
  secondary = false,
}) {
  const { model, width, height, depth } = useTowerAsset(targetHeight);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <primitive object={model} />
      <FloorHighlight
        width={width}
        depth={depth}
        height={height}
        floor={activeFloor}
      />
      <FloorHitZones
        width={width}
        depth={depth}
        height={height}
        onSelect={onSelect}
      />
      {secondary ? null : (
        <mesh position={[0, height + 0.12, 0]}>
          <boxGeometry args={[width + 0.12, 0.025, depth + 0.12]} />
          <meshStandardMaterial
            color="#d5bd91"
            emissive="#8c7046"
            emissiveIntensity={0.16}
            metalness={0.4}
            roughness={0.35}
          />
        </mesh>
      )}
    </group>
  );
}

function LandscapeTree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.31, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.075, 0.62, 10]} />
        <meshStandardMaterial color="#72533a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.78, 0]} castShadow>
        <icosahedronGeometry args={[0.28, 2]} />
        <meshStandardMaterial color="#486b55" roughness={0.88} />
      </mesh>
      <mesh position={[-0.13, 0.66, 0.08]} castShadow>
        <icosahedronGeometry args={[0.19, 1]} />
        <meshStandardMaterial color="#5b785e" roughness={0.9} />
      </mesh>
      <mesh position={[0.14, 0.67, -0.06]} castShadow>
        <icosahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial color="#3e604b" roughness={0.9} />
      </mesh>
    </group>
  );
}

function PodiumPlanter({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[0.72, 0.2, 0.48]} />
        <meshStandardMaterial color="#b6a78c" roughness={0.78} />
      </mesh>
      {[-0.2, 0, 0.2].map((x, index) => (
        <mesh key={x} position={[x, 0.24 + (index % 2) * 0.035, 0]} castShadow>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshStandardMaterial
            color={index === 1 ? "#55765b" : "#6c8868"}
            roughness={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

function BuildingModel({ activeFloor, onSelect }) {
  return (
    <>
      <hemisphereLight args={["#e7eee9", "#59675d", 1.1]} />
      <ambientLight intensity={0.52} />
      <directionalLight
        position={[7, 12, 8]}
        intensity={2.35}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={24}
      />
      <directionalLight position={[-7, 6, -5]} intensity={0.72} color="#c2d8d2" />

      <group position={[0, -0.5, 0]}>
        {/* Arrival podium, stone edging and landscaped central court. */}
        <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
          <boxGeometry args={[7.1, 0.28, 3.8]} />
          <meshStandardMaterial color="#273a35" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.22, 0]} receiveShadow>
          <boxGeometry args={[6.2, 0.12, 3.12]} />
          <meshStandardMaterial color="#c0b398" roughness={0.66} />
        </mesh>
        <mesh position={[0, 0.295, 0]} receiveShadow>
          <boxGeometry args={[5.98, 0.055, 2.92]} />
          <meshStandardMaterial color="#52645b" roughness={0.88} />
        </mesh>

        {/* Two matching architectural towers create the Aurelia twin-tower identity. */}
        <ArchitecturalTower
          activeFloor={activeFloor}
          onSelect={onSelect}
          position={[-1.32, 0.36, -0.02]}
          targetHeight={4.25}
          rotationY={-0.08}
        />
        <ArchitecturalTower
          activeFloor={activeFloor}
          onSelect={onSelect}
          position={[1.28, 0.36, -0.02]}
          targetHeight={3.78}
          rotationY={0.14}
          secondary
        />

        {/* Arrival canopy and entrance columns. */}
        <mesh position={[0, 0.52, 1.48]} castShadow>
          <boxGeometry args={[1.18, 0.075, 0.58]} />
          <meshStandardMaterial color="#c0a477" metalness={0.38} roughness={0.42} />
        </mesh>
        {[-0.5, 0.5].map((x) => (
          <mesh key={x} position={[x, 0.39, 1.53]} castShadow>
            <boxGeometry args={[0.065, 0.32, 0.08]} />
            <meshStandardMaterial color="#d2c8b6" roughness={0.48} />
          </mesh>
        ))}

        {/* Garden planters and trees around the podium perimeter. */}
        <PodiumPlanter position={[-2.82, 0.31, 1.12]} />
        <PodiumPlanter position={[2.82, 0.31, 1.12]} />
        <PodiumPlanter position={[-2.82, 0.31, -1.12]} />
        <PodiumPlanter position={[2.82, 0.31, -1.12]} />
        <LandscapeTree position={[-2.88, 0.36, 0.62]} scale={0.82} />
        <LandscapeTree position={[2.88, 0.36, 0.62]} scale={0.86} />
        <LandscapeTree position={[-2.88, 0.36, -0.68]} scale={0.74} />
        <LandscapeTree position={[2.88, 0.36, -0.68]} scale={0.76} />

        {/* Reflecting pool between the towers. */}
        <mesh position={[0, 0.34, 0.12]} receiveShadow>
          <boxGeometry args={[0.72, 0.026, 0.9]} />
          <meshPhysicalMaterial
            color="#789f9b"
            metalness={0.25}
            roughness={0.12}
            transparent
            opacity={0.88}
            clearcoat={1}
          />
        </mesh>
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.57, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#17231f" roughness={1} />
      </mesh>
      <ContactShadows position={[0, -0.54, 0]} opacity={0.46} scale={11} blur={2.7} far={5} />
      <Environment preset="city" />

      <OrbitControls
        makeDefault
        autoRotate
        autoRotateSpeed={0.28}
        enableRotate
        enableZoom
        enablePan={false}
        enableDamping
        dampingFactor={0.075}
        rotateSpeed={0.72}
        zoomSpeed={0.78}
        minDistance={7}
        maxDistance={15}
        minPolarAngle={0.38}
        maxPolarAngle={1.5}
        target={[0, 2.45, 0]}
      />
    </>
  );
}

function ModelLoading() {
  return (
    <Html center>
      <div className="scene-loading">
        <span className="loader-dot" />
        Loading architectural model…
      </div>
    </Html>
  );
}

export default function BuildingScene({ activeFloor, onSelectFloor }) {
  return (
    <div
      className="building-canvas"
      aria-label="Interactive realistic 3D residential towers. The model rotates slowly; drag or swipe to orbit, pinch or scroll to zoom, and tap or click a floor to select it."
    >
      <Canvas
        shadows
        dpr={[1, 1.6]}
        camera={{ position: [8.6, 6.1, 10.2], fov: 34 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={<ModelLoading />}>
          <BuildingModel activeFloor={activeFloor} onSelect={onSelectFloor} />
        </Suspense>
      </Canvas>
      <div className="canvas-hint">
        <span className="canvas-hint-desktop">AUTO ROTATING · DRAG TO ORBIT · SCROLL TO ZOOM · CLICK A FLOOR</span>
        <span className="canvas-hint-mobile">AUTO ROTATING · SWIPE TO ORBIT · PINCH TO ZOOM · TAP A FLOOR</span>
      </div>
    </div>
  );
}

useGLTF.preload(TOWER_MODEL_URL);
