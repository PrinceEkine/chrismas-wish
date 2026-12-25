import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ChristmasTree3DProps {
  className?: string;
  /** Optional subtle height styling */
  heightClass?: string;
  /** Slightly brighter romantic warm glow for special reveal */
  warmAccent?: boolean;
}

// Reusable module-scope math helpers to avoid GC in the animation loop
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function createSoftRadialTexture(
  innerColor: string,
  outerColor: string,
  size = 128
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, innerColor);
    grad.addColorStop(1, outerColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarShape(outerRadius: number, innerRadius: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ChristmasTree3D: React.FC<ChristmasTree3DProps> = ({
  className = '',
  heightClass = 'h-[420px] sm:h-[500px] lg:h-[560px]',
  warmAccent = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const warmAccentRef = useRef(warmAccent);
  warmAccentRef.current = warmAccent;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let width = container.clientWidth || 440;
    let height = container.clientHeight || 500;

    // Scene & subtle forest atmosphere
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x041a13, 0.045);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 2.55, 8.2);
    camera.lookAt(0, 2.05, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    // Mandatory studio environment map for metallic baubles, ribbon, and gold star
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Lighting rig: warm key, cool forest hemi fill, soft rim, star point glow
    const hemiLight = new THREE.HemisphereLight(0x8ec4b0, 0x16241d, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffdf9e, 2.1);
    keyLight.position.set(4.5, 7.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -1;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc2d8cc, 0.85);
    rimLight.position.set(-4.5, 4.2, -5.0);
    scene.add(rimLight);

    const starLight = new THREE.PointLight(0xffd27a, 3.2, 10, 1.8);
    starLight.position.set(0, 4.7, 0.2);
    scene.add(starLight);

    const bodyGlowLight = new THREE.PointLight(
      warmAccentRef.current ? 0xffb38a : 0xffcb78,
      2.2,
      8,
      1.7
    );
    bodyGlowLight.position.set(0, 2.2, 1.3);
    scene.add(bodyGlowLight);

    // Master tree assembly group (pivots bottom-center at y = 0)
    const treeGroup = new THREE.Group();
    scene.add(treeGroup);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // 1. Contact shadow grounding plane
    const shadowTex = track(
      createSoftRadialTexture('rgba(2, 10, 7, 0.72)', 'rgba(2, 10, 7, 0.0)', 128)
    );
    const contactShadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(5.2, 5.2)),
      track(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.75,
        })
      )
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.01;
    treeGroup.add(contactShadow);

    // 2. Decorative brushed brass & emerald plinth stand
    const plinthBase = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.95, 1.12, 0.16, 36)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x0c3426,
          roughness: 0.62,
          metalness: 0.15,
        })
      )
    );
    plinthBase.position.y = 0.08;
    plinthBase.receiveShadow = true;
    plinthBase.castShadow = true;
    treeGroup.add(plinthBase);

    const brassRim = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.96, 0.032, 12, 48)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0xd9b56f,
          roughness: 0.24,
          metalness: 0.92,
        })
      )
    );
    brassRim.rotation.x = Math.PI / 2;
    brassRim.position.y = 0.16;
    treeGroup.add(brassRim);

    // 3. Textured wooden trunk
    const trunk = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.16, 0.26, 1.05, 16)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x3b281c,
          roughness: 0.88,
          metalness: 0.02,
        })
      )
    );
    trunk.position.y = 0.62;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // 4. Layered 6-tier evergreen pine canopy + subtle color depth
    const pineTiers = [
      { y: 1.25, radius: 1.62, height: 1.38, color: 0x0a3827 },
      { y: 1.88, radius: 1.36, height: 1.26, color: 0x0c422e },
      { y: 2.46, radius: 1.1, height: 1.12, color: 0x0e4a33 },
      { y: 2.98, radius: 0.86, height: 0.98, color: 0x105137 },
      { y: 3.45, radius: 0.62, height: 0.86, color: 0x13593d },
      { y: 3.88, radius: 0.39, height: 0.72, color: 0x156243 },
    ];

    pineTiers.forEach((tier, idx) => {
      const geo = track(new THREE.ConeGeometry(tier.radius, tier.height, 14, 2));
      // Gently scallop lower rim vertices for natural pine bough silhouette
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        if (vy < 0) {
          const angle = Math.atan2(vz, vx);
          const wave = 1 + 0.08 * Math.sin(angle * 7 + idx * 1.4);
          pos.setX(i, vx * wave);
          pos.setZ(i, vz * wave);
          pos.setY(i, vy + Math.sin(angle * 7 + idx * 1.4) * 0.035);
        }
      }
      geo.computeVertexNormals();

      const mat = track(
        new THREE.MeshStandardMaterial({
          color: tier.color,
          roughness: 0.78,
          metalness: 0.04,
          flatShading: true,
        })
      );
      const cone = new THREE.Mesh(geo, mat);
      cone.position.y = tier.y;
      cone.rotation.y = idx * 0.38;
      cone.castShadow = true;
      cone.receiveShadow = true;
      treeGroup.add(cone);
    });

    // 5. Helical champagne-gold garland ribbon (TubeGeometry)
    const spiralPoints: THREE.Vector3[] = [];
    const spiralSteps = 110;
    for (let i = 0; i <= spiralSteps; i++) {
      const t = i / spiralSteps;
      const y = 0.8 + t * 3.12;
      const radius = (1.6 - t * 1.28) * 1.03;
      const angle = t * Math.PI * 2 * 4.25;
      spiralPoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    }
    const spiralCurve = new THREE.CatmullRomCurve3(spiralPoints);
    const garlandGeo = track(new THREE.TubeGeometry(spiralCurve, 130, 0.028, 8, false));
    const garlandMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6c37b,
        emissive: 0x5c4212,
        emissiveIntensity: 0.38,
        roughness: 0.25,
        metalness: 0.88,
      })
    );
    const garland = new THREE.Mesh(garlandGeo, garlandMat);
    treeGroup.add(garland);

    // 6. Instanced glossy glass ornaments (emerald, crimson, gold, ivory)
    const ornamentCount = 38;
    const ornamentGeo = track(new THREE.SphereGeometry(0.105, 18, 16));
    const ornamentMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.14,
        metalness: 0.72,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      })
    );
    const ornaments = new THREE.InstancedMesh(ornamentGeo, ornamentMat, ornamentCount);
    const palette = [0xd9b56f, 0xa8212c, 0xf2e8d5, 0x186a4c, 0xe8c77a];

    for (let i = 0; i < ornamentCount; i++) {
      const t = i / ornamentCount;
      const y = 0.92 + Math.pow(t, 0.94) * 2.86;
      const baseRadius = (1.58 - ((y - 0.8) / 3.2) * 1.24) * 0.96;
      const angle = i * 2.3999632; // Golden angle distribution
      const scale = 0.78 + (i % 4) * 0.12;

      _dummy.position.set(Math.cos(angle) * baseRadius, y, Math.sin(angle) * baseRadius);
      _dummy.rotation.set(0, angle, 0);
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      ornaments.setMatrixAt(i, _dummy.matrix);

      _color.setHex(palette[i % palette.length]);
      ornaments.setColorAt(i, _color);
    }
    ornaments.instanceMatrix.needsUpdate = true;
    if (ornaments.instanceColor) ornaments.instanceColor.needsUpdate = true;
    ornaments.computeBoundingSphere();
    treeGroup.add(ornaments);

    // 7. Instanced twinkling fairy lights
    const fairyCount = 84;
    const fairyGeo = track(new THREE.SphereGeometry(0.036, 10, 8));
    const fairyMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffe6a6,
      })
    );
    const fairyLights = new THREE.InstancedMesh(fairyGeo, fairyMat, fairyCount);
    const fairyBasePositions: { x: number; y: number; z: number; phase: number; warm: boolean }[] =
      [];

    for (let i = 0; i < fairyCount; i++) {
      const t = i / fairyCount;
      const y = 0.78 + t * 3.22;
      const radius = (1.64 - ((y - 0.78) / 3.22) * 1.32) * 1.01;
      const angle = t * Math.PI * 2 * 6.8 + 0.5;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const warm = i % 5 !== 0;

      fairyBasePositions.push({ x, y, z, phase: i * 0.73, warm });
      _dummy.position.set(x, y, z);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      fairyLights.setMatrixAt(i, _dummy.matrix);
      _color.setHex(warm ? 0xffdf94 : 0xff9b9b);
      fairyLights.setColorAt(i, _color);
    }
    fairyLights.instanceMatrix.needsUpdate = true;
    if (fairyLights.instanceColor) fairyLights.instanceColor.needsUpdate = true;
    fairyLights.frustumCulled = false;
    treeGroup.add(fairyLights);

    // 8. Sculpted beveled 5-pointed gold Star topper
    const starShape = createStarShape(0.36, 0.15, 5);
    const starGeo = track(
      new THREE.ExtrudeGeometry(starShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.028,
        bevelSegments: 2,
      })
    );
    starGeo.center();
    const starMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf6db97,
        emissive: 0xd9a845,
        emissiveIntensity: 0.85,
        roughness: 0.16,
        metalness: 0.94,
      })
    );
    const starMesh = new THREE.Mesh(starGeo, starMat);
    starMesh.position.y = 4.38;
    treeGroup.add(starMesh);

    // Soft additive halo sprite around star
    const haloTex = track(
      createSoftRadialTexture('rgba(255, 224, 148, 0.85)', 'rgba(255, 224, 148, 0.0)', 128)
    );
    const starHalo = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: haloTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0.78,
        })
      )
    );
    starHalo.scale.set(1.45, 1.45, 1);
    starHalo.position.set(0, 4.38, 0);
    treeGroup.add(starHalo);

    // 9. Four wrapped 3D gift boxes resting flush on the floor around plinth
    const giftSpecs = [
      { x: -1.15, z: 0.88, w: 0.56, h: 0.42, d: 0.5, rot: 0.34, box: 0x921e28, rib: 0xe6c37b },
      { x: 1.05, z: 0.95, w: 0.62, h: 0.38, d: 0.54, rot: -0.4, box: 0x0e4431, rib: 0xe8c77a },
      { x: 0.25, z: 1.25, w: 0.44, h: 0.32, d: 0.44, rot: 0.18, box: 0xf4ecda, rib: 0x961d26 },
      { x: -0.58, z: -1.08, w: 0.52, h: 0.46, d: 0.48, rot: 0.62, box: 0x0a3a29, rib: 0xf0d9a8 },
    ];

    giftSpecs.forEach((g) => {
      const group = new THREE.Group();
      const boxMesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(g.w, g.h, g.d)),
        track(new THREE.MeshStandardMaterial({ color: g.box, roughness: 0.68, metalness: 0.08 }))
      );
      boxMesh.position.y = g.h / 2;
      boxMesh.castShadow = true;
      boxMesh.receiveShadow = true;
      group.add(boxMesh);

      const ribMat = track(
        new THREE.MeshStandardMaterial({ color: g.rib, roughness: 0.28, metalness: 0.78 })
      );
      const rib1 = new THREE.Mesh(
        track(new THREE.BoxGeometry(g.w + 0.02, g.h + 0.02, 0.075)),
        ribMat
      );
      rib1.position.y = g.h / 2;
      group.add(rib1);

      const rib2 = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.075, g.h + 0.02, g.d + 0.02)),
        ribMat
      );
      rib2.position.y = g.h / 2;
      group.add(rib2);

      const bow = new THREE.Mesh(track(new THREE.TorusGeometry(0.07, 0.02, 8, 18)), ribMat);
      bow.position.set(0, g.h + 0.045, 0);
      bow.rotation.x = Math.PI / 2;
      group.add(bow);

      group.position.set(g.x, 0.01, g.z);
      group.rotation.y = g.rot;
      treeGroup.add(group);
    });

    // 10. Floating 3D golden dust & gentle snowfall particles
    const snowCount = 130;
    const snowPositions = new Float32Array(snowCount * 3);
    const snowSpeeds = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 6.8;
      snowPositions[i * 3 + 1] = Math.random() * 5.8;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 6.8;
      snowSpeeds[i] = 0.25 + Math.random() * 0.42;
    }
    const snowGeo = track(new THREE.BufferGeometry());
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowTex = track(
      createSoftRadialTexture('rgba(255, 240, 198, 0.95)', 'rgba(255, 240, 198, 0.0)', 64)
    );
    const snowPoints = new THREE.Points(
      snowGeo,
      track(
        new THREE.PointsMaterial({
          map: snowTex,
          color: 0xffeec4,
          size: 0.11,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    scene.add(snowPoints);

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth interactive drag-to-orbit rotation (no OrbitControls needed, zero conflict with page scroll)
    let isDragging = false;
    let lastPointerX = 0;
    let targetRotationY = 0;
    let currentRotationY = 0;
    let userVelocity = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      userVelocity = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      userVelocity = dx * 0.008;
      targetRotationY += userVelocity;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      width = container.clientWidth || width;
      height = container.clientHeight || height;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with software WebGL pacing per skill directive
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync?.(sync);
          return;
        }
        const state = sync && gl.getSyncParameter?.(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync?.(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!prefersReduced) {
        if (!isDragging) {
          targetRotationY += delta * 0.24 + userVelocity * 0.92;
          userVelocity *= 0.9;
        }
        currentRotationY = THREE.MathUtils.damp(currentRotationY, targetRotationY, 5.5, delta);
        treeGroup.rotation.y = currentRotationY;

        // Star gentle shimmer & breath
        starMesh.rotation.y = elapsed * 0.55;
        starHalo.scale.setScalar(1.42 + Math.sin(elapsed * 2.2) * 0.1);
        starLight.intensity = 3.0 + Math.sin(elapsed * 2.6) * 0.45;
        bodyGlowLight.color.setHex(warmAccentRef.current ? 0xffb68a : 0xffcb78);

        // Animate fairy lights scale pulse
        for (let i = 0; i < fairyCount; i++) {
          const fp = fairyBasePositions[i];
          const pulse = 0.72 + 0.52 * (0.5 + 0.5 * Math.sin(elapsed * 2.8 + fp.phase));
          _dummy.position.set(fp.x, fp.y, fp.z);
          _dummy.scale.setScalar(pulse);
          _dummy.updateMatrix();
          fairyLights.setMatrixAt(i, _dummy.matrix);
        }
        fairyLights.instanceMatrix.needsUpdate = true;

        // Gentle falling 3D snow swirl
        const attr = snowGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < snowCount; i++) {
          let sy = attr.getY(i) - snowSpeeds[i] * delta;
          let sx = attr.getX(i) + Math.sin(elapsed * 0.6 + i) * 0.08 * delta;
          if (sy < 0.02) {
            sy = 5.6;
            sx = (Math.random() - 0.5) * 6.4;
          }
          attr.setY(i, sy);
          attr.setX(i, sx);
        }
        attr.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      envTarget.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`relative w-full select-none touch-pan-y ${heightClass} ${className}`}
      aria-label="Interactive 3D Christmas Tree — drag horizontally to rotate"
    />
  );
};
