"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import { Suspense } from "react";

const FLOOR_COUNT = 12;

function FloorLevel({ floor, activeFloor, onSelect, width = 1.75 }) {
  const selected = floor === activeFloor;
  const y = 0.38 + floor * 0.34;

  return (
    <group
      position={[0, y, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(floor);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, 0.29, 1.28]} />
        <meshStandardMaterial
          color={selected ? "#d7b77b" : "#263c3a"}
          emissive={selected ? "#9b7134" : "#0b1718"}
          emissiveIntensity={selected ? 0.65 : 0.18}
          metalness={0.62}
          roughness={0.28}
          transparent
          opacity={selected ? 1 : 0.94}
        />
      </mesh>
      <mesh position={[0, -0.13, 0.69]} castShadow>
        <boxGeometry args={[width * 0.88, 0.055, 0.34]} />
        <meshStandardMaterial color={selected ? "#f3d49b" : "#6d7772"} metalness={0.45} roughness={0.3} />
      </mesh>
      {[-0.52, 0, 0.52].map((x) => (
        <mesh key={x} position={[x, 0, 0.651]}>
          <boxGeometry args={[0.36, 0.19, 0.025]} />
          <meshPhysicalMaterial
            color={selected ? "#f9e4bb" : "#9ec8c1"}
            metalness={0.15}
            roughness={0.12}
            transmission={0.2}
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}
      <mesh position={[0, -0.075, 0.86]}>
        <boxGeometry args={[width * 0.82, 0.025, 0.035]} />
        <meshStandardMaterial color={selected ? "#fff0cb" : "#a9b8ae"} metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Rear facade glazing: keeps the building detailed when viewed from behind. */}
      {[-0.52, 0, 0.52].map((x) => (
        <mesh key={`rear-${x}`} position={[x, 0, -0.651]}>
          <boxGeometry args={[0.36, 0.19, 0.025]} />
          <meshPhysicalMaterial
            color={selected ? "#f9e4bb" : "#9ec8c1"}
            metalness={0.15}
            roughness={0.12}
            transmission={0.2}
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}

      {/* Narrow side windows add detail to both elevations. */}
      {[-1, 1].map((side) => (
        <group key={`side-${side}`}>
          {[-0.34, 0.34].map((z) => (
            <mesh
              key={z}
              position={[side * (width / 2 + 0.014), 0, z]}
            >
              <boxGeometry args={[0.025, 0.17, 0.25]} />
              <meshPhysicalMaterial
                color={selected ? "#f9e4bb" : "#9ec8c1"}
                metalness={0.15}
                roughness={0.12}
                transmission={0.15}
                transparent
                opacity={0.78}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Tower({ x, floors, activeFloor, onSelect, width }) {
  return (
    <group position={[x, 0, 0]}>
      {Array.from({ length: floors }, (_, index) => (
        <FloorLevel
          key={index + 1}
          floor={index + 1}
          activeFloor={activeFloor}
          onSelect={onSelect}
          width={width}
        />
      ))}
      <mesh position={[0, 0.29 + floors * 0.34, 0]} castShadow>
        <boxGeometry args={[width + 0.12, 0.18, 1.42]} />
        <meshStandardMaterial color="#bd9a63" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.43 + floors * 0.34, 0]}>
        <boxGeometry args={[width - 0.2, 0.08, 1.15]} />
        <meshStandardMaterial color="#1c2928" metalness={0.3} roughness={0.55} />
      </mesh>
    </group>
  );
}

function LandscapeTree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.065, 0.5, 8]} />
        <meshStandardMaterial color="#70543c" />
      </mesh>
      <mesh position={[0, 0.68, 0]} castShadow>
        <coneGeometry args={[0.29, 0.8, 9]} />
        <meshStandardMaterial color="#466451" roughness={0.9} />
      </mesh>
    </group>
  );
}

function BuildingModel({ activeFloor, onSelect }) {
  return (
    <>
      <ambientLight intensity={1.05} />
      <directionalLight position={[5, 10, 7]} intensity={2.1} castShadow />
      <pointLight position={[-5, 4, -4]} intensity={1.1} color="#9fc8bb" />
      <group position={[0, -0.5, 0]}>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[6.7, 0.28, 3.5]} />
          <meshStandardMaterial color="#273a35" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.5, 0.32, 2.5]} />
          <meshStandardMaterial color="#b29a73" roughness={0.48} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[5.2, 0.12, 2.3]} />
          <meshStandardMaterial color="#354642" roughness={0.5} />
        </mesh>
        <Tower x={-1.4} floors={FLOOR_COUNT} activeFloor={activeFloor} onSelect={onSelect} width={1.72} />
        <Tower x={1.35} floors={10} activeFloor={activeFloor} onSelect={onSelect} width={1.72} />
        <LandscapeTree position={[-2.55, 0.18, 1.05]} scale={0.9} />
        <LandscapeTree position={[2.55, 0.18, 1.0]} scale={1.05} />
        <LandscapeTree position={[-2.75, 0.18, -0.8]} scale={0.78} />
        <LandscapeTree position={[2.7, 0.18, -0.85]} scale={0.82} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.57, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#101817" roughness={1} />
      </mesh>
      <ContactShadows position={[0, -0.54, 0]} opacity={0.42} scale={11} blur={2.5} far={5} />
      <Environment preset="city" />
      <OrbitControls
        makeDefault
        autoRotate
        autoRotateSpeed={0.42}
        enablePan={false}
        enableDamping
        minDistance={6}
        maxDistance={13}
        minPolarAngle={0.55}
        maxPolarAngle={1.48}
        target={[0, 2.45, 0]}
      />
    </>
  );
}

export default function BuildingScene({ activeFloor, onSelectFloor }) {
  return (
    <div className="building-canvas" aria-label="Interactive 3D residential building. Drag to rotate and select a floor.">
      <Canvas
        shadows
        dpr={[1, 1.6]}
        camera={{ position: [7.8, 5.2, 8.8], fov: 36 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <BuildingModel activeFloor={activeFloor} onSelect={onSelectFloor} />
        </Suspense>
      </Canvas>
      <div className="canvas-hint">DRAG TO EXPLORE <span>•</span> CLICK A FLOOR TO SELECT</div>
    </div>
  );
}
