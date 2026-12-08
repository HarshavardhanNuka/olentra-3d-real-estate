"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

const ROOM_PANORAMAS = {
  living:
    "https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/cayley_interior.jpg",
  bedroom:
    "https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/hotel_room.jpg",
};

function PanoramaSphere({ room }) {
  const texture = useTexture(ROOM_PANORAMAS[room]);
  const { camera, gl } = useThree();

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
  }, [texture]);

  useEffect(() => {
    const element = gl.domElement;
    let dragging = false;
    let previousX = 0;
    let previousY = 0;

    camera.position.set(0, 0, 0);
    camera.rotation.set(0, 0, 0);
    camera.rotation.order = "YXZ";
    camera.fov = 76;
    camera.updateProjectionMatrix();

    const handlePointerDown = (event) => {
      dragging = true;
      previousX = event.clientX;
      previousY = event.clientY;
      element.setPointerCapture?.(event.pointerId);
      element.style.cursor = "grabbing";
    };

    const handlePointerMove = (event) => {
      if (!dragging) return;

      const deltaX = event.clientX - previousX;
      const deltaY = event.clientY - previousY;
      previousX = event.clientX;
      previousY = event.clientY;

      camera.rotation.y -= deltaX * 0.0028;
      camera.rotation.x -= deltaY * 0.0022;
      camera.rotation.x = THREE.MathUtils.clamp(
        camera.rotation.x,
        -Math.PI / 2 + 0.08,
        Math.PI / 2 - 0.08
      );
    };

    const stopDragging = (event) => {
      dragging = false;
      if (event?.pointerId !== undefined && element.hasPointerCapture?.(event.pointerId)) {
        element.releasePointerCapture(event.pointerId);
      }
      element.style.cursor = "grab";
    };

    const handleWheel = (event) => {
      event.preventDefault();
      camera.fov = THREE.MathUtils.clamp(
        camera.fov + event.deltaY * 0.025,
        48,
        92
      );
      camera.updateProjectionMatrix();
    };

    element.style.cursor = "grab";
    element.style.touchAction = "none";
    element.addEventListener("pointerdown", handlePointerDown);
    element.addEventListener("pointermove", handlePointerMove);
    element.addEventListener("pointerup", stopDragging);
    element.addEventListener("pointercancel", stopDragging);
    element.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      element.removeEventListener("pointerdown", handlePointerDown);
      element.removeEventListener("pointermove", handlePointerMove);
      element.removeEventListener("pointerup", stopDragging);
      element.removeEventListener("pointercancel", stopDragging);
      element.removeEventListener("wheel", handleWheel);
      element.style.cursor = "auto";
      element.style.touchAction = "auto";
    };
  }, [camera, gl]);

  return (
    <mesh>
      <sphereGeometry args={[40, 96, 64]} />
      <meshBasicMaterial
        map={texture}
        side={THREE.BackSide}
        toneMapped={false}
      />
    </mesh>
  );
}

export default function RoomTour({ activeRoom }) {
  return (
    <div
      className="room-tour-canvas"
      role="img"
      aria-label={
        activeRoom === "living"
          ? "360 degree living room panorama. Drag to look around."
          : "360 degree bedroom panorama. Drag to look around."
      }
    >
      <Canvas
        key={activeRoom}
        camera={{ position: [0, 0, 0], fov: 76, near: 0.1, far: 80 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          <PanoramaSphere room={activeRoom} />
        </Suspense>
      </Canvas>
      <div className="room-tour-loading">
        <span className="loader-dot" /> Loading 360° room view…
      </div>
      <div className="room-tour-canvas-hint">
        <span>360° PANORAMA</span>
        <span>DRAG TO LOOK AROUND · SCROLL TO ZOOM</span>
      </div>
    </div>
  );
}
