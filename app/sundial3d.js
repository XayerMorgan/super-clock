/* ============================================================================
   SUPER CLOCK — True 3D WebGL San Marcos Sundial & Nocturnal Lunar Moondial
   Real 3D beveled stone/bronze pedestal, latitude-accurate sculpted cutout
   gnomon, real PCFSoftShadowMap shadow casting from true 3D Sun & Moon sky
   coordinates, dynamic sky dome + starfield, and interactive 360° orbit camera.
   ============================================================================ */

(function () {
  'use strict';

  class SuperSundial3D {
    constructor(containerEl) {
      this.container = containerEl;
      this.initialized = false;
      this.disposed = false;
      this.autoOrbit = false;
      this.isDragging = false;
      this.lastPointer = { x: 0, y: 0 };

      // Spherical camera orbit coordinates (radians)
      // Default: dramatic low 3/4 golden-hour hero angle showing both the dial shadow AND the sky/Sun/Moon!
      this.camTheta = 0.38;     // azimuth around Y (slightly SSW looking NNE)
      this.camPhi = 1.08;       // polar angle from zenith (~28° elevation — reveals sky horizon + full dial)
      this.camRadius = 5.15;
      this.targetTheta = 0.38;
      this.targetPhi = 1.08;
      this.targetRadius = 5.15;

      this.currentLat = 29.8833;
      this.currentCity = 'SAN MARCOS · TEXAS';
      this.currentCoord = '29°53′N · 97°56′W';
      this.isLunarTheme = false;
      this.lastTextureKey = '';
      this.lastGnomonLat = null;
      this.rafId = null;

      this.init();
    }

    init() {
      if (!window.THREE || !this.container) return;
      const THREE = window.THREE;

      const w = Math.max(320, this.container.clientWidth || 520);
      const h = Math.max(260, this.container.clientHeight || 420);

      // Scene
      this.scene = new THREE.Scene();

      // Camera
      this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 160);

      // Renderer with real soft shadow mapping & ACES filmic tone mapping
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;
      this.renderer.outputEncoding = THREE.sRGBEncoding;

      this.container.innerHTML = '';
      this.renderer.domElement.className = 'sundial-3d-canvas';
      this.container.appendChild(this.renderer.domElement);

      // Build 3D World
      this.buildSkyAndStars();
      this.buildLights();
      this.buildPedestalAndDial();
      this.buildGnomon(this.currentLat);
      this.buildCelestialBodies();
      this.bindOrbitControls();

      // Resize observer
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.container);

      this.initialized = true;
      this.startLoop();
    }

    buildSkyAndStars() {
      const THREE = window.THREE;

      // Sky gradient dome
      const skyGeo = new THREE.SphereGeometry(68, 32, 20);
      this.skyUniforms = {
        topColor: { value: new THREE.Color(0x16294a) },
        horizonColor: { value: new THREE.Color(0xd99b52) },
        bottomColor: { value: new THREE.Color(0x141210) }
      };
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: this.skyUniforms,
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 topColor;
          uniform vec3 horizonColor;
          uniform vec3 bottomColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            vec3 col = h >= 0.0
              ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.52))
              : mix(horizonColor * 0.55, bottomColor, clamp(-h * 3.0, 0.0, 1.0));
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
      this.scene.add(this.skyMesh);

      // 3D Starfield dome (visible at twilight & night)
      const starCount = 420;
      const positions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(0.05 + Math.random() * 0.95); // upper hemisphere
        const r = 56;
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      this.starMat = new THREE.PointsMaterial({
        color: 0xdce9ff,
        size: 0.42,
        transparent: true,
        opacity: 0.0,
        depthWrite: false
      });
      this.stars = new THREE.Points(starGeo, this.starMat);
      this.scene.add(this.stars);
    }

    buildLights() {
      const THREE = window.THREE;

      // Ambient hemisphere fill
      this.hemiLight = new THREE.HemisphereLight(0xffe8c2, 0x2c241b, 0.52);
      this.scene.add(this.hemiLight);

      // Subtle rim/fill light so 3D bevels always catch specular sheen
      this.rimLight = new THREE.DirectionalLight(0x88a8ff, 0.25);
      this.rimLight.position.set(-6, 5, -6);
      this.scene.add(this.rimLight);

      // PRIMARY SHADOW-CASTING SUN / MOON DIRECTIONAL LIGHT
      this.primaryLight = new THREE.DirectionalLight(0xfff1d0, 2.4);
      this.primaryLight.position.set(6, 7, 5);
      this.primaryLight.castShadow = true;
      this.primaryLight.shadow.mapSize.width = 2048;
      this.primaryLight.shadow.mapSize.height = 2048;
      this.primaryLight.shadow.camera.near = 1;
      this.primaryLight.shadow.camera.far = 35;
      const d = 3.4;
      this.primaryLight.shadow.camera.left = -d;
      this.primaryLight.shadow.camera.right = d;
      this.primaryLight.shadow.camera.top = d;
      this.primaryLight.shadow.camera.bottom = -d;
      this.primaryLight.shadow.bias = -0.0005;
      this.primaryLight.shadow.normalBias = 0.015;
      this.scene.add(this.primaryLight);
      this.scene.add(this.primaryLight.target);
    }

    buildPedestalAndDial() {
      const THREE = window.THREE;

      this.dialGroup = new THREE.Group();
      this.scene.add(this.dialGroup);

      // Sculpted stone garden pedestal tabletop (compact enough to reveal the sky & orbiting Sun/Moon!)
      const groundTex = this.createStoneTableTexture();
      const groundGeo = new THREE.CylinderGeometry(3.4, 3.6, 0.42, 64);
      const groundMat = new THREE.MeshStandardMaterial({
        map: groundTex,
        roughness: 0.92,
        metalness: 0.04
      });
      this.groundMesh = new THREE.Mesh(groundGeo, groundMat);
      this.groundMesh.position.y = -0.39;
      this.groundMesh.receiveShadow = true;
      this.scene.add(this.groundMesh);

      // Lower carved limestone plinth ring under the bronze dial
      const plinthGeo = new THREE.CylinderGeometry(2.08, 2.22, 0.22, 72);
      this.plinthMat = new THREE.MeshStandardMaterial({
        color: 0xd9cbb2,
        roughness: 0.82,
        metalness: 0.08
      });
      this.plinthMesh = new THREE.Mesh(plinthGeo, this.plinthMat);
      this.plinthMesh.position.y = -0.07;
      this.plinthMesh.castShadow = true;
      this.plinthMesh.receiveShadow = true;
      this.dialGroup.add(this.plinthMesh);

      // Main Bronze/Limestone Sundial Disk (side metallic rim + top engraved face)
      const diskGeo = new THREE.CylinderGeometry(1.94, 1.98, 0.14, 72);
      this.rimMat = new THREE.MeshStandardMaterial({
        color: 0x9c7b3c,
        roughness: 0.36,
        metalness: 0.78
      });
      this.topFaceMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.54,
        metalness: 0.22
      });
      const bottomMat = new THREE.MeshStandardMaterial({ color: 0x3b2f1c, roughness: 0.8 });

      this.dialDisk = new THREE.Mesh(diskGeo, [this.rimMat, this.topFaceMat, bottomMat]);
      this.dialDisk.position.y = 0.07;
      // Align CylinderGeometry top-cap UV (+X/-Z) so canvas North (XII) aligns precisely with gnomon True North (-Z)!
      this.dialDisk.rotation.y = Math.PI / 2;
      this.dialDisk.castShadow = true;
      this.dialDisk.receiveShadow = true;
      this.dialGroup.add(this.dialDisk);

      // Raised metallic outer bezel ring (catches golden-hour specular rim light!)
      const bezelGeo = new THREE.TorusGeometry(1.91, 0.055, 20, 96);
      bezelGeo.rotateX(Math.PI / 2);
      this.bezelMat = new THREE.MeshStandardMaterial({
        color: 0xcba152,
        roughness: 0.28,
        metalness: 0.86
      });
      this.bezelMesh = new THREE.Mesh(bezelGeo, this.bezelMat);
      this.bezelMesh.position.y = 0.145;
      this.bezelMesh.castShadow = true;
      this.bezelMesh.receiveShadow = true;
      this.dialGroup.add(this.bezelMesh);

      // Subtle inner decorative chapter ring
      const innerRingGeo = new THREE.TorusGeometry(1.32, 0.018, 12, 80);
      innerRingGeo.rotateX(Math.PI / 2);
      this.innerRingMesh = new THREE.Mesh(innerRingGeo, this.bezelMat);
      this.innerRingMesh.position.y = 0.145;
      this.innerRingMesh.castShadow = true;
      this.innerRingMesh.receiveShadow = true;
      this.dialGroup.add(this.innerRingMesh);

      // Luminous nocturnal beacon dot on outer bezel (highlights clock hour at moonless night)
      const beaconGeo = new THREE.SphereGeometry(0.055, 16, 16);
      this.beaconMat = new THREE.MeshBasicMaterial({ color: 0xa6ccff, transparent: true, opacity: 0.0 });
      this.nocturnalBeacon = new THREE.Mesh(beaconGeo, this.beaconMat);
      this.nocturnalBeacon.position.set(0, 0.19, -1.62);
      this.dialGroup.add(this.nocturnalBeacon);

      this.updateDialTexture(this.currentLat, false);
    }

    createStoneTableTexture() {
      const THREE = window.THREE;
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');
      const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
      grad.addColorStop(0, '#49423a');
      grad.addColorStop(0.65, '#302b26');
      grad.addColorStop(1, '#181614');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Subtle natural stone grain
      for (let i = 0; i < 4200; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const a = 0.03 + Math.random() * 0.06;
        ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,244,225,${a})` : `rgba(10,8,6,${a})`;
        ctx.fillRect(x, y, 2, 2);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    buildGnomon(latDeg) {
      const THREE = window.THREE;
      if (this.gnomonGroup) {
        this.dialGroup.remove(this.gnomonGroup);
      }

      this.lastGnomonLat = latDeg;
      this.gnomonGroup = new THREE.Group();

      // Real horizontal sundial gnomon:
      // Lies in the Y-Z meridian plane:
      // South pivot at z = +0.28, rising toward North (z = -1.16) at EXACT latitude angle φ!
      const clampedLat = Math.max(15, Math.min(65, Math.abs(latDeg || 29.8833)));
      const latRad = (clampedLat * Math.PI) / 180;
      const baseLen = 1.44;
      const tipH = Math.max(0.65, Math.min(1.45, Math.tan(latRad) * baseLen));

      // Define ornate gnomon profile in 2D (x = along meridian from south=0 to north=baseLen, y = height)
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(baseLen, tipH);              // Exact latitude-angle style edge!
      shape.lineTo(baseLen - 0.06, tipH - 0.06);
      // Graceful curved Gothic/Texas scroll back edge (inspired by user's Image 2!)
      shape.bezierCurveTo(
        baseLen * 0.78, tipH * 0.58,
        baseLen * 0.72, tipH * 0.16,
        baseLen * 0.88, 0.05
      );
      shape.lineTo(baseLen * 0.90, 0);
      shape.lineTo(0, 0);

      // Ornate circular/teardrop cutout hole inside the gnomon so real sunlight shines through!
      const hole = new THREE.Path();
      const hx = baseLen * 0.56;
      const hy = tipH * 0.27;
      const hr = Math.min(0.15, tipH * 0.16);
      hole.absellipse(hx, hy, hr * 1.15, hr * 0.92, 0, Math.PI * 2, false, 0);
      shape.holes.push(hole);

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.055,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.012,
        bevelSegments: 3,
        curveSegments: 24
      });

      // Center thickness on X, then rotate so local +X points toward -Z (True North)!
      extrudeGeo.translate(0, 0, -0.0275);
      extrudeGeo.rotateY(Math.PI / 2); // local +X becomes -Z (True North)!

      this.gnomonMat = new THREE.MeshStandardMaterial({
        color: this.isLunarTheme ? 0xcbd8ec : 0xd4a94e,
        roughness: 0.26,
        metalness: 0.88
      });

      const gnomonMesh = new THREE.Mesh(extrudeGeo, this.gnomonMat);
      gnomonMesh.position.set(0, 0.14, 0.28); // South pivot at z = +0.28, extends North to z = -1.16
      gnomonMesh.castShadow = true;
      gnomonMesh.receiveShadow = true;
      this.gnomonGroup.add(gnomonMesh);

      // Decorative sculpted base flange along the gnomon foot
      const footGeo = new THREE.BoxGeometry(0.16, 0.032, baseLen * 0.92);
      const footMesh = new THREE.Mesh(footGeo, this.gnomonMat);
      footMesh.position.set(0, 0.15, 0.28 - (baseLen * 0.92) / 2);
      footMesh.castShadow = true;
      footMesh.receiveShadow = true;
      this.gnomonGroup.add(footMesh);

      this.dialGroup.add(this.gnomonGroup);
    }

    buildCelestialBodies() {
      const THREE = window.THREE;

      // Glowing 3D Sun sphere + soft halo sprite
      const sunGeo = new THREE.SphereGeometry(1.15, 24, 24);
      this.sunMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
      this.sunMesh = new THREE.Mesh(sunGeo, this.sunMat);
      this.scene.add(this.sunMesh);

      const haloTex = this.createGlowTexture('#ffcf6e', 'rgba(255, 190, 80, 0)');
      const haloMat = new THREE.SpriteMaterial({
        map: haloTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.sunHalo = new THREE.Sprite(haloMat);
      this.sunHalo.scale.set(7.5, 7.5, 1);
      this.sunMesh.add(this.sunHalo);

      // 3D Moon sphere + cool silver halo
      const moonGeo = new THREE.SphereGeometry(0.82, 24, 24);
      this.moonMat = new THREE.MeshStandardMaterial({
        color: 0xeaf2ff,
        emissive: 0x8eb4ef,
        emissiveIntensity: 0.65,
        roughness: 0.85,
        metalness: 0.05
      });
      this.moonMesh = new THREE.Mesh(moonGeo, this.moonMat);
      this.scene.add(this.moonMesh);

      const moonHaloTex = this.createGlowTexture('#a8ccff', 'rgba(120, 170, 255, 0)');
      const moonHaloMat = new THREE.SpriteMaterial({
        map: moonHaloTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.moonHalo = new THREE.Sprite(moonHaloMat);
      this.moonHalo.scale.set(5.0, 5.0, 1);
      this.moonMesh.add(this.moonHalo);
    }

    createGlowTexture(innerColor, outerColor) {
      const THREE = window.THREE;
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
      g.addColorStop(0, innerColor);
      g.addColorStop(0.35, innerColor);
      g.addColorStop(1, outerColor);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    }

    updateDialTexture(latDeg, isLunar) {
      const THREE = window.THREE;
      const key = `${latDeg.toFixed(2)}|${isLunar ? 'lunar' : 'solar'}|${this.currentCity}`;
      if (key === this.lastTextureKey) return;
      this.lastTextureKey = key;

      const size = 1024;
      const cx = size / 2;
      const cy = size / 2;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');

      // Base stone / verdigris-bronze dial finish
      const bg = ctx.createRadialGradient(cx, cy - 40, 30, cx, cy, size * 0.5);
      if (!isLunar) {
        // Warm Texas limestone + antique Hill Country bronze & verdigris accents (inspired by Image 1 & 2)
        bg.addColorStop(0, '#f0e2c4');
        bg.addColorStop(0.64, '#dfd0ad');
        bg.addColorStop(0.72, '#3d5e59'); // Verdigris patina chapter ring!
        bg.addColorStop(0.95, '#2b4541');
        bg.addColorStop(1, '#6f5528');
      } else {
        // Midnight-slate obsidian + brushed sterling silver chapter ring
        bg.addColorStop(0, '#1c263b');
        bg.addColorStop(0.64, '#131b2c');
        bg.addColorStop(0.72, '#0e1628');
        bg.addColorStop(0.95, '#192642');
        bg.addColorStop(1, '#5d7399');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      // Subtle mineral grain across plate
      for (let i = 0; i < 6000; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const a = 0.025 + Math.random() * 0.04;
        ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,250,235,${a})` : `rgba(12,10,8,${a})`;
        ctx.fillRect(x, y, 2, 2);
      }

      // Concentric engraved rings
      const gold = isLunar ? '#c9ddff' : '#d8b262';
      const darkLine = isLunar ? 'rgba(180, 210, 255, 0.36)' : 'rgba(66, 46, 18, 0.52)';
      const drawRing = (r, lw, stroke) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.lineWidth = lw;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      };
      drawRing(size * 0.48, 8, gold);
      drawRing(size * 0.355, 5, gold);
      drawRing(size * 0.342, 2, isLunar ? 'rgba(180,210,255,0.4)' : 'rgba(110,80,30,0.5)');

      // Compass rose star in center
      ctx.save();
      ctx.translate(cx, cy + size * 0.072); // Centered at gnomon south pivot (z = +0.28 / 1.94 ≈ +0.144 of radius)
      const roseR = 66;
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        ctx.beginPath();
        ctx.moveTo(0, -roseR * (i % 2 === 0 ? 1 : 0.65));
        ctx.lineTo(10, 0);
        ctx.lineTo(0, 10);
        ctx.lineTo(-10, 0);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0
          ? (isLunar ? 'rgba(195,220,255,0.28)' : 'rgba(160,120,45,0.34)')
          : (isLunar ? 'rgba(130,165,225,0.18)' : 'rgba(60,92,86,0.28)');
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Exact gnomon south pivot on canvas:
      // On CylinderGeometry top cap, +X is right (East), -Z is up (North), +Z is down (South).
      // Gnomon pivot is at z = +0.28, disk radius = 1.94 -> py = cy + (0.28 / 1.94) * (size / 2)
      const pivotY = cy + (0.28 / 1.94) * (size / 2);
      const sinLat = Math.sin((latDeg * Math.PI) / 180);

      const ROMAN = {
        5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X', 11: 'XI',
        12: 'XII', 13: 'I', 14: 'II', 15: 'III', 16: 'IV', 17: 'V', 18: 'VI', 19: 'VII'
      };

      // Draw exact horizontal sundial hour lines (5 AM – 7 PM) radiating from the gnomon south pivot!
      for (let h = 5; h <= 19; h++) {
        const Hrad = ((h - 12) * 15 * Math.PI) / 180;
        const theta = Math.atan2(sinLat * Math.sin(Hrad), Math.cos(Hrad));
        const dx = Math.sin(theta);
        const dy = -Math.cos(theta);

        // Find intersection with inner chapter ring & outer numeral band
        const rInner = 64;
        // Ray from (cx, pivotY) to circle of radius R centered at (cx, cy)
        const rayDistToCircle = (R) => {
          const oy = pivotY - cy;
          const b = 2 * oy * dy;
          const cVal = oy * oy - R * R;
          const disc = b * b - 4 * cVal;
          return disc > 0 ? (-b + Math.sqrt(disc)) / 2 : R;
        };

        const rChapt = rayDistToCircle(size * 0.352);
        const rNum = rayDistToCircle(size * 0.418);

        ctx.beginPath();
        ctx.moveTo(cx + dx * rInner, pivotY + dy * rInner);
        ctx.lineTo(cx + dx * rChapt, pivotY + dy * rChapt);
        ctx.lineWidth = (h === 6 || h === 12 || h === 18) ? 4.2 : 2.5;
        ctx.strokeStyle = darkLine;
        ctx.stroke();

        // Subtle tick inside chapter ring
        const rTickOut = rayDistToCircle(size * 0.372);
        ctx.beginPath();
        ctx.moveTo(cx + dx * rChapt, pivotY + dy * rChapt);
        ctx.lineTo(cx + dx * rTickOut, pivotY + dy * rTickOut);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = gold;
        ctx.stroke();

        // Embossed Roman numeral rotated tangentially along the chapter ring!
        const nx = cx + dx * rNum;
        const ny = pivotY + dy * rNum;
        ctx.save();
        ctx.translate(nx, ny);
        const tangentAngle = Math.atan2(ny - cy, nx - cx) + Math.PI / 2;
        ctx.rotate(tangentAngle);
        ctx.font = 'bold 42px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillText(ROMAN[h], 2, 2);
        ctx.fillStyle = isLunar ? '#e6f1ff' : '#f3d78e';
        ctx.fillText(ROMAN[h], 0, 0);
        ctx.restore();

        // Half-hour tick
        if (h < 19) {
          const hHalf = ((h - 12 + 0.5) * 15 * Math.PI) / 180;
          const tHalf = Math.atan2(sinLat * Math.sin(hHalf), Math.cos(hHalf));
          const hdx = Math.sin(tHalf);
          const hdy = -Math.cos(tHalf);
          const d0 = rayDistToCircle(size * 0.325);
          const d1 = rayDistToCircle(size * 0.352);
          ctx.beginPath();
          ctx.moveTo(cx + hdx * d0, pivotY + hdy * d0);
          ctx.lineTo(cx + hdx * d1, pivotY + hdy * d1);
          ctx.lineWidth = 2;
          ctx.strokeStyle = darkLine;
          ctx.stroke();
        }
      }

      // Engraved San Marcos plaque in southern quadrant
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = isLunar ? '#cfe2ff' : '#4a3314';
      ctx.font = 'bold 28px "Space Grotesk", Inter, sans-serif';
      ctx.fillText(this.currentCity, cx, cy + 205);
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillStyle = isLunar ? 'rgba(182,210,255,0.82)' : 'rgba(74,51,20,0.78)';
      ctx.fillText(`${this.currentCoord} · GNOMON ${Math.abs(latDeg).toFixed(1)}°`, cx, cy + 238);
      ctx.font = 'italic 20px Georgia, serif';
      ctx.fillText(isLunar ? 'NOCTURNAL LUNAR DIAL' : 'SOLIS UMBRAM SEQUOR', cx, cy + 272);
      ctx.restore();

      // Cardinal points N / E / S / W on outer bezel rim
      const cardinals = [
        { lbl: 'N', x: cx, y: 26 },
        { lbl: 'S', x: cx, y: size - 26 },
        { lbl: 'E', x: size - 26, y: cy },
        { lbl: 'W', x: 26, y: cy }
      ];
      ctx.font = 'bold 24px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      cardinals.forEach((p) => {
        ctx.fillStyle = isLunar ? '#ffffff' : '#ffe8ab';
        ctx.fillText(p.lbl, p.x, p.y);
      });

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      if (this.topFaceMat.map) this.topFaceMat.map.dispose();
      this.topFaceMat.map = tex;
      this.topFaceMat.needsUpdate = true;
    }

    bindOrbitControls() {
      const dom = this.renderer.domElement;

      dom.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        this.isDragging = true;
        this.autoOrbit = false;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        dom.setPointerCapture(e.pointerId);
        dom.style.cursor = 'grabbing';
      });

      dom.addEventListener('pointermove', (e) => {
        if (!this.isDragging) return;
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        this.targetTheta -= dx * 0.0085;
        this.targetPhi = Math.max(0.18, Math.min(1.42, this.targetPhi - dy * 0.0065));
      });

      const endDrag = (e) => {
        if (!this.isDragging) return;
        this.isDragging = false;
        try { dom.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
        dom.style.cursor = 'grab';
      };
      dom.addEventListener('pointerup', endDrag);
      dom.addEventListener('pointercancel', endDrag);

      dom.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.targetRadius = Math.max(3.1, Math.min(8.6, this.targetRadius + e.deltaY * 0.0035));
      }, { passive: false });

      dom.style.cursor = 'grab';
    }

    setAutoOrbit(enabled) {
      this.autoOrbit = Boolean(enabled);
    }

    resetCamera() {
      this.targetTheta = 0.38;
      this.targetPhi = 1.08;
      this.targetRadius = 5.15;
    }

    /**
     * Update real astronomical lighting, 3D Sun & Moon sky vectors, dial plates, and gnomon.
     */
    updateAstronomy({
      latDeg,
      cityName,
      coordText,
      sunAltDeg,
      sunAzDeg,
      moonAltDeg,
      moonAzDeg,
      moonIllumPct,
      isLunar,
      clockHours12
    }) {
      if (!this.initialized) return;
      const THREE = window.THREE;

      this.currentLat = latDeg;
      this.currentCity = (cityName || 'SAN MARCOS · TEXAS').toUpperCase();
      this.currentCoord = coordText || '29°53′N · 97°56′W';
      this.isLunarTheme = Boolean(isLunar);

      // Rebuild gnomon if latitude changed meaningfully
      if (this.lastGnomonLat === null || Math.abs(this.lastGnomonLat - latDeg) > 0.25) {
        this.buildGnomon(latDeg);
      }

      // Update dial texture & materials for Solar vs Lunar
      this.updateDialTexture(latDeg, isLunar);
      if (this.gnomonMat) {
        this.gnomonMat.color.setHex(isLunar ? 0xcbd8ec : 0xd8ae52);
      }
      if (this.bezelMat) {
        this.bezelMat.color.setHex(isLunar ? 0x99b2d9 : 0xcba152);
      }
      if (this.rimMat) {
        this.rimMat.color.setHex(isLunar ? 0x455878 : 0x9c7b3c);
      }
      if (this.plinthMat) {
        this.plinthMat.color.setHex(isLunar ? 0x263147 : 0xd9cbb2);
      }

      // Helper: convert astronomical (altDeg, azDeg) to 3D world position
      // North = -Z, East = +X, South = +Z, West = -X, Up = +Y
      const altAzToVec = (altD, azD, dist) => {
        const alt = (altD * Math.PI) / 180;
        const az = (azD * Math.PI) / 180;
        return new THREE.Vector3(
          dist * Math.cos(alt) * Math.sin(az),
          dist * Math.sin(alt),
          -dist * Math.cos(alt) * Math.cos(az)
        );
      };

      // Position visible 3D Sun & Moon orbs on sky dome
      const sunSkyPos = altAzToVec(sunAltDeg, sunAzDeg, 36);
      this.sunMesh.position.copy(sunSkyPos);
      this.sunMesh.visible = !isLunar && sunAltDeg > -4;

      const moonSkyPos = altAzToVec(moonAltDeg, moonAzDeg, 32);
      this.moonMesh.position.copy(moonSkyPos);
      this.moonMesh.visible = isLunar && moonAltDeg > -3;

      // Sky dome colors & starfield opacity
      if (!isLunar) {
        const altNorm = Math.max(0, Math.min(1, sunAltDeg / 45));
        const topCol = new THREE.Color(0x1f3c6e).lerp(new THREE.Color(0x3a78c9), altNorm);
        const horCol = new THREE.Color(0xe8833a).lerp(new THREE.Color(0xf7dfb4), altNorm);
        this.skyUniforms.topColor.value.copy(topCol);
        this.skyUniforms.horizonColor.value.copy(horCol);
        this.starMat.opacity = sunAltDeg < 4 ? Math.max(0, (4 - sunAltDeg) / 10) * 0.45 : 0;

        // Real shadow-casting Sun DirectionalLight!
        const effSunAlt = Math.max(4, sunAltDeg);
        const lightPos = altAzToVec(effSunAlt, sunAzDeg, 12);
        this.primaryLight.position.copy(lightPos);
        const sunColor = new THREE.Color(0xff9e44).lerp(new THREE.Color(0xfff5dc), Math.min(1, effSunAlt / 28));
        this.primaryLight.color.copy(sunColor);
        this.primaryLight.intensity = sunAltDeg > -0.83 ? (1.9 + altNorm * 1.1) : 0.35;
        this.hemiLight.color.setHex(0xffeacc);
        this.hemiLight.groundColor.setHex(0x3d3020);
        this.hemiLight.intensity = 0.56;
        this.beaconMat.opacity = 0;
      } else {
        // Nocturnal Lunar Moondial sky & silver moonlight!
        this.skyUniforms.topColor.value.setHex(0x050a18);
        this.skyUniforms.horizonColor.value.setHex(0x132345);
        this.starMat.opacity = 0.88;

        const isMoonUp = moonAltDeg > 1;
        if (isMoonUp) {
          const effMoonAlt = Math.max(6, moonAltDeg);
          const lightPos = altAzToVec(effMoonAlt, moonAzDeg, 12);
          this.primaryLight.position.copy(lightPos);
          this.primaryLight.color.setHex(0xa8cbff);
          this.primaryLight.intensity = 1.25 + (moonIllumPct / 100) * 1.15;
        } else {
          // Moon below horizon: serene starlight zenith glow
          this.primaryLight.position.set(-4, 9, 4);
          this.primaryLight.color.setHex(0x6d93d6);
          this.primaryLight.intensity = 0.72;
        }
        this.hemiLight.color.setHex(0x7ca2e6);
        this.hemiLight.groundColor.setHex(0x0d1322);
        this.hemiLight.intensity = 0.46;

        // Subtle glowing nocturnal hour beacon on rim at current clock hour
        const ang = ((clockHours12 % 12) / 12) * Math.PI * 2;
        this.nocturnalBeacon.position.set(Math.sin(ang) * 1.62, 0.19, -Math.cos(ang) * 1.62);
        this.beaconMat.opacity = 0.92;
      }
    }

    resize() {
      if (!this.initialized || !this.container) return;
      const w = Math.max(240, this.container.clientWidth);
      const h = Math.max(200, this.container.clientHeight);
      if (w <= 0 || h <= 0) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    startLoop() {
      const tick = () => {
        if (this.disposed) return;
        this.rafId = requestAnimationFrame(tick);

        // Skip GPU render when sundial face is hidden
        const faceEl = this.container?.closest('.clock-face');
        const viewEl = this.container?.closest('.view');
        if ((faceEl && !faceEl.classList.contains('active')) || (viewEl && !viewEl.classList.contains('active'))) {
          return;
        }

        if (this.autoOrbit && !this.isDragging) {
          this.targetTheta += 0.0045;
        }

        // Smooth camera damping
        this.camTheta += (this.targetTheta - this.camTheta) * 0.1;
        this.camPhi += (this.targetPhi - this.camPhi) * 0.1;
        this.camRadius += (this.targetRadius - this.camRadius) * 0.1;

        const sinP = Math.sin(this.camPhi);
        this.camera.position.set(
          this.camRadius * sinP * Math.sin(this.camTheta),
          this.camRadius * Math.cos(this.camPhi),
          this.camRadius * sinP * Math.cos(this.camTheta)
        );
        this.camera.lookAt(0, 0.24, -0.08);

        this.renderer.render(this.scene, this.camera);
      };
      tick();
    }
  }

  window.SuperSundial3D = SuperSundial3D;
})();
