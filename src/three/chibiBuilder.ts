import * as THREE from 'three';
import { CostumeId, CustomerArchetype } from '../types/game';
import { createContactShadow, createStripedTexture } from './sceneUtils';

export interface ChibiRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  mouthHappy: THREE.Mesh;
  mouthPanic: THREE.Mesh;
  sweatDrop: THREE.Mesh;
  propGroup?: THREE.Group;
}

/** Shared helper to create stylized 3D chibi face, head, ears, glossy eyes, blush, and switchable mouths */
function buildChibiHead(options: {
  skinColor: number;
  hairColor: number;
  eyeColor: number;
  hairStyle: 'virgi_bob' | 'short_spiky' | 'neat_side' | 'bun' | 'idol_long' | 'hoodie_cut';
  accessory?: 'star_clip' | 'ramune_bow' | 'school_clip' | 'glasses' | 'headband' | 'idol_star';
}): {
  headGroup: THREE.Group;
  mouthHappy: THREE.Mesh;
  mouthPanic: THREE.Mesh;
  sweatDrop: THREE.Mesh;
} {
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.08, 0);

  const skinMat = new THREE.MeshStandardMaterial({
    color: options.skinColor,
    roughness: 0.48,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: options.hairColor,
    roughness: 0.36,
    metalness: 0.08,
  });
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: options.eyeColor,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshStandardMaterial({
    color: 0xff8b94,
    roughness: 0.7,
    transparent: true,
    opacity: 0.65,
  });

  // 1. Primary Head Sphere (slightly chibi-squashed)
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 20), skinMat);
  headMesh.scale.set(1.04, 0.96, 0.98);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Ears
  const earGeo = new THREE.SphereGeometry(0.068, 12, 10);
  const leftEar = new THREE.Mesh(earGeo, skinMat);
  leftEar.position.set(-0.35, -0.02, -0.02);
  const rightEar = new THREE.Mesh(earGeo, skinMat);
  rightEar.position.set(0.35, -0.02, -0.02);
  headGroup.add(leftEar, rightEar);

  // Cute glossy chibi eyes + dual catchlights
  const eyeGeo = new THREE.SphereGeometry(0.062, 14, 12);
  const catchGeo = new THREE.SphereGeometry(0.021, 8, 8);
  const smallCatchGeo = new THREE.SphereGeometry(0.011, 8, 8);

  [-0.135, 0.135].forEach((x) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.scale.set(0.88, 1.16, 0.55);
    eye.position.set(x, -0.01, 0.315);
    headGroup.add(eye);

    const c1 = new THREE.Mesh(catchGeo, whiteMat);
    c1.position.set(x + 0.018, 0.022, 0.352);
    headGroup.add(c1);

    const c2 = new THREE.Mesh(smallCatchGeo, whiteMat);
    c2.position.set(x - 0.016, -0.026, 0.348);
    headGroup.add(c2);

    // Blush cheek
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), blushMat);
    blush.scale.set(1.25, 0.55, 0.3);
    blush.position.set(x * 1.55, -0.09, 0.295);
    headGroup.add(blush);
  });

  // Tiny button nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), skinMat);
  nose.position.set(0, -0.055, 0.355);
  headGroup.add(nose);

  // Happy smile mouth (curved torus arc)
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0xb93838, roughness: 0.4 });
  const mouthHappy = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.014, 8, 16, Math.PI),
    mouthMat
  );
  mouthHappy.rotation.z = Math.PI;
  mouthHappy.position.set(0, -0.115, 0.335);
  headGroup.add(mouthHappy);

  // Panic / startled open mouth (hidden by default)
  const mouthPanic = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), mouthMat);
  mouthPanic.scale.set(1.15, 1.25, 0.45);
  mouthPanic.position.set(0, -0.145, 0.335);
  mouthPanic.visible = false;
  headGroup.add(mouthPanic);

  // Comic 3D anime sweat drop (hidden by default, shown when panicking/impatient)
  const sweatMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.1,
    metalness: 0.05,
    clearcoat: 1.0,
  });
  const sweatDrop = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.13, 12), sweatMat);
  sweatDrop.position.set(0.28, 0.12, 0.32);
  sweatDrop.rotation.z = -0.2;
  sweatDrop.visible = false;
  headGroup.add(sweatDrop);

  // 2. Sculpted Multi-Part 3D Hair
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.388, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(0, 0.03, -0.015);
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  // Front Bangs (3 sculpted locks)
  [-0.17, 0, 0.17].forEach((bx, i) => {
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 10), hairMat);
    bang.rotation.x = Math.PI - 0.25;
    bang.rotation.z = (i - 1) * -0.18;
    bang.scale.set(1.1, 1, 0.52);
    bang.position.set(bx, 0.16, 0.295);
    headGroup.add(bang);
  });

  if (options.hairStyle === 'virgi_bob' || options.hairStyle === 'idol_long') {
    const len = options.hairStyle === 'idol_long' ? 0.56 : 0.42;
    // Back curtain volume
    const backHair = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.39, len, 18, 1, false, Math.PI * 0.55, Math.PI * 1.9),
      hairMat
    );
    backHair.position.set(0, -len * 0.32, -0.06);
    backHair.castShadow = true;
    headGroup.add(backHair);

    // Side framing hair locks
    [-0.32, 0.32].forEach((sx) => {
      const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, len * 0.65, 6, 10), hairMat);
      sideLock.position.set(sx, -0.12, 0.08);
      sideLock.rotation.z = sx < 0 ? 0.12 : -0.12;
      headGroup.add(sideLock);
    });
  } else if (options.hairStyle === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), hairMat);
    bun.position.set(0, 0.26, -0.28);
    headGroup.add(bun);
  } else if (options.hairStyle === 'short_spiky') {
    [-0.14, 0.04, 0.18].forEach((sx, idx) => {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 8), hairMat);
      spike.position.set(sx, 0.36, 0.04 - idx * 0.06);
      spike.rotation.z = (idx - 1) * -0.35;
      headGroup.add(spike);
    });
  } else {
    // neat_side or hoodie_cut
    const backCap = new THREE.Mesh(new THREE.SphereGeometry(0.37, 18, 14), hairMat);
    backCap.position.set(0, 0.02, -0.07);
    headGroup.add(backCap);
  }

  // 3. Signature Head Accessories
  if (options.accessory === 'star_clip' || options.accessory === 'idol_star') {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.2,
      metalness: 0.65,
      emissive: 0x854d0e,
      emissiveIntensity: 0.25,
    });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat);
    star.scale.set(1.1, 1.1, 0.45);
    star.position.set(-0.24, 0.22, 0.26);
    star.rotation.z = 0.35;
    headGroup.add(star);
  } else if (options.accessory === 'ramune_bow') {
    const bowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.28,
      metalness: 0.15,
    });
    const leftWing = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.15, 8), bowMat);
    leftWing.rotation.z = -Math.PI / 2;
    leftWing.position.set(-0.28, 0.27, 0.19);
    const rightWing = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.15, 8), bowMat);
    rightWing.rotation.z = Math.PI / 2;
    rightWing.position.set(-0.14, 0.27, 0.19);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), bowMat);
    knot.position.set(-0.21, 0.27, 0.21);
    headGroup.add(leftWing, rightWing, knot);
  } else if (options.accessory === 'school_clip') {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.25, metalness: 0.2 });
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.04), redMat);
    clip.position.set(0.24, 0.19, 0.27);
    clip.rotation.z = -0.3;
    headGroup.add(clip);
  } else if (options.accessory === 'glasses') {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.75 });
    [-0.135, 0.135].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 8, 18), frameMat);
      rim.position.set(gx, -0.01, 0.355);
      headGroup.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.015, 0.015), frameMat);
    bridge.position.set(0, 0.0, 0.355);
    headGroup.add(bridge);
  } else if (options.accessory === 'headband') {
    const bandMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.365, 0.028, 8, 24, Math.PI * 1.1),
      bandMat
    );
    band.rotation.x = Math.PI / 2 - 0.35;
    band.rotation.z = -0.15;
    band.position.set(0, 0.16, 0.02);
    headGroup.add(band);
  }

  return { headGroup, mouthHappy, mouthPanic, sweatDrop };
}

/** Build Virgi in Real-Time 3D for any of her 4 Costumes (Apron, School Uniform, Ramune Setlist, Kira-kira Girls) */
export function buildVirgi3D(costume: CostumeId, maxAniso = 4): ChibiRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  root.add(createContactShadow(0.42));

  const accessory =
    costume === 'setlist_ramune'
      ? 'ramune_bow'
      : costume === 'seragam_sekolah'
      ? 'school_clip'
      : 'star_clip';

  const { headGroup, mouthHappy, mouthPanic, sweatDrop } = buildChibiHead({
    skinColor: 0xfde0c6,
    hairColor: 0x6f3e24,
    eyeColor: 0x3b1f12,
    hairStyle: 'virgi_bob',
    accessory,
  });
  bodyGroup.add(headGroup);

  // Materials per costume
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde0c6, roughness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.58 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.35, metalness: 0.15 });

  let torsoMat: THREE.MeshStandardMaterial;
  let skirtMat: THREE.MeshStandardMaterial;
  let accentMat: THREE.MeshStandardMaterial;

  if (costume === 'apron_kasual') {
    const stripeTex = createStripedTexture('#FAF4EC', '#C8322B', 10, maxAniso);
    torsoMat = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.72 });
    skirtMat = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.72 });
    accentMat = new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.45 });
  } else if (costume === 'seragam_sekolah') {
    torsoMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.68 });
    skirtMat = new THREE.MeshStandardMaterial({ color: 0x172b47, roughness: 0.65 });
    accentMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
  } else if (costume === 'setlist_ramune') {
    torsoMat = new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.42, metalness: 0.08 });
    skirtMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.45, metalness: 0.1 });
    accentMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });
  } else {
    // kira_kira_girls
    torsoMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.38, metalness: 0.15 });
    skirtMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.4, metalness: 0.12 });
    accentMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.55 });
  }

  // Legs & Shoes (grounded at y = 0)
  [-0.1, 0.1].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.16, 6, 10), skinMat);
    leg.position.set(lx, 0.16, 0);
    bodyGroup.add(leg);

    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), shoeMat);
    shoe.scale.set(0.95, 0.65, 1.35);
    shoe.position.set(lx, 0.048, 0.02);
    shoe.castShadow = true;
    bodyGroup.add(shoe);
  });

  // Skirt / Lower Dress
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.36, 18), skirtMat);
  skirt.position.set(0, 0.39, 0);
  skirt.castShadow = true;
  bodyGroup.add(skirt);

  // Ruffle white trim for idol / apron costumes
  if (costume !== 'seragam_sekolah') {
    const ruffle = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.032, 8, 22), whiteMat);
    ruffle.rotation.x = Math.PI / 2;
    ruffle.position.set(0, 0.23, 0);
    bodyGroup.add(ruffle);
  }

  // Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.32, 16), torsoMat);
  torso.position.set(0, 0.62, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // White collar & Chest Ribbon Bow
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.035, 8, 18), whiteMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.76, 0);
  bodyGroup.add(collar);

  const chestBow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.075, 0.06), accentMat);
  chestBow.position.set(0, 0.69, 0.175);
  bodyGroup.add(chestBow);

  // Arms (pivoted at shoulders for lively stirring & waving animation)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.22, 0.72, 0);
  const leftSleeve = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), whiteMat);
  const leftForearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.18, 6, 10), skinMat);
  leftForearm.position.set(-0.04, -0.14, 0.03);
  leftForearm.rotation.z = 0.22;
  leftArm.add(leftSleeve, leftForearm);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.22, 0.72, 0);
  const rightSleeve = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), whiteMat);
  const rightForearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.18, 6, 10), skinMat);
  rightForearm.position.set(0.04, -0.14, 0.05);
  rightForearm.rotation.z = -0.22;
  rightArm.add(rightSleeve, rightForearm);

  // Virgi's 3D Wooden Ladle (Centong Seblak) held in right hand
  const propGroup = new THREE.Group();
  propGroup.position.set(0.08, -0.22, 0.14);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9a5b2c, roughness: 0.55 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.42, 8), woodMat);
  handle.rotation.x = Math.PI / 4;
  handle.position.set(0, 0.1, 0.06);
  const scoop = new THREE.Mesh(
    new THREE.SphereGeometry(0.078, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    woodMat
  );
  scoop.rotation.x = Math.PI;
  scoop.position.set(0, 0.26, 0.21);
  propGroup.add(handle, scoop);
  rightArm.add(propGroup);

  bodyGroup.add(rightArm);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    mouthHappy,
    mouthPanic,
    sweatDrop,
    propGroup,
  };
}

/** Build any of the 6 NPC Customer Archetypes in Real-Time 3D! */
export function buildCustomer3D(archetype: CustomerArchetype): ChibiRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  root.add(createContactShadow(0.38));

  const presets: Record<
    CustomerArchetype,
    {
      skin: number;
      hair: number;
      eye: number;
      shirt: number;
      pants: number;
      hairStyle: 'virgi_bob' | 'short_spiky' | 'neat_side' | 'bun' | 'idol_long' | 'hoodie_cut';
      accessory?: 'star_clip' | 'ramune_bow' | 'school_clip' | 'glasses' | 'headband' | 'idol_star';
      prop?: 'lightstick' | 'phone' | 'bowl';
    }
  > = {
    pelajar: {
      skin: 0xf9d8bc,
      hair: 0x262120,
      eye: 0x1f1918,
      shirt: 0x2563eb,
      pants: 0x334155,
      hairStyle: 'neat_side',
      prop: 'bowl',
    },
    kantoran: {
      skin: 0xf4cfa9,
      hair: 0x1e293b,
      eye: 0x1e293b,
      shirt: 0x475569,
      pants: 0x1e293b,
      hairStyle: 'neat_side',
      accessory: 'glasses',
      prop: 'bowl',
    },
    ibu_komplek: {
      skin: 0xf5cfaf,
      hair: 0x3b2314,
      eye: 0x2b1810,
      shirt: 0xdb2777,
      pants: 0x831843,
      hairStyle: 'bun',
      prop: 'bowl',
    },
    virgengs: {
      skin: 0xfadac0,
      hair: 0x1c1917,
      eye: 0x1c1917,
      shirt: 0xdc2626,
      pants: 0x27272a,
      hairStyle: 'short_spiky',
      accessory: 'headband',
      prop: 'lightstick',
    },
    vlogger: {
      skin: 0xf6d3b5,
      hair: 0x5c2d16,
      eye: 0x291810,
      shirt: 0xea580c,
      pants: 0x292524,
      hairStyle: 'hoodie_cut',
      prop: 'phone',
    },
    member_teater: {
      skin: 0xfee2ca,
      hair: 0x4a2515,
      eye: 0x381d10,
      shirt: 0x0d9488,
      pants: 0x115e59,
      hairStyle: 'idol_long',
      accessory: 'idol_star',
      prop: 'lightstick',
    },
  };

  const p = presets[archetype];
  const { headGroup, mouthHappy, mouthPanic, sweatDrop } = buildChibiHead({
    skinColor: p.skin,
    hairColor: p.hair,
    eyeColor: p.eye,
    hairStyle: p.hairStyle,
    accessory: p.accessory,
  });
  bodyGroup.add(headGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: p.skin, roughness: 0.5 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: p.shirt, roughness: 0.62 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: p.pants, roughness: 0.72 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.45 });

  // Legs & Shoes
  [-0.095, 0.095].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 6, 10), pantsMat);
    leg.position.set(lx, 0.17, 0);
    bodyGroup.add(leg);

    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), shoeMat);
    shoe.scale.set(0.95, 0.65, 1.3);
    shoe.position.set(lx, 0.048, 0.02);
    bodyGroup.add(shoe);
  });

  // Lower garment / Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.23, 0.46, 16), shirtMat);
  torso.position.set(0, 0.54, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.22, 0.7, 0);
  const leftLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.2, 6, 10), shirtMat);
  leftLimb.position.set(-0.03, -0.13, 0.04);
  leftLimb.rotation.z = 0.24;
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), skinMat);
  leftHand.position.set(-0.06, -0.24, 0.07);
  leftArm.add(leftLimb, leftHand);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.22, 0.7, 0);
  const rightLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.2, 6, 10), shirtMat);
  rightLimb.position.set(0.03, -0.13, 0.06);
  rightLimb.rotation.z = -0.24;
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), skinMat);
  rightHand.position.set(0.06, -0.24, 0.09);
  rightArm.add(rightLimb, rightHand);

  // Character-Specific 3D Handheld Props
  const propGroup = new THREE.Group();
  if (p.prop === 'lightstick') {
    const glowColor = archetype === 'virgengs' ? 0xf43f5e : 0x38bdf8;
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
    );
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.24, 12),
      new THREE.MeshStandardMaterial({
        color: glowColor,
        emissive: glowColor,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      })
    );
    tube.position.y = 0.18;
    propGroup.add(handle, tube);
    propGroup.position.set(0.08, -0.18, 0.14);
    propGroup.rotation.x = 0.3;
    rightArm.add(propGroup);
  } else if (p.prop === 'phone') {
    const phone = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.18, 0.022),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.25, metalness: 0.7 })
    );
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.092, 0.15, 0.025),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.55,
      })
    );
    propGroup.add(phone, screen);
    propGroup.position.set(0.06, -0.12, 0.2);
    rightArm.add(propGroup);
  } else {
    // 3D Prasmanan Ceramic Seblak Bowl held in front
    const bowlMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 });
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.095, 0.1, 16),
      bowlMat
    );
    const toppingMound = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.5 })
    );
    toppingMound.position.y = 0.03;
    propGroup.add(bowl, toppingMound);
    propGroup.position.set(-0.08, -0.22, 0.2);
    rightArm.add(propGroup);
  }

  bodyGroup.add(rightArm);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    mouthHappy,
    mouthPanic,
    sweatDrop,
    propGroup,
  };
}
