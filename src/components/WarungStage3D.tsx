import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildCustomer3D, buildVirgi3D, ChibiRig } from '../three/chibiBuilder';
import {
  createStudioRenderer,
  createWarungTileTexture,
  createWoodTexture,
  disposeObject3D,
  scheduleAfterDraw,
  setupStudioEnvironment,
} from '../three/sceneUtils';
import { CostumeId, CustomerOrder, WeatherEvent } from '../types/game';

interface WarungStage3DProps {
  costume: CostumeId;
  customers: CustomerOrder[];
  isPanicking: boolean;
  stirPulse: number;
  weather: WeatherEvent;
  dekorasiLevel: number;
  onClickCustomer: (customerId: string) => void;
}

const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

export const WarungStage3D: React.FC<WarungStage3DProps> = ({
  costume,
  customers,
  isPanicking,
  stirPulse,
  weather,
  dekorasiLevel,
  onClickCustomer,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Latest reactive props stored in ref so Three.js scene never tears down on state changes
  const stateRef = useRef({
    costume,
    customers,
    isPanicking,
    stirPulse,
    weather,
    dekorasiLevel,
    onClickCustomer,
  });
  stateRef.current = {
    costume,
    customers,
    isPanicking,
    stirPulse,
    weather,
    dekorasiLevel,
    onClickCustomer,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { renderer, isSoftwareGl } = createStudioRenderer(container);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = weather === 'hujan_deras' ? 0x263140 : weather === 'rush_teater' ? 0x3b2633 : 0xf4dec4;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 8.5, 19);

    const envTex = setupStudioEnvironment(renderer, scene);
    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    // Camera framed comfortably like an Android cooking game 3D counter view
    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      40
    );
    camera.position.set(0, 2.55, 5.85);
    camera.lookAt(0, 1.0, -0.35);

    // Warm/Cool 3-point studio lighting rig
    const hemi = new THREE.HemisphereLight(0xfff5e4, 0x7c5a44, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.45);
    keyLight.position.set(3.5, 6.2, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.55);
    rimLight.position.set(-4.2, 3.8, -3.5);
    scene.add(rimLight);

    // === 3D WARUNG SEBLAK ENVIRONMENT ===
    const envGroup = new THREE.Group();
    scene.add(envGroup);

    const tileTex = createWarungTileTexture(maxAniso);
    const woodTex = createWoodTexture(maxAniso);

    // Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 12),
      new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.78 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    envGroup.add(floor);

    // Back Warung Wall
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(12.5, 4.4, 0.25),
      new THREE.MeshStandardMaterial({ color: 0xf7e7d2, roughness: 0.85 })
    );
    wall.position.set(0, 2.2, -3.1);
    wall.receiveShadow = true;
    envGroup.add(wall);

    // Warm Wood Wainscoting on lower back wall
    const wainscot = new THREE.Mesh(
      new THREE.BoxGeometry(12.4, 1.35, 0.28),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.65 })
    );
    wainscot.position.set(0, 0.68, -3.05);
    envGroup.add(wainscot);

    // Wooden Serving Counter & Glass Prasmanan Etalase
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.88, 0.92),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.58 })
    );
    counter.position.set(0.45, 0.44, -0.35);
    counter.castShadow = true;
    counter.receiveShadow = true;
    envGroup.add(counter);

    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 0.08, 1.02),
      new THREE.MeshStandardMaterial({ color: 0xfaf3e8, roughness: 0.35 })
    );
    counterTop.position.set(0.45, 0.9, -0.35);
    counterTop.receiveShadow = true;
    envGroup.add(counterTop);

    // Colorful 3D Prasmanan Topping Bowls on the counter
    const bowlColors = [0xfb923c, 0xd97706, 0xdc2626, 0x22c55e, 0xfacc15, 0xec4899];
    bowlColors.forEach((col, i) => {
      const bx = -1.2 + i * 0.66;
      const tray = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.16, 0.14, 14),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.15 })
      );
      tray.position.set(bx, 1.01, -0.32);
      const fill = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })
      );
      fill.position.set(bx, 1.04, -0.32);
      envGroup.add(tray, fill);
    });

    // Etalase Glass Sneeze-Guard
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.28,
      roughness: 0.1,
      metalness: 0.1,
      depthWrite: false,
    });
    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.42, 0.04), glassMat);
    glassFront.position.set(0.45, 1.15, 0.1);
    glassFront.renderOrder = 4;
    envGroup.add(glassFront);

    // Hanging Paper Lanterns
    const lanternColors = [0xd93829, 0xf59e0b, 0x38bdf8, 0xf43f5e];
    lanternColors.forEach((col, i) => {
      const lx = -2.4 + i * 1.6;
      const lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 14, 12),
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.55,
          roughness: 0.45,
        })
      );
      lantern.scale.set(0.9, 1.25, 0.9);
      lantern.position.set(lx, 2.9, -0.8);
      envGroup.add(lantern);
    });

    // Idol Poster Wall & Glowing Lightstick Shelf (scales with dekorasiLevel!)
    const posterColors = [0x38bdf8, 0xf472b6, 0xfacc15];
    posterColors.forEach((col, idx) => {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.86, 1.06, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
      );
      frame.position.set(-2.3 + idx * 1.15, 2.35, -2.92);
      const art = new THREE.Mesh(
        new THREE.BoxGeometry(0.74, 0.92, 0.06),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 })
      );
      art.position.set(-2.3 + idx * 1.15, 2.35, -2.9);
      envGroup.add(frame, art);
    });

    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.07, 0.25),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.5 })
    );
    shelf.position.set(1.9, 2.1, -2.85);
    envGroup.add(shelf);

    const lsCount = Math.min(7, 2 + stateRef.current.dekorasiLevel * 2);
    const lsPalette = [0xf43f5e, 0x38bdf8, 0xfacc15, 0x4ade80, 0xc084fc, 0xfb923c, 0x2dd4bf];
    for (let i = 0; i < lsCount; i++) {
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.32, 8),
        new THREE.MeshStandardMaterial({
          color: lsPalette[i % lsPalette.length],
          emissive: lsPalette[i % lsPalette.length],
          emissiveIntensity: 0.75,
        })
      );
      stick.position.set(0.95 + i * 0.32, 2.3, -2.82);
      envGroup.add(stick);
    }

    // 3D Rain Particles (visible when Hujan Deras)
    const rainGroup = new THREE.Group();
    const rainGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.45, 5);
    const rainMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.55,
    });
    const rainDrops: THREE.Mesh[] = [];
    for (let i = 0; i < 28; i++) {
      const drop = new THREE.Mesh(rainGeo, rainMat);
      drop.position.set((Math.random() - 0.5) * 9, Math.random() * 4.5, -1.8 + Math.random() * 4);
      drop.rotation.z = 0.14;
      rainDrops.push(drop);
      rainGroup.add(drop);
    }
    rainGroup.visible = weather === 'hujan_deras';
    scene.add(rainGroup);

    // === 3D VIRGI (MAIN CHARACTER) ===
    let currentCostume: CostumeId = stateRef.current.costume;
    let virgiRig: ChibiRig = buildVirgi3D(currentCostume, maxAniso);
    virgiRig.root.position.set(-2.35, 0, -1.35);
    virgiRig.root.rotation.y = 0.32;
    scene.add(virgiRig.root);

    // === DYNAMIC 3D NPC CUSTOMERS MAP ===
    const npcMap = new Map<
      string,
      { rig: ChibiRig; targetX: number; targetZ: number; phaseOffset: number }
    >();
    const npcContainer = new THREE.Group();
    scene.add(npcContainer);

    const slotPositionsX = [-1.45, -0.35, 0.75, 1.85, 2.85];

    const syncNpcs = () => {
      const activeList = stateRef.current.customers;
      const activeIds = new Set(activeList.map((c) => c.id));

      // Remove departed NPCs
      for (const [id, entry] of npcMap.entries()) {
        if (!activeIds.has(id)) {
          npcContainer.remove(entry.rig.root);
          disposeObject3D(entry.rig.root);
          npcMap.delete(id);
        }
      }

      // Add or update active NPCs
      activeList.forEach((cust, index) => {
        const slotX = slotPositionsX[index % slotPositionsX.length];
        const slotZ = cust.status === 'picking' ? 0.85 : 0.62;
        let entry = npcMap.get(cust.id);
        if (!entry) {
          const rig = buildCustomer3D(cust.archetype);
          rig.root.position.set(slotX + 1.8, 0, 2.35); // walk in from entrance
          rig.root.rotation.y = Math.PI; // face Virgi & counter slightly angled toward camera
          rig.root.userData.customerId = cust.id;
          rig.root.traverse((obj) => {
            obj.userData.customerId = cust.id;
          });
          npcContainer.add(rig.root);
          entry = { rig, targetX: slotX, targetZ: slotZ, phaseOffset: Math.random() * Math.PI * 2 };
          npcMap.set(cust.id, entry);
        } else {
          entry.targetX = slotX;
          entry.targetZ = slotZ;
        }
      });
    };

    // Click / Tap Raycasting on 3D NPCs!
    const handlePointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(npcContainer.children, true);
      if (hits.length > 0) {
        const cid = hits[0].object.userData.customerId as string | undefined;
        if (cid) {
          stateRef.current.onClickCustomer(cid);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    // WebGL Context Loss Safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Resize Observer (rAF-scheduled + updateStyle=false prevents layout feedback loops)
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

    // === ANIMATION LOOP ===
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let lastStirPulse = stateRef.current.stirPulse;
    let stirAnimRemaining = 0;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.08, clock.getDelta());
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      // Rebuild Virgi if costume changed
      if (s.costume !== currentCostume) {
        scene.remove(virgiRig.root);
        disposeObject3D(virgiRig.root);
        currentCostume = s.costume;
        virgiRig = buildVirgi3D(currentCostume, maxAniso);
        virgiRig.root.position.set(-2.35, 0, -1.35);
        virgiRig.root.rotation.y = 0.32;
        scene.add(virgiRig.root);
      }

      // Detect stir pulse
      if (s.stirPulse !== lastStirPulse) {
        lastStirPulse = s.stirPulse;
        stirAnimRemaining = 0.45;
      }
      if (stirAnimRemaining > 0) {
        stirAnimRemaining = Math.max(0, stirAnimRemaining - dt);
      }

      // Animate 3D Virgi
      const panic = s.isPanicking;
      virgiRig.mouthHappy.visible = !panic;
      virgiRig.mouthPanic.visible = panic;
      virgiRig.sweatDrop.visible = panic;

      if (panic) {
        virgiRig.bodyGroup.position.y = Math.abs(Math.sin(t * 14)) * 0.08;
        virgiRig.headGroup.rotation.z = Math.sin(t * 18) * 0.14;
        virgiRig.leftArm.rotation.x = -0.8 + Math.sin(t * 20) * 0.5;
        virgiRig.rightArm.rotation.x = -0.9 + Math.cos(t * 20) * 0.55;
        virgiRig.sweatDrop.position.y = 0.14 - ((t * 0.6) % 0.12);
      } else if (stirAnimRemaining > 0) {
        virgiRig.bodyGroup.position.y = Math.abs(Math.sin(t * 16)) * 0.06;
        virgiRig.rightArm.rotation.x = -0.65 + Math.sin(t * 26) * 0.5;
        virgiRig.rightArm.rotation.z = -0.2 + Math.cos(t * 26) * 0.35;
        virgiRig.leftArm.rotation.x = -0.25;
        virgiRig.headGroup.rotation.z = Math.sin(t * 12) * 0.07;
      } else {
        virgiRig.bodyGroup.position.y = Math.sin(t * 3.4) * 0.035;
        virgiRig.headGroup.rotation.z = Math.sin(t * 1.8) * 0.055;
        virgiRig.headGroup.rotation.y = Math.sin(t * 1.1) * 0.12;
        virgiRig.rightArm.rotation.x = -0.25 + Math.sin(t * 3.4) * 0.12;
        virgiRig.rightArm.rotation.z = -0.15;
        virgiRig.leftArm.rotation.x = Math.sin(t * 2.8) * 0.08;
      }

      // Sync & Animate All 3D NPCs
      syncNpcs();
      s.customers.forEach((cust) => {
        const entry = npcMap.get(cust.id);
        if (!entry) return;
        const { rig, targetX, targetZ, phaseOffset } = entry;

        // Smooth arrival walk interpolation
        rig.root.position.x = THREE.MathUtils.damp(rig.root.position.x, targetX, 5.5, dt);
        rig.root.position.z = THREE.MathUtils.damp(rig.root.position.z, targetZ, 5.5, dt);

        // Turn slightly toward camera + Virgi so faces & 3D details read clearly
        const desiredRotY = cust.status === 'picking' ? Math.PI * 0.88 : Math.PI * 0.12;
        rig.root.rotation.y = THREE.MathUtils.damp(rig.root.rotation.y, desiredRotY, 4.5, dt);

        const impatient = cust.status !== 'picking' && cust.patience <= 28;
        rig.mouthHappy.visible = !impatient;
        rig.mouthPanic.visible = impatient;
        rig.sweatDrop.visible = impatient;

        if (impatient) {
          rig.bodyGroup.position.y = Math.abs(Math.sin(t * 11 + phaseOffset)) * 0.07;
          rig.headGroup.rotation.z = Math.sin(t * 14 + phaseOffset) * 0.1;
          rig.rightArm.rotation.x = -0.5 + Math.sin(t * 14) * 0.25;
        } else if (cust.status === 'picking') {
          rig.bodyGroup.position.y = Math.abs(Math.sin(t * 6 + phaseOffset)) * 0.045;
          rig.headGroup.rotation.x = 0.18 + Math.sin(t * 5 + phaseOffset) * 0.08;
          rig.rightArm.rotation.x = -0.55 + Math.sin(t * 7 + phaseOffset) * 0.2;
        } else {
          // Waiting or cooking: lively idle + lightstick waving for VirGengs/Member
          rig.bodyGroup.position.y = Math.sin(t * 3 + phaseOffset) * 0.03;
          rig.headGroup.rotation.x = 0;
          rig.headGroup.rotation.z = Math.sin(t * 2 + phaseOffset) * 0.05;
          if (cust.archetype === 'virgengs' || cust.archetype === 'member_teater') {
            rig.rightArm.rotation.x = -0.75 + Math.sin(t * 6.5 + phaseOffset) * 0.35;
            rig.rightArm.rotation.z = Math.cos(t * 6.5 + phaseOffset) * 0.25;
          } else {
            rig.rightArm.rotation.x = -0.35 + Math.sin(t * 2.5 + phaseOffset) * 0.08;
          }
        }
      });

      // Rain animation when Hujan Deras
      if (rainGroup.visible) {
        for (let i = 0; i < rainDrops.length; i++) {
          const d = rainDrops[i];
          d.position.y -= dt * 7.2;
          d.position.x -= dt * 1.1;
          if (d.position.y < 0) {
            d.position.y = 4.4;
            d.position.x = (Math.random() - 0.5) * 9;
          }
        }
      }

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
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeObject3D(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, [weather]);

  if (contextLost) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#2A2322] text-xs text-[#E5DDD5]">
        Memulihkan tampilan 3D Warung Virgi...
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full cursor-pointer touch-pan-y" />;
};
