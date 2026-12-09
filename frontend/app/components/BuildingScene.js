"use client";

import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  OrbitControls,
} from "@react-three/drei";
import { Suspense } from "react";

const FLOOR_COUNT = 12;
const FLOOR_STEP = 0.34;
const TOWER_DEPTH = 1.38;

function Glass({ selected = false }) {
  return (
    <meshPhysicalMaterial
      color={selected ? "#f2d6a0" : "#91b8b6"}
      emissive={selected ? "#8a6332" : "#152d31"}
      emissiveIntensity={selected ? 0.42 : 0.08}
      metalness={0.32}
      roughness={0.16}
      transmission={0.12}
      transparent
      opacity={selected ? 0.92 : 0.82}
      clearcoat={0.9}
      clearcoatRoughness={0.12}
    />
  );
}

function FloorLevel({ floor, activeFloor, onSelect, width = 1.72 }) {
  const selected = floor === activeFloor;
  const y = 0.38 + floor * FLOOR_STEP;
  const depth = TOWER_DEPTH;
  const windowCount = 4;
  const windowWidth = width / windowCount - 0.075;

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
      {/* Structural floor slab and dark recessed facade band. */}
      <mesh position={[0, -0.125, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.1, 0.075, depth + 0.1]} />
        <meshStandardMaterial
          color={selected ? "#d3b17a" : "#b9b6a9"}
          metalness={0.24}
          roughness={0.5}
        />
      </mesh>
      <mesh position={[0, 0.015, 0]} castShadow>
        <boxGeometry args={[width, 0.25, depth]} />
        <meshStandardMaterial color="#283936" roughness={0.72} metalness={0.12} />
      </mesh>

      {/* Four tall glazed window bays on the front and rear elevations. */}
      {Array.from({ length: windowCount }, (_, index) => {
        const x = -width / 2 + width * (index + 0.5) / windowCount;
        return (
          <group key={`front-window-${index}`}>
            <mesh position={[x, 0.018, depth / 2 + 0.014]}>
              <boxGeometry args={[windowWidth, 0.205, 0.026]} />
              <Glass selected={selected} />
            </mesh>
            <mesh position={[x, 0.018, -depth / 2 - 0.014]}>
              <boxGeometry args={[windowWidth, 0.205, 0.026]} />
              <Glass selected={selected} />
            </mesh>
            <mesh position={[x, -0.105, depth / 2 + 0.027]}>
              <boxGeometry args={[windowWidth, 0.028, 0.035]} />
              <meshStandardMaterial color="#c8bda7" roughness={0.62} />
            </mesh>
            <mesh position={[x, -0.105, -depth / 2 - 0.027]}>
              <boxGeometry args={[windowWidth, 0.028, 0.035]} />
              <meshStandardMaterial color="#c8bda7" roughness={0.62} />
            </mesh>
          </group>
        );
      })}

      {/* Champagne aluminium mullions and corner piers. */}
      {Array.from({ length: windowCount + 1 }, (_, index) => {
        const x = -width / 2 + width * index / windowCount;
        return (
          <mesh key={`mullion-${index}`} position={[x, 0.01, depth / 2 + 0.035]}>
            <boxGeometry args={[0.026, 0.27, 0.045]} />
            <meshStandardMaterial color="#b7a47f" metalness={0.72} roughness={0.28} />
          </mesh>
        );
      })}
      {[-1, 1].map((side) => (
        <group key={`side-glazing-${side}`}>
          {[-0.43, 0, 0.43].map((z) => (
            <mesh
              key={z}
              position={[side * (width / 2 + 0.016), 0.02, z]}
            >
              <boxGeometry args={[0.028, 0.205, 0.34]} />
              <Glass selected={selected} />
            </mesh>
          ))}
          <mesh position={[side * (width / 2 + 0.035), 0.01, 0]}>
            <boxGeometry args={[0.055, 0.28, 0.045]} />
            <meshStandardMaterial color="#b6a27d" metalness={0.58} roughness={0.34} />
          </mesh>
        </group>
      ))}

      {/* Recessed balcony deck, frameless glass balustrade and slim top rail. */}
      <mesh position={[0, -0.105, depth / 2 + 0.235]} castShadow receiveShadow>
        <boxGeometry args={[width * 0.96, 0.065, 0.43]} />
        <meshStandardMaterial
          color={selected ? "#d6b57e" : "#9eaa9f"}
          metalness={0.32}
          roughness={0.38}
        />
      </mesh>
      <mesh position={[0, 0.065, depth / 2 + 0.425]}>
        <boxGeometry args={[width * 0.91, 0.17, 0.018]} />
        <meshPhysicalMaterial
          color={selected ? "#f5dfb5" : "#c7ded9"}
          metalness={0.18}
          roughness={0.09}
          transparent
          opacity={0.43}
          transmission={0.35}
          thickness={0.035}
        />
      </mesh>
      <mesh position={[0, 0.155, depth / 2 + 0.425]}>
        <boxGeometry args={[width * 0.94, 0.018, 0.035]} />
        <meshStandardMaterial color="#b8a27a" metalness={0.76} roughness={0.22} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={`balcony-side-${side}`}>
          <mesh position={[side * (width * 0.47), 0.065, depth / 2 + 0.22]}>
            <boxGeometry args={[0.018, 0.17, 0.38]} />
            <meshPhysicalMaterial
              color="#c7ded9"
              roughness={0.1}
              metalness={0.16}
              transparent
              opacity={0.4}
            />
          </mesh>
          <mesh position={[side * (width * 0.47), 0.155, depth / 2 + 0.22]}>
            <boxGeometry args={[0.035, 0.018, 0.42]} />
            <meshStandardMaterial color="#b8a27a" metalness={0.76} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Subtle vertical fins give the facade depth when orbiting the model. */}
      {[-1, 1].map((side) => (
        <mesh
          key={`fin-${side}`}
          position={[side * (width / 2 - 0.035), 0, -0.16]}
          castShadow
        >
          <boxGeometry args={[0.07, 0.29, 0.12]} />
          <meshStandardMaterial color="#d0c7b4" roughness={0.48} metalness={0.24} />
        </mesh>
      ))}
      <mesh position={[0, 0.132, 0]}>
        <boxGeometry args={[width + 0.04, 0.025, depth + 0.04]} />
        <meshStandardMaterial color={selected ? "#e4c48e" : "#596762"} metalness={0.42} roughness={0.36} />
      </mesh>
    </group>
  );
}

function Tower({ x, floors, activeFloor, onSelect, width = 1.72 }) {
  const topY = 0.38 + floors * FLOOR_STEP + 0.2;
  const fullHeight = floors * FLOOR_STEP + 0.12;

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

      {/* Continuous structural corner blades. */}
      {[-1, 1].map((sideX) =>
        [-1, 1].map((sideZ) => (
          <mesh
            key={`column-${sideX}-${sideZ}`}
            position={[
              sideX * (width / 2 - 0.025),
              0.38 + fullHeight / 2,
              sideZ * (TOWER_DEPTH / 2 - 0.025),
            ]}
            castShadow
          >
            <boxGeometry args={[0.075, fullHeight, 0.075]} />
            <meshStandardMaterial color="#d0c8b8" roughness={0.46} metalness={0.18} />
          </mesh>
        ))
      )}

      {/* Roof slab, penthouse core and rooftop pergola. */}
      <mesh position={[0, topY, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.22, 0.16, TOWER_DEPTH + 0.2]} />
        <meshStandardMaterial color="#c3b69d" metalness={0.3} roughness={0.44} />
      </mesh>
      <mesh position={[0, topY + 0.19, -0.12]} castShadow>
        <boxGeometry args={[width * 0.58, 0.28, 0.7]} />
        <meshStandardMaterial color="#354641" roughness={0.62} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={`pergola-${side}`}
          position={[side * (width * 0.31), topY + 0.39, 0]}
          castShadow
        >
          <boxGeometry args={[0.045, 0.055, 1.2]} />
          <meshStandardMaterial color="#b69c6f" metalness={0.65} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, topY + 0.39, 0]}>
        <boxGeometry args={[width * 0.68, 0.04, 0.045]} />
        <meshStandardMaterial color="#b69c6f" metalness={0.65} roughness={0.28} />
      </mesh>
    </group>
  );
}

function LandscapeTree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.075, 0.6, 10]} />
        <meshStandardMaterial color="#72533a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.78, 0]} castShadow>
        <icosahedronGeometry args={[0.27, 2]} />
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

function Planter({ position, width = 0.68, depth = 0.42 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[width, 0.16, depth]} />
        <meshStandardMaterial color="#b6a78c" roughness={0.78} />
      </mesh>
      {[-0.2, 0, 0.2].map((x, index) => (
        <mesh key={x} position={[x, 0.22 + (index % 2) * 0.035, 0]} castShadow>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshStandardMaterial color={index === 1 ? "#55765b" : "#6c8868"} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function BuildingModel({ activeFloor, onSelect }) {
  return (
    <>
      <hemisphereLight args={["#e7eee9", "#58645a", 1.15]} />
      <ambientLight intensity={0.48} />
      <directionalLight
        position={[7, 12, 8]}
        intensity={2.55}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={24}
      />
      <directionalLight position={[-7, 6, -5]} intensity={0.75} color="#bdd4d1" />

      <group position={[0, -0.5, 0]}>
        {/* Layered landscaped podium. */}
        <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
          <boxGeometry args={[7.05, 0.28, 3.8]} />
          <meshStandardMaterial color="#263a35" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.22, 0]} receiveShadow>
          <boxGeometry args={[5.9, 0.12, 2.9]} />
          <meshStandardMaterial color="#c0b398" roughness={0.66} />
        </mesh>
        <mesh position={[0, 0.295, 0]} receiveShadow>
          <boxGeometry args={[5.72, 0.055, 2.72]} />
          <meshStandardMaterial color="#52645b" roughness={0.88} />
        </mesh>

        {/* Central reflecting pool and arrival court. */}
        <mesh position={[0, 0.335, 0.12]} receiveShadow>
          <boxGeometry args={[0.78, 0.025, 0.92]} />
          <meshPhysicalMaterial
            color="#789f9b"
            metalness={0.28}
            roughness={0.12}
            transparent
            opacity={0.88}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0, 0.35, 0.12]}>
          <boxGeometry args={[0.82, 0.035, 0.96]} />
          <meshStandardMaterial color="#d0c2a5" roughness={0.58} wireframe={false} />
        </mesh>

        {/* Twin residential towers. Every floor remains independently selectable. */}
        <Tower x={-1.42} floors={FLOOR_COUNT} activeFloor={activeFloor} onSelect={onSelect} />
        <Tower x={1.38} floors={10} activeFloor={activeFloor} onSelect={onSelect} />

        {/* Rooftop / podium planting and landscaped perimeter. */}
        <Planter position={[-2.75, 0.31, 1.15]} width={0.78} />
        <Planter position={[2.72, 0.31, 1.12]} width={0.78} />
        <Planter position={[-2.72, 0.31, -1.1]} width={0.78} />
        <Planter position={[2.7, 0.31, -1.08]} width={0.78} />
        <LandscapeTree position={[-2.85, 0.36, 0.75]} scale={0.85} />
        <LandscapeTree position={[2.83, 0.36, 0.72]} scale={0.92} />
        <LandscapeTree position={[-2.82, 0.36, -0.76]} scale={0.75} />
        <LandscapeTree position={[2.8, 0.36, -0.78]} scale={0.78} />

        {/* Arrival canopy and entry piers. */}
        <mesh position={[0, 0.53, 1.48]} castShadow>
          <boxGeometry args={[1.12, 0.075, 0.58]} />
          <meshStandardMaterial color="#c0a477" metalness={0.38} roughness={0.42} />
        </mesh>
        {[-0.48, 0.48].map((x) => (
          <mesh key={x} position={[x, 0.4, 1.53]} castShadow>
            <boxGeometry args={[0.065, 0.32, 0.08]} />
            <meshStandardMaterial color="#d2c8b6" roughness={0.48} />
          </mesh>
        ))}
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.57, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#17231f" roughness={1} />
      </mesh>
      <ContactShadows position={[0, -0.54, 0]} opacity={0.48} scale={11} blur={2.8} far={5} />
      <Environment preset="city" />

      <OrbitControls
        makeDefault
        autoRotate
        autoRotateSpeed={0.34}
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

export default function BuildingScene({ activeFloor, onSelectFloor }) {
  return (
    <div
      className="building-canvas"
      aria-label="Interactive 3D residential building. The model rotates slowly; drag to orbit, scroll to zoom, and click a floor to select it."
    >
      <Canvas
        shadows
        dpr={[1, 1.6]}
        camera={{ position: [8.4, 6.1, 10.1], fov: 34 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <BuildingModel activeFloor={activeFloor} onSelect={onSelectFloor} />
        </Suspense>
      </Canvas>
      <div className="canvas-hint">
        AUTO ROTATING <span>•</span> DRAG TO ORBIT <span>•</span> SCROLL TO ZOOM <span>•</span> CLICK A FLOOR
      </div>
    </div>
  );
}
