import * as THREE from 'three';
import { DEDICATION_SHORT } from '../data/valuesAndCompendiums';
import {
  createFineSilkBumpTexture,
  createLiveSyncBannerTexture,
  createRadialGlowTexture,
  createZeroPointsDiscTexture,
} from './proceduralTextures';

export interface HeavenlyAngelRig {
  root: THREE.Group;
  proceduralAngel: THREE.Group;
  customModelContainer: THREE.Group;
  wingLeft: THREE.Group;
  wingRight: THREE.Group;
  haloGroup: THREE.Group;
  zeroPointsSphere: THREE.Group;
  baseMeridianRings: THREE.Group;
  liveSyncBanner: THREE.Group;
  liveSyncBannerRing: THREE.Group;
  auraSprites: THREE.Sprite[];
  updateBannerText: (
    primaryText: string,
    secondaryText: string,
    direction?: 'ltr' | 'rtl',
  ) => void;
  refreshBannerFonts: () => void;
  dispose: () => void;
}

/**
 * Builds an elongated, gently curved beveled feather geometry for sculpted angelic wings.
 */
function createFeatherGeometry(length: number, width: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(
    width * 0.55,
    length * 0.18,
    width * 0.45,
    length * 0.72,
    0,
    length,
  );
  shape.bezierCurveTo(
    -width * 0.45,
    length * 0.72,
    -width * 0.55,
    length * 0.18,
    0,
    0,
  );

  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.45,
    bevelSize: width * 0.08,
    bevelSegments: 2,
    curveSegments: 10,
  });

  // Subtle natural curvature along the feather blade (clamped to [0, 1] so bevel vertices never produce NaN)
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const y = pos.getY(i);
    const ratio = Math.max(0, Math.min(1, y / Math.max(length, 0.001)));
    const bendZ = -Math.pow(ratio, 1.8) * length * 0.14;
    pos.setZ(i, pos.getZ(i) + bendZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Constructs one sculpted multi-tiered celestial wing (primary, mid, and inner feather layers).
 */
function buildWingSide(
  side: 1 | -1,
  goldMaterial: THREE.Material,
  ivoryMaterial: THREE.Material,
  disposables: { geometries: THREE.BufferGeometry[] },
): THREE.Group {
  const wingGroup = new THREE.Group();

  // Sculpted upper wing spine arch
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.48, 0.46, -0.14),
    new THREE.Vector3(side * 1.18, 0.76, -0.34),
    new THREE.Vector3(side * 1.72, 0.62, -0.46),
  ]);
  const spineGeo = new THREE.TubeGeometry(spineCurve, 20, 0.042, 8, false);
  disposables.geometries.push(spineGeo);
  const spineMesh = new THREE.Mesh(spineGeo, goldMaterial);
  spineMesh.castShadow = true;
  wingGroup.add(spineMesh);

  // Layer 1: 7 sweeping outer primary feathers (brushed gold & pearl alternation)
  const primaryGeo = createFeatherGeometry(1.18, 0.24, 0.022);
  disposables.geometries.push(primaryGeo);

  for (let i = 0; i < 7; i += 1) {
    const t = i / 6;
    const anchor = spineCurve.getPoint(0.22 + t * 0.78);
    const feather = new THREE.Mesh(
      primaryGeo,
      i % 2 === 0 ? ivoryMaterial : goldMaterial,
    );
    feather.position.copy(anchor);
    const scaleY = 0.74 + Math.sin(t * Math.PI * 0.82 + 0.25) * 0.52;
    const scaleX = 0.85 + (1 - t) * 0.28;
    feather.scale.set(scaleX, scaleY, 1);

    // Fan feathers gracefully outward and downward like classical sculpted wings
    feather.rotation.z = side * (-Math.PI * 0.68 - t * 0.52);
    feather.rotation.y = side * (0.24 + t * 0.22);
    feather.rotation.x = 0.16 + t * 0.12;
    feather.castShadow = true;
    wingGroup.add(feather);
  }

  // Layer 2: 6 lush secondary mid-feathers
  const midGeo = createFeatherGeometry(0.84, 0.23, 0.02);
  disposables.geometries.push(midGeo);

  for (let i = 0; i < 6; i += 1) {
    const t = i / 5;
    const anchor = spineCurve.getPoint(0.12 + t * 0.74);
    const feather = new THREE.Mesh(midGeo, ivoryMaterial);
    feather.position.set(anchor.x, anchor.y - 0.05, anchor.z + 0.045);
    feather.scale.set(0.95, 0.78 + Math.sin(t * Math.PI) * 0.32, 1);
    feather.rotation.z = side * (-Math.PI * 0.74 - t * 0.44);
    feather.rotation.y = side * (0.18 + t * 0.16);
    feather.rotation.x = 0.08 + t * 0.08;
    wingGroup.add(feather);
  }

  // Layer 3: 4 warm gold upper crest accent plumes
  const crestGeo = createFeatherGeometry(0.56, 0.18, 0.018);
  disposables.geometries.push(crestGeo);

  for (let i = 0; i < 4; i += 1) {
    const t = i / 3;
    const anchor = spineCurve.getPoint(0.08 + t * 0.56);
    const feather = new THREE.Mesh(crestGeo, goldMaterial);
    feather.position.set(anchor.x, anchor.y + 0.02, anchor.z + 0.085);
    feather.rotation.z = side * (-Math.PI * 0.64 - t * 0.36);
    feather.rotation.y = side * (0.14 + t * 0.14);
    wingGroup.add(feather);
  }

  return wingGroup;
}

/**
 * Builds the complete composite procedural Heavenly Angel (12+ sculpted PBR parts),
 * plus halo, Earth Zero-Points sphere, orbital meridian base, and soft celestial aura.
 */
export function buildHeavenlyAngelRig(
  maxAnisotropy = 4,
  maxTextureSize = 4096,
): HeavenlyAngelRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const silkBump = createFineSilkBumpTexture(256);
  silkBump.anisotropy = maxAnisotropy;
  textures.push(silkBump);

  const warmAuraTex = createRadialGlowTexture(
    'rgba(255, 240, 198, 0.46)',
    'rgba(226, 184, 102, 0.18)',
    256,
  );
  const coolAuraTex = createRadialGlowTexture(
    'rgba(130, 196, 255, 0.3)',
    'rgba(84, 152, 224, 0.11)',
    256,
  );
  const zeroDiscTex = createZeroPointsDiscTexture(512);
  zeroDiscTex.anisotropy = maxAnisotropy;
  textures.push(warmAuraTex, coolAuraTex, zeroDiscTex);

  // Calibrated PBR material library with distinct roughness/metalness contrast (no blown-out white)
  const alabasterRobeMat = new THREE.MeshPhysicalMaterial({
    color: 0xeae2d2,
    roughness: 0.58,
    metalness: 0.04,
    bumpMap: silkBump,
    bumpScale: 0.02,
    clearcoat: 0.12,
    clearcoatRoughness: 0.52,
    emissive: new THREE.Color(0x1f170b),
    emissiveIntensity: 0.08,
  });

  const pearlWingMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2ebdc,
    roughness: 0.42,
    metalness: 0.08,
    bumpMap: silkBump,
    bumpScale: 0.014,
    clearcoat: 0.22,
    clearcoatRoughness: 0.4,
    emissive: new THREE.Color(0x281e10),
    emissiveIntensity: 0.12,
  });

  const brushedGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xdfb760,
    metalness: 0.88,
    roughness: 0.22,
    clearcoat: 0.42,
    clearcoatRoughness: 0.2,
    emissive: new THREE.Color(0x47310c),
    emissiveIntensity: 0.2,
  });

  const haloGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4d282,
    metalness: 0.92,
    roughness: 0.14,
    emissive: new THREE.Color(0xf6c96a),
    emissiveIntensity: 0.58,
  });

  const lightCoreMat = new THREE.MeshStandardMaterial({
    color: 0xffefc6,
    emissive: new THREE.Color(0xffc864),
    emissiveIntensity: 1.45,
    roughness: 0.18,
    metalness: 0.12,
  });

  const skyAccentRingMat = new THREE.MeshStandardMaterial({
    color: 0x99ccff,
    emissive: new THREE.Color(0x5faef9),
    emissiveIntensity: 0.65,
    metalness: 0.6,
    roughness: 0.24,
    transparent: true,
    opacity: 0.85,
  });

  materials.push(
    alabasterRobeMat,
    pearlWingMat,
    brushedGoldMat,
    haloGoldMat,
    lightCoreMat,
    skyAccentRingMat,
  );

  const root = new THREE.Group();
  const proceduralAngel = new THREE.Group();
  const customModelContainer = new THREE.Group();
  customModelContainer.visible = false;

  // 1. Flowing Celestial Gown / Robe with classical sculpted vertical drapery flutes
  const robePoints = [
    new THREE.Vector2(0.01, -1.32),
    new THREE.Vector2(0.58, -1.28),
    new THREE.Vector2(0.46, -0.92),
    new THREE.Vector2(0.32, -0.42),
    new THREE.Vector2(0.22, 0.04),
    new THREE.Vector2(0.28, 0.42),
    new THREE.Vector2(0.22, 0.64),
    new THREE.Vector2(0.11, 0.74),
    new THREE.Vector2(0.01, 0.76),
  ];
  const robeGeo = new THREE.LatheGeometry(robePoints, 48);
  const robePos = robeGeo.attributes.position;
  for (let i = 0; i < robePos.count; i += 1) {
    const x = robePos.getX(i);
    const y = robePos.getY(i);
    const z = robePos.getZ(i);
    if (y < 0.02) {
      const r = Math.hypot(x, z);
      if (r > 0.05) {
        const angle = Math.atan2(z, x);
        const foldStrength = Math.min(1, (-y) / 1.25) * 0.032;
        const flute = 1 + Math.sin(angle * 12) * foldStrength;
        robePos.setX(i, x * flute);
        robePos.setZ(i, z * flute);
      }
    }
  }
  robeGeo.computeVertexNormals();
  geometries.push(robeGeo);
  const robeMesh = new THREE.Mesh(robeGeo, alabasterRobeMat);
  robeMesh.castShadow = true;
  robeMesh.receiveShadow = true;
  proceduralAngel.add(robeMesh);

  // 2. Sculpted Golden Robe Hem Trim & Waist Sash
  const hemRingGeo = new THREE.TorusGeometry(0.56, 0.022, 12, 48);
  const waistSashGeo = new THREE.TorusGeometry(0.235, 0.026, 12, 36);
  const collarTrimGeo = new THREE.TorusGeometry(0.16, 0.018, 12, 32);
  geometries.push(hemRingGeo, waistSashGeo, collarTrimGeo);

  const hemRing = new THREE.Mesh(hemRingGeo, brushedGoldMat);
  hemRing.rotation.x = Math.PI / 2;
  hemRing.position.y = -1.26;
  proceduralAngel.add(hemRing);

  const waistSash = new THREE.Mesh(waistSashGeo, brushedGoldMat);
  waistSash.rotation.x = Math.PI / 2 + 0.1;
  waistSash.position.y = 0.02;
  proceduralAngel.add(waistSash);

  const collarTrim = new THREE.Mesh(collarTrimGeo, brushedGoldMat);
  collarTrim.rotation.x = Math.PI / 2 + 0.14;
  collarTrim.position.y = 0.67;
  proceduralAngel.add(collarTrim);

  // 3. Sculpted Draped Mantle / Capelet over Shoulders
  const mantlePoints = [
    new THREE.Vector2(0.13, 0.72),
    new THREE.Vector2(0.32, 0.56),
    new THREE.Vector2(0.37, 0.24),
    new THREE.Vector2(0.34, 0.14),
  ];
  const mantleGeo = new THREE.LatheGeometry(mantlePoints, 28, Math.PI * 0.18, Math.PI * 1.64);
  geometries.push(mantleGeo);
  const mantleMesh = new THREE.Mesh(mantleGeo, pearlWingMat);
  mantleMesh.rotation.y = Math.PI;
  mantleMesh.castShadow = true;
  proceduralAngel.add(mantleMesh);

  // 4. Sculpted Serene Head & Graceful Neck
  const neckGeo = new THREE.CylinderGeometry(0.085, 0.105, 0.18, 20);
  const headGeo = new THREE.SphereGeometry(0.195, 28, 24);
  headGeo.scale(0.92, 1.12, 0.96);
  geometries.push(neckGeo, headGeo);

  const neckMesh = new THREE.Mesh(neckGeo, alabasterRobeMat);
  neckMesh.position.y = 0.78;
  proceduralAngel.add(neckMesh);

  const headMesh = new THREE.Mesh(headGeo, pearlWingMat);
  headMesh.position.set(0, 1.02, 0.02);
  headMesh.castShadow = true;
  proceduralAngel.add(headMesh);

  // 5. Graceful Sculpted Arms Cradling the Earth Zero-Points Sphere
  const leftArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.26, 0.54, 0.0),
    new THREE.Vector3(-0.38, 0.24, 0.16),
    new THREE.Vector3(-0.24, 0.08, 0.42),
    new THREE.Vector3(-0.14, 0.16, 0.52),
  ]);
  const rightArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.26, 0.54, 0.0),
    new THREE.Vector3(0.38, 0.24, 0.16),
    new THREE.Vector3(0.24, 0.08, 0.42),
    new THREE.Vector3(0.14, 0.16, 0.52),
  ]);
  const leftArmGeo = new THREE.TubeGeometry(leftArmCurve, 18, 0.052, 10, false);
  const rightArmGeo = new THREE.TubeGeometry(rightArmCurve, 18, 0.052, 10, false);
  const handGeo = new THREE.SphereGeometry(0.054, 14, 14);
  geometries.push(leftArmGeo, rightArmGeo, handGeo);

  const leftArm = new THREE.Mesh(leftArmGeo, alabasterRobeMat);
  const rightArm = new THREE.Mesh(rightArmGeo, alabasterRobeMat);
  const leftHand = new THREE.Mesh(handGeo, pearlWingMat);
  leftHand.position.set(-0.13, 0.16, 0.53);
  const rightHand = new THREE.Mesh(handGeo, pearlWingMat);
  rightHand.position.set(0.13, 0.16, 0.53);
  proceduralAngel.add(leftArm, rightArm, leftHand, rightHand);

  // 6. Sculpted Multi-Tiered Wings (Left & Right)
  const wingLeft = buildWingSide(-1, brushedGoldMat, pearlWingMat, { geometries });
  wingLeft.position.set(-0.12, 0.52, -0.18);
  const wingRight = buildWingSide(1, brushedGoldMat, pearlWingMat, { geometries });
  wingRight.position.set(0.12, 0.52, -0.18);
  proceduralAngel.add(wingLeft, wingRight);

  // 7. Celestial Halo Assembly (stays visible for both procedural and uploaded GLB models)
  const haloGroup = new THREE.Group();
  haloGroup.position.set(0, 1.38, -0.02);

  const haloOuterGeo = new THREE.TorusGeometry(0.32, 0.017, 14, 64);
  const haloInnerGeo = new THREE.TorusGeometry(0.25, 0.008, 10, 48);
  geometries.push(haloOuterGeo, haloInnerGeo);

  const haloOuter = new THREE.Mesh(haloOuterGeo, haloGoldMat);
  haloOuter.rotation.x = Math.PI / 2 - 0.14;
  const haloInner = new THREE.Mesh(haloInnerGeo, skyAccentRingMat);
  haloInner.rotation.x = Math.PI / 2 - 0.14;
  haloInner.position.y = 0.02;
  haloGroup.add(haloOuter, haloInner);

  // 8. Luminous Earth Zero-Points Light Sphere cradled in front of the Angel's heart
  const zeroPointsSphere = new THREE.Group();
  zeroPointsSphere.position.set(0, 0.24, 0.56);

  const coreSphereGeo = new THREE.SphereGeometry(0.11, 24, 24);
  const meridianGeoA = new THREE.TorusGeometry(0.175, 0.007, 10, 48);
  const meridianGeoB = new THREE.TorusGeometry(0.21, 0.005, 10, 48);
  geometries.push(coreSphereGeo, meridianGeoA, meridianGeoB);

  const coreSphere = new THREE.Mesh(coreSphereGeo, lightCoreMat);
  const meridianA = new THREE.Mesh(meridianGeoA, brushedGoldMat);
  meridianA.rotation.x = Math.PI / 3;
  const meridianB = new THREE.Mesh(meridianGeoB, skyAccentRingMat);
  meridianB.rotation.y = Math.PI / 3;
  meridianB.rotation.x = -Math.PI / 5;
  const meridianC = new THREE.Mesh(meridianGeoA, brushedGoldMat);
  meridianC.rotation.y = Math.PI / 2;

  const sphereGlowSpriteMat = new THREE.SpriteMaterial({
    map: warmAuraTex,
    color: 0xffe4a8,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(sphereGlowSpriteMat);
  const sphereGlowSprite = new THREE.Sprite(sphereGlowSpriteMat);
  sphereGlowSprite.scale.set(0.92, 0.92, 1);

  zeroPointsSphere.add(coreSphere, meridianA, meridianB, meridianC, sphereGlowSprite);
  proceduralAngel.add(zeroPointsSphere);

  // 9. Sacred Cosmic Origin Rings below the Angel (Global Earth Zero Points 0, 0, 0)
  const baseMeridianRings = new THREE.Group();
  baseMeridianRings.position.set(0, -1.62, 0);

  const discGeo = new THREE.PlaneGeometry(3.4, 3.4);
  const discMat = new THREE.MeshBasicMaterial({
    map: zeroDiscTex,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  geometries.push(discGeo);
  materials.push(discMat);

  const originDisc = new THREE.Mesh(discGeo, discMat);
  originDisc.rotation.x = -Math.PI / 2;
  baseMeridianRings.add(originDisc);

  const orbitRingOuterGeo = new THREE.TorusGeometry(1.48, 0.01, 10, 84);
  const orbitRingInnerGeo = new THREE.TorusGeometry(1.06, 0.008, 10, 72);
  geometries.push(orbitRingOuterGeo, orbitRingInnerGeo);

  const orbitRingOuter = new THREE.Mesh(orbitRingOuterGeo, brushedGoldMat);
  orbitRingOuter.rotation.x = Math.PI / 2;
  orbitRingOuter.position.y = 0.03;

  const orbitRingInner = new THREE.Mesh(orbitRingInnerGeo, skyAccentRingMat);
  orbitRingInner.rotation.x = Math.PI / 2;
  orbitRingInner.position.y = 0.06;

  baseMeridianRings.add(orbitRingOuter, orbitRingInner);

  // 10. Layered Luminous Celestial Aura Sprites behind the Angel
  const warmBackAuraMat = new THREE.SpriteMaterial({
    map: warmAuraTex,
    color: 0xf7d894,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coolBackAuraMat = new THREE.SpriteMaterial({
    map: coolAuraTex,
    color: 0x8cc9ff,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(warmBackAuraMat, coolBackAuraMat);

  const warmBackAura = new THREE.Sprite(warmBackAuraMat);
  warmBackAura.position.set(0, 0.42, -0.55);
  warmBackAura.scale.set(4.4, 4.4, 1);

  const coolBackAura = new THREE.Sprite(coolBackAuraMat);
  coolBackAura.position.set(0, 0.52, -0.82);
  coolBackAura.scale.set(5.8, 5.8, 1);

  const auraSprites = [warmBackAura, coolBackAura, sphereGlowSprite];

  // 11. 3D Live-Sync Circular Banner orbiting around the Heavenly Angel (DE + EN verbatim)
  const bannerRadius = 2.18;
  const bannerHeight = 0.62;
  const bannerCircumference = 2 * Math.PI * bannerRadius;
  const bannerSurfaceAspect = bannerCircumference / bannerHeight;

  const bannerTexResult = createLiveSyncBannerTexture(
    DEDICATION_SHORT.de,
    DEDICATION_SHORT.en,
    bannerSurfaceAspect,
    maxTextureSize,
  );
  bannerTexResult.texture.anisotropy = maxAnisotropy;
  textures.push(bannerTexResult.texture);

  const liveSyncBanner = new THREE.Group();
  liveSyncBanner.position.set(0, -0.44, 0);
  liveSyncBanner.rotation.x = 0.055;
  liveSyncBanner.rotation.z = 0;

  const liveSyncBannerRing = new THREE.Group();
  liveSyncBannerRing.rotation.y = -0.58;

  // Outer readable luminous ribbon (front arc sweeps smoothly right-to-left for natural reading)
  const bannerOuterGeo = new THREE.CylinderGeometry(
    bannerRadius,
    bannerRadius,
    bannerHeight,
    128,
    1,
    true,
  );
  const bannerOuterMat = new THREE.MeshBasicMaterial({
    map: bannerTexResult.texture,
    transparent: true,
    opacity: 0.97,
    side: THREE.FrontSide,
    depthWrite: false,
  });

  // Clean untextured translucent midnight inner backing behind the Angel (zero mirrored text clutter)
  const bannerInnerGeo = new THREE.CylinderGeometry(
    bannerRadius - 0.01,
    bannerRadius - 0.01,
    bannerHeight,
    128,
    1,
    true,
  );
  const bannerInnerMat = new THREE.MeshBasicMaterial({
    color: 0x091128,
    transparent: true,
    opacity: 0.34,
    side: THREE.BackSide,
    depthWrite: false,
  });

  // Brushed-gold top & bottom structural rim rings + subtle sky-blue celestial accent hairlines
  const bannerRimGeo = new THREE.TorusGeometry(bannerRadius, 0.0095, 12, 128);
  const bannerAccentRimGeo = new THREE.TorusGeometry(bannerRadius + 0.014, 0.004, 8, 128);
  const bannerNodeGeo = new THREE.OctahedronGeometry(0.024, 0);

  geometries.push(
    bannerOuterGeo,
    bannerInnerGeo,
    bannerRimGeo,
    bannerAccentRimGeo,
    bannerNodeGeo,
  );
  materials.push(bannerOuterMat, bannerInnerMat);

  const bannerOuterMesh = new THREE.Mesh(bannerOuterGeo, bannerOuterMat);
  bannerOuterMesh.renderOrder = 4;

  const bannerInnerMesh = new THREE.Mesh(bannerInnerGeo, bannerInnerMat);
  bannerInnerMesh.renderOrder = 1;

  const topRim = new THREE.Mesh(bannerRimGeo, haloGoldMat);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = bannerHeight / 2;

  const bottomRim = new THREE.Mesh(bannerRimGeo, haloGoldMat);
  bottomRim.rotation.x = Math.PI / 2;
  bottomRim.position.y = -bannerHeight / 2;

  const topAccentRim = new THREE.Mesh(bannerAccentRimGeo, skyAccentRingMat);
  topAccentRim.rotation.x = Math.PI / 2;
  topAccentRim.position.y = bannerHeight / 2 + 0.018;

  const bottomAccentRim = new THREE.Mesh(bannerAccentRimGeo, skyAccentRingMat);
  bottomAccentRim.rotation.x = Math.PI / 2;
  bottomAccentRim.position.y = -bannerHeight / 2 - 0.018;

  liveSyncBannerRing.add(
    bannerInnerMesh,
    bannerOuterMesh,
    topRim,
    bottomRim,
    topAccentRim,
    bottomAccentRim,
  );

  // 4 cardinal golden star nodes gliding on the banner rims in exact live sync
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2;
    const x = Math.sin(angle) * (bannerRadius + 0.015);
    const z = Math.cos(angle) * (bannerRadius + 0.015);
    const topNode = new THREE.Mesh(bannerNodeGeo, lightCoreMat);
    topNode.position.set(x, bannerHeight / 2, z);
    const bottomNode = new THREE.Mesh(bannerNodeGeo, lightCoreMat);
    bottomNode.position.set(x, -bannerHeight / 2, z);
    liveSyncBannerRing.add(topNode, bottomNode);
  }

  liveSyncBanner.add(liveSyncBannerRing);

  root.add(proceduralAngel, customModelContainer, haloGroup, warmBackAura, coolBackAura);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    proceduralAngel,
    customModelContainer,
    wingLeft,
    wingRight,
    haloGroup,
    zeroPointsSphere,
    baseMeridianRings,
    liveSyncBanner,
    liveSyncBannerRing,
    auraSprites,
    updateBannerText: bannerTexResult.updateText,
    refreshBannerFonts: bannerTexResult.redraw,
    dispose,
  };
}
