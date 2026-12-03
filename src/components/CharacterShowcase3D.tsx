import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildCustomer3D, buildVirgi3D, ChibiRig } from '../three/chibiBuilder';
import {
  createStudioRenderer,
  createWarungTileTexture,
  disposeObject3D,
  scheduleAfterDraw,
  setupStudioEnvironment,
} from '../three/sceneUtils';
import { CostumeId, CustomerArchetype } from '../types/game';

interface CharacterShowcase3DProps {
  costume: CostumeId;
  mode: 'hero_squad' | 'wardrobe' | 'celebration';
  bgColor?: string;
}

export const CharacterShowcase3D: React.FC<CharacterShowcase3DProps> = ({
  costume,
  mode,
  bgColor = '#F7EBDC',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const propsRef = useRef({ costume, mode });
  propsRef.current = { costume, mode };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { renderer, isSoftwareGl } = createStudioRenderer(container);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bg = new THREE.Color(bgColor);
    scene.background = bg;
    scene.fog = new THREE.Fog(bg, 6.5, 14);

    const envTex = setupStudioEnvironment(renderer, scene);
    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      30
    );
    if (mode === 'hero_squad') {
      camera.position.set(0, 1.55, 4.15);
      camera.lookAt(0, 0.85, 0);
    } else {
      camera.position.set(0, 1.38, 3.05);
      camera.lookAt(0, 0.82, 0);
    }

    // 3-Point Warm Studio Lighting
    const hemi = new THREE.HemisphereLight(0xfff8ed, 0x9a7b64, 1.1);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e0, 1.45);
    key.position.set(3.2, 5.0, 4.2);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 0.6);
    rim.position.set(-3.2, 3.0, -3.0);
    scene.add(rim);

    // Pedestal / Floor
    const tileTex = createWarungTileTexture(maxAniso);
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(mode === 'hero_squad' ? 2.1 : 1.15, mode === 'hero_squad' ? 2.25 : 1.25, 0.16, 36),
      new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.65 })
    );
    podium.position.y = -0.08;
    podium.receiveShadow = true;
    scene.add(podium);

    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(mode === 'hero_squad' ? 2.12 : 1.17, 0.032, 10, 40),
      new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.35, metalness: 0.2 })
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = 0.0;
    scene.add(trimRing);

    // Turntable group so user can drag horizontally to inspect 3D characters 360°
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    let currentCostume: CostumeId = propsRef.current.costume;
    let virgiRig: ChibiRig = buildVirgi3D(currentCostume, maxAniso);
    stageGroup.add(virgiRig.root);

    // Optional NPC companions in Title Hero Squad
    const extraRigs: { rig: ChibiRig; archetype: CustomerArchetype; offset: number }[] = [];
    if (mode === 'hero_squad') {
      const companions: { archetype: CustomerArchetype; x: number; z: number; rotY: number }[] = [
        { archetype: 'virgengs', x: -1.18, z: -0.32, rotY: 0.28 },
        { archetype: 'vlogger', x: 1.18, z: -0.32, rotY: -0.28 },
        { archetype: 'member_teater', x: -0.62, z: -0.82, rotY: 0.12 },
        { archetype: 'pelajar', x: 0.62, z: -0.82, rotY: -0.12 },
      ];
      companions.forEach((c, idx) => {
        const rig = buildCustomer3D(c.archetype);
        rig.root.position.set(c.x, 0, c.z);
        rig.root.rotation.y = c.rotY;
        stageGroup.add(rig.root);
        extraRigs.push({ rig, archetype: c.archetype, offset: idx * 1.4 });
      });
    }

    // Drag-to-rotate interaction
    let isDragging = false;
    let prevX = 0;
    let targetRotY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      targetRotY += dx * 0.011;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    dom.addEventListener('webglcontextlost', onContextLost);
    dom.addEventListener('webglcontextrestored', onContextRestored);

    let resizeRafId = 0;
    let lastW = Math.max(1, container.clientWidth);
    let lastH = Math.max(1, container.clientHeight);
    const resizeObserver = new ResizeObserver(() => {
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        if (!container || disposed) return;
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        if (w === lastW && h === lastH) return;
        lastW = w;
        lastH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.08, clock.getDelta());
      const t = clock.getElapsedTime();

      if (propsRef.current.costume !== currentCostume) {
        stageGroup.remove(virgiRig.root);
        disposeObject3D(virgiRig.root);
        currentCostume = propsRef.current.costume;
        virgiRig = buildVirgi3D(currentCostume, maxAniso);
        stageGroup.add(virgiRig.root);
      }

      if (!isDragging) {
        const autoSway = mode === 'wardrobe' ? t * 0.55 : Math.sin(t * 0.45) * 0.25;
        targetRotY = mode === 'wardrobe' ? targetRotY + dt * 0.45 : autoSway;
      }
      stageGroup.rotation.y = THREE.MathUtils.damp(stageGroup.rotation.y, targetRotY, 6, dt);

      // Animate Virgi
      if (mode === 'celebration') {
        virgiRig.bodyGroup.position.y = Math.abs(Math.sin(t * 5.2)) * 0.1;
        virgiRig.rightArm.rotation.x = -1.1 + Math.sin(t * 8) * 0.35;
        virgiRig.leftArm.rotation.x = -0.8 + Math.cos(t * 8) * 0.3;
        virgiRig.headGroup.rotation.z = Math.sin(t * 4) * 0.08;
      } else {
        virgiRig.bodyGroup.position.y = Math.sin(t * 3.2) * 0.035;
        virgiRig.headGroup.rotation.z = Math.sin(t * 1.8) * 0.05;
        virgiRig.rightArm.rotation.x = -0.45 + Math.sin(t * 3.2) * 0.16;
        virgiRig.leftArm.rotation.x = Math.sin(t * 2.5) * 0.09;
      }

      // Animate NPC Squad
      extraRigs.forEach(({ rig, archetype, offset }) => {
        rig.bodyGroup.position.y = Math.sin(t * 3.1 + offset) * 0.03;
        rig.headGroup.rotation.z = Math.sin(t * 2 + offset) * 0.05;
        if (archetype === 'virgengs' || archetype === 'member_teater') {
          rig.rightArm.rotation.x = -0.8 + Math.sin(t * 6 + offset) * 0.35;
          rig.rightArm.rotation.z = Math.cos(t * 6 + offset) * 0.22;
        } else {
          rig.rightArm.rotation.x = -0.35 + Math.sin(t * 2.6 + offset) * 0.1;
        }
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);
      disposeObject3D(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, [bgColor, mode]);

  if (contextLost) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#F7EBDC] text-xs text-[#5C534C]">
        Memuat karakter 3D...
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />;
};
