"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

const ROOM_PANORAMAS = {
  living:
    "https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/lythwood_lounge.jpg",
  bedroom:
    "https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/relax_inn_seaview_suite.jpg",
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
    const activePointers = new Map();
    let dragging = false;
    let previousX = 0;
    let previousY = 0;
    let pinchStartDistance = 0;
    let pinchStartFov = camera.fov;

    camera.position.set(0, 0, 0);
    camera.rotation.set(0, 0, 0);
    camera.rotation.order = "YXZ";
    camera.fov = 76;
    camera.updateProjectionMatrix();

    const pointerDistance = (first, second) =>
      Math.hypot(second.x - first.x, second.y - first.y);

    const handlePointerDown = (event) => {
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      element.setPointerCapture?.(event.pointerId);

      if (activePointers.size === 1) {
        dragging = true;
        previousX = event.clientX;
        previousY = event.clientY;
        element.style.cursor = "grabbing";
      } else if (activePointers.size === 2) {
        const [first, second] = [...activePointers.values()];
        pinchStartDistance = pointerDistance(first, second);
        pinchStartFov = camera.fov;
        dragging = false;
      }
    };

    const handlePointerMove = (event) => {
      if (!activePointers.has(event.pointerId)) return;

      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (activePointers.size >= 2) {
        const [first, second] = [...activePointers.values()];
        const currentDistance = pointerDistance(first, second);

        if (pinchStartDistance > 0 && currentDistance > 0) {
          camera.fov = THREE.MathUtils.clamp(
            pinchStartFov * (pinchStartDistance / currentDistance),
            48,
            92
          );
          camera.updateProjectionMatrix();
        }
        return;
      }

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
      if (event?.pointerId !== undefined) {
        activePointers.delete(event.pointerId);
        if (element.hasPointerCapture?.(event.pointerId)) {
          element.releasePointerCapture(event.pointerId);
        }
      }

      if (activePointers.size === 1) {
        const remaining = [...activePointers.values()][0];
        previousX = remaining.x;
        previousY = remaining.y;
        dragging = true;
      } else {
        dragging = false;
      }

      pinchStartDistance = 0;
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
          ? "360 degree living room panorama. Swipe or drag to look around; pinch to zoom."
          : "360 degree bedroom panorama. Swipe or drag to look around; pinch to zoom."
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
      <div className="room-tour-canvas-hint">
        <span>360° PANORAMA</span>
        <span className="room-hint-desktop">DRAG TO LOOK AROUND · SCROLL TO ZOOM</span>
        <span className="room-hint-mobile">SWIPE TO LOOK AROUND · PINCH TO ZOOM</span>
      </div>
    </div>
  );
}
