import * as THREE from 'three';

export type VehicleKind = 'sedan' | 'hatchback' | 'suv' | 'ny_taxi' | 'paris_taxi';

export interface BuiltVehicle {
  group: THREE.Group;
  wheels: THREE.Group[];
}

export interface VehicleLibrary {
  build: (
    kind: VehicleKind,
    paintColorHex: number,
    options?: {
      plateText?: string;
      caliperColor?: number;
      roofSign?: boolean;
      taxiChecker?: boolean;
      headlightsOn?: boolean;
    }
  ) => BuiltVehicle;
}

const makeCanvasTex = (
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAniso: number
) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
};

/**
 * Shared automotive-grade procedural 3D vehicle factory for New York & Paris.
 * Built with sculpted multi-curve profiles, clearcoat metallic paint, tinted
 * greenhouse glass, A/B/C pillars, interior cabin silhouette, honeycomb grille,
 * LED projector headlights + DRLs, wrap-around taillights, diffuser + twin exhausts,
 * side mirrors, door handles, 5-spoke star alloy rims with disc brakes & calipers,
 * recessed license plates, contact shadow, and city-authentic taxi signage.
 *
 * Local forward direction (front nose & headlights) is +Z.
 */
export function createRealisticVehicleLibrary(
  track: <T extends { dispose(): void }>(d: T) => T,
  maxAniso = 4,
  options?: { city?: 'ny' | 'paris' }
): VehicleLibrary {
  const city = options?.city ?? 'ny';

  const buildBodyShape = (kind: VehicleKind) => {
    const s = new THREE.Shape();
    if (kind === 'suv') {
      // Sculpted lower hull up to beltline (roof & glass sit cleanly above)
      s.moveTo(-2.22, 0.28);
      s.lineTo(2.14, 0.28);
      s.lineTo(2.26, 0.48);
      s.quadraticCurveTo(2.28, 0.72, 2.15, 0.88);
      s.quadraticCurveTo(1.85, 0.99, 1.18, 1.04);
      s.lineTo(-2.14, 1.04);
      s.lineTo(-2.28, 0.68);
      s.quadraticCurveTo(-2.3, 0.44, -2.22, 0.28);
      s.closePath();
    } else if (kind === 'hatchback') {
      s.moveTo(-1.95, 0.24);
      s.lineTo(1.94, 0.24);
      s.lineTo(2.04, 0.42);
      s.quadraticCurveTo(2.06, 0.66, 1.88, 0.79);
      s.quadraticCurveTo(1.52, 0.89, 1.02, 0.94);
      s.lineTo(-1.92, 0.94);
      s.quadraticCurveTo(-2.04, 0.56, -1.95, 0.24);
      s.closePath();
    } else {
      // Sleek lower hull with sculpted hood & trunk deck
      s.moveTo(-2.24, 0.24);
      s.lineTo(2.22, 0.24);
      s.lineTo(2.32, 0.42);
      s.quadraticCurveTo(2.34, 0.64, 2.18, 0.76);
      s.quadraticCurveTo(1.72, 0.86, 1.12, 0.93);
      s.lineTo(-1.72, 0.94);
      s.lineTo(-2.14, 0.92);
      s.quadraticCurveTo(-2.3, 0.72, -2.3, 0.46);
      s.quadraticCurveTo(-2.3, 0.3, -2.24, 0.24);
      s.closePath();
    }
    return s;
  };

  const makeLowerGeo = (kind: VehicleKind) => {
    const s = buildBodyShape(kind);
    const width = kind === 'suv' ? 1.82 : kind === 'hatchback' ? 1.68 : 1.76;
    const g = new THREE.ExtrudeGeometry(s, {
      depth: width,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.055,
      bevelSegments: 4,
      curveSegments: 16,
    });
    g.translate(0, 0, -width / 2);
    g.rotateY(-Math.PI / 2); // +X profile nose -> +Z forward
    g.computeVertexNormals();
    return track(g);
  };

  const makeGlassGeo = (kind: VehicleKind) => {
    const s = new THREE.Shape();
    if (kind === 'suv') {
      s.moveTo(-1.98, 1.06);
      s.lineTo(-1.74, 1.56);
      s.lineTo(0.36, 1.56);
      s.lineTo(1.06, 1.04);
      s.closePath();
    } else if (kind === 'hatchback') {
      s.moveTo(-1.78, 0.92);
      s.lineTo(-1.44, 1.37);
      s.lineTo(0.28, 1.38);
      s.lineTo(0.94, 0.94);
      s.closePath();
    } else {
      s.moveTo(-1.62, 0.95);
      s.lineTo(-0.88, 1.35);
      s.quadraticCurveTo(-0.18, 1.4, 0.38, 1.34);
      s.lineTo(1.04, 0.93);
      s.closePath();
    }
    const width = kind === 'suv' ? 1.68 : kind === 'hatchback' ? 1.54 : 1.61;
    const g = new THREE.ExtrudeGeometry(s, {
      depth: width,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 12,
    });
    g.translate(0, 0, -width / 2);
    g.rotateY(-Math.PI / 2);
    g.computeVertexNormals();
    return track(g);
  };

  const makeRoofGeo = (kind: VehicleKind) => {
    const s = new THREE.Shape();
    if (kind === 'suv') {
      s.moveTo(-1.82, 1.56);
      s.quadraticCurveTo(-0.68, 1.66, 0.44, 1.58);
      s.lineTo(0.4, 1.52);
      s.lineTo(-1.78, 1.51);
      s.closePath();
    } else if (kind === 'hatchback') {
      s.moveTo(-1.52, 1.38);
      s.quadraticCurveTo(-0.56, 1.48, 0.34, 1.41);
      s.lineTo(0.3, 1.35);
      s.lineTo(-1.48, 1.33);
      s.closePath();
    } else {
      s.moveTo(-0.96, 1.36);
      s.quadraticCurveTo(-0.24, 1.45, 0.44, 1.37);
      s.lineTo(0.4, 1.31);
      s.lineTo(-0.92, 1.3);
      s.closePath();
    }
    const width = kind === 'suv' ? 1.56 : kind === 'hatchback' ? 1.42 : 1.48;
    const g = new THREE.ExtrudeGeometry(s, {
      depth: width,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.032,
      bevelSegments: 3,
      curveSegments: 14,
    });
    g.translate(0, 0, -width / 2);
    g.rotateY(-Math.PI / 2);
    g.computeVertexNormals();
    return track(g);
  };

  const bodyGeos: Record<'sedan' | 'hatchback' | 'suv', THREE.BufferGeometry> = {
    sedan: makeLowerGeo('sedan'),
    hatchback: makeLowerGeo('hatchback'),
    suv: makeLowerGeo('suv'),
  };
  const glassGeos: Record<'sedan' | 'hatchback' | 'suv', THREE.BufferGeometry> = {
    sedan: makeGlassGeo('sedan'),
    hatchback: makeGlassGeo('hatchback'),
    suv: makeGlassGeo('suv'),
  };
  const roofGeos: Record<'sedan' | 'hatchback' | 'suv', THREE.BufferGeometry> = {
    sedan: makeRoofGeo('sedan'),
    hatchback: makeRoofGeo('hatchback'),
    suv: makeRoofGeo('suv'),
  };

  // Shared detailed procedural textures
  const grilleTex = track(
    makeCanvasTex(
      128,
      64,
      (ctx, w, h) => {
        ctx.fillStyle = '#090c12';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        for (let y = 6; y < h; y += 10) {
          for (let x = ((y / 10) % 2) * 8; x < w; x += 16) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 8, y + 4);
            ctx.lineTo(x + 8, y + 9);
            ctx.lineTo(x, y + 12);
            ctx.lineTo(x - 6, y + 9);
            ctx.lineTo(x - 6, y + 4);
            ctx.closePath();
            ctx.stroke();
          }
        }
      },
      maxAniso
    )
  );

  const checkerTex = track(
    makeCanvasTex(
      128,
      32,
      (ctx, w, h) => {
        const sq = 16;
        for (let y = 0; y < h; y += sq) {
          for (let x = 0; x < w; x += sq) {
            ctx.fillStyle = ((x / sq + y / sq) % 2 === 0) ? '#111827' : '#f8fafc';
            ctx.fillRect(x, y, sq, sq);
          }
        }
      },
      maxAniso
    )
  );
  checkerTex.wrapS = THREE.RepeatWrapping;
  checkerTex.repeat.set(3.5, 1);

  const nyTaxiSignTex = track(
    makeCanvasTex(
      256,
      96,
      (ctx, w, h) => {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = '#111827';
        ctx.font = '900 56px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TAXI', w / 2, h / 2 + 2);
      },
      maxAniso
    )
  );

  const parisTaxiSignTex = track(
    makeCanvasTex(
      256,
      76,
      (ctx, w, h) => {
        ctx.fillStyle = '#ecfdf5';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#047857';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);
        ctx.fillStyle = '#065f46';
        ctx.font = '900 32px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TAXI PARISIEN', w / 2, h / 2 + 2);
      },
      maxAniso
    )
  );

  const shadowTex = track(
    makeCanvasTex(
      128,
      256,
      (ctx, w, h) => {
        const grad = ctx.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, w / 2);
        grad.addColorStop(0, 'rgba(3, 6, 12, 0.72)');
        grad.addColorStop(0.65, 'rgba(3, 6, 12, 0.36)');
        grad.addColorStop(1, 'rgba(3, 6, 12, 0)');
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(1, 2);
        ctx.translate(-w / 2, -h / 2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      },
      maxAniso
    )
  );

  const makePlateTex = (text: string, isNy: boolean) =>
    track(
      makeCanvasTex(
        192,
        48,
        (ctx, w, h) => {
          ctx.fillStyle = isNy ? '#facc15' : '#f8fafc';
          ctx.fillRect(0, 0, w, h);
          if (!isNy) {
            // French Euroband blue strips
            ctx.fillStyle = '#1d4ed8';
            ctx.fillRect(0, 0, 22, h);
            ctx.fillRect(w - 22, 0, 22, h);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 18px Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('F', 11, h / 2 + 2);
            ctx.fillText('75', w - 11, h / 2 + 2);
          } else {
            ctx.fillStyle = '#1e3a8a';
            ctx.fillRect(0, 0, w, 10);
          }
          ctx.fillStyle = '#0f172a';
          ctx.font = '900 22px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, w / 2, isNy ? h / 2 + 5 : h / 2 + 1);
        },
        maxAniso
      )
    );

  // Shared high-fidelity PBR materials
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b1320,
      roughness: 0.05,
      metalness: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.84,
    })
  );
  const interiorDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.92 }));
  const trimBlackMat = track(new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.68, metalness: 0.22 }));
  const grilleMat = track(new THREE.MeshStandardMaterial({ map: grilleTex, roughness: 0.55, metalness: 0.58 }));
  const chromeMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.14 }));
  const alloyMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.22 }));
  const brakeRotorMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.82, roughness: 0.36 }));
  const tireMat = track(new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.9, metalness: 0.04 }));
  const shadowMat = track(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  const checkerMat = track(new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.45 }));
  const nyTaxiSignMat = track(
    new THREE.MeshStandardMaterial({
      map: nyTaxiSignTex,
      emissiveMap: nyTaxiSignTex,
      emissive: new THREE.Color(0xfef08a),
      emissiveIntensity: 0.95,
      roughness: 0.22,
    })
  );
  const parisTaxiSignMat = track(
    new THREE.MeshStandardMaterial({
      map: parisTaxiSignTex,
      emissiveMap: parisTaxiSignTex,
      emissive: new THREE.Color(0x6ee7b7),
      emissiveIntensity: 1.05,
      roughness: 0.22,
    })
  );
  const drlMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xe0f2fe,
      emissiveIntensity: 2.0,
      roughness: 0.15,
    })
  );
  const headlightLensMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfef3c7,
      emissiveIntensity: 1.85,
      roughness: 0.12,
    })
  );
  const taillightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xef4444,
      emissiveIntensity: 1.55,
      roughness: 0.2,
    })
  );
  const amberSignalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.95,
      roughness: 0.25,
    })
  );
  const exhaustDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.95 }));

  // Shared geometries for wheels, brakes, trim, lights & details
  const tireGeo = track(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 24));
  tireGeo.rotateZ(Math.PI / 2);
  const tireSidewallGeo = track(new THREE.TorusGeometry(0.27, 0.055, 8, 22));
  tireSidewallGeo.rotateY(Math.PI / 2);
  const rimBarrelGeo = track(new THREE.CylinderGeometry(0.22, 0.22, 0.21, 18));
  rimBarrelGeo.rotateZ(Math.PI / 2);
  const rimLipGeo = track(new THREE.TorusGeometry(0.218, 0.016, 6, 22));
  rimLipGeo.rotateY(Math.PI / 2);
  const spokeGeo = track(new THREE.BoxGeometry(0.03, 0.19, 0.042));
  const rotorGeo = track(new THREE.CylinderGeometry(0.165, 0.165, 0.04, 16));
  rotorGeo.rotateZ(Math.PI / 2);
  const caliperGeo = track(new THREE.BoxGeometry(0.06, 0.12, 0.075));
  const hubCapGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.235, 12));
  hubCapGeo.rotateZ(Math.PI / 2);
  const wheelWellGeo = track(new THREE.CylinderGeometry(0.425, 0.425, 0.3, 18, 1, false, 0, Math.PI));
  wheelWellGeo.rotateZ(Math.PI / 2);

  const mirrorCapGeo = track(new THREE.BoxGeometry(0.21, 0.11, 0.14));
  const mirrorStalkGeo = track(new THREE.BoxGeometry(0.11, 0.045, 0.05));
  const handleGeo = track(new THREE.BoxGeometry(0.045, 0.032, 0.18));
  const emblemGeo = track(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 14));
  emblemGeo.rotateX(Math.PI / 2);
  const exhaustGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12));
  exhaustGeo.rotateX(Math.PI / 2);
  const exhaustHoleGeo = track(new THREE.CircleGeometry(0.042, 10));
  const sharkFinGeo = track(new THREE.ConeGeometry(0.055, 0.18, 4));
  const wiperGeo = track(new THREE.BoxGeometry(0.56, 0.018, 0.025));
  const seatBackGeo = track(new THREE.BoxGeometry(0.44, 0.42, 0.12));
  const dashGeo = track(new THREE.BoxGeometry(1.38, 0.22, 0.34));
  const roofRailGeo = track(new THREE.BoxGeometry(0.055, 0.055, 1.92));

  const headlightPodGeo = track(new THREE.BoxGeometry(0.38, 0.12, 0.1));
  const drlBarGeo = track(new THREE.BoxGeometry(0.4, 0.028, 0.11));
  const taillightPodGeo = track(new THREE.BoxGeometry(0.44, 0.11, 0.1));
  const lightBarGeo = track(new THREE.BoxGeometry(1.42, 0.042, 0.06));
  const pillarGeo = track(new THREE.BoxGeometry(0.05, 0.46, 0.07));
  const plateGeo = track(new THREE.PlaneGeometry(0.48, 0.12));
  const shadowGeo = track(new THREE.PlaneGeometry(2.55, 5.2));
  shadowGeo.rotateX(-Math.PI / 2);

  // Cache metallic clearcoat paint materials by color
  const paintCache = new Map<number, THREE.MeshPhysicalMaterial>();
  const getPaintMat = (hex: number) => {
    let m = paintCache.get(hex);
    if (!m) {
      m = track(
        new THREE.MeshPhysicalMaterial({
          color: hex,
          roughness: 0.18,
          metalness: 0.56,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
        })
      );
      paintCache.set(hex, m);
    }
    return m;
  };

  const caliperCache = new Map<number, THREE.MeshStandardMaterial>();
  const getCaliperMat = (hex: number) => {
    let m = caliperCache.get(hex);
    if (!m) {
      m = track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.32, metalness: 0.45 }));
      caliperCache.set(hex, m);
    }
    return m;
  };

  const plateCache = new Map<string, THREE.MeshStandardMaterial>();
  const getPlateMat = (text: string, isNy: boolean) => {
    const key = `${isNy ? 'NY' : 'FR'}_${text}`;
    let m = plateCache.get(key);
    if (!m) {
      const tex = makePlateTex(text, isNy);
      m = track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.15 }));
      plateCache.set(key, m);
    }
    return m;
  };

  let plateCounter = 0;

  return {
    build(kind, paintColorHex, opts) {
      const group = new THREE.Group();
      const shapeKey: 'sedan' | 'hatchback' | 'suv' =
        kind === 'suv' ? 'suv' : kind === 'hatchback' ? 'hatchback' : 'sedan';
      const isSuv = shapeKey === 'suv';
      const isHatch = shapeKey === 'hatchback';
      const halfW = isSuv ? 0.99 : isHatch ? 0.92 : 0.96;
      const frontZ = isSuv ? 2.34 : isHatch ? 2.12 : 2.4;
      const rearZ = isSuv ? -2.36 : isHatch ? -2.1 : -2.36;
      const wheelZ = isSuv ? 1.42 : isHatch ? 1.24 : 1.38;
      const wheelX = isSuv ? 0.91 : isHatch ? 0.85 : 0.88;
      const wheelY = isSuv ? 0.35 : 0.34;

      const paintMat = getPaintMat(paintColorHex);
      const caliperMat = getCaliperMat(opts?.caliperColor ?? 0xdc2626);
      const isNy = city === 'ny';
      plateCounter++;
      const plateText =
        opts?.plateText ??
        (isNy
          ? `NYC·${400 + ((plateCounter * 37) % 580)}`
          : `AB-${120 + ((plateCounter * 41) % 860)}-PA`);
      const plateMat = getPlateMat(plateText, isNy);

      // Soft radial contact shadow grounded cleanly above road
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.y = 0.018;
      group.add(shadow);

      // Sculpted lower clearcoat body shell
      const body = new THREE.Mesh(bodyGeos[shapeKey], paintMat);
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      // Interior cabin silhouette visible dimly behind tinted glass (dash + front & rear seats)
      const dash = new THREE.Mesh(dashGeo, interiorDarkMat);
      dash.position.set(0, isSuv ? 1.12 : 1.0, 0.52);
      const seatFL = new THREE.Mesh(seatBackGeo, interiorDarkMat);
      seatFL.position.set(-0.34, isSuv ? 1.15 : 1.03, 0.08);
      seatFL.rotation.x = -0.18;
      const seatFR = new THREE.Mesh(seatBackGeo, interiorDarkMat);
      seatFR.position.set(0.34, isSuv ? 1.15 : 1.03, 0.08);
      seatFR.rotation.x = -0.18;
      group.add(dash, seatFL, seatFR);

      // Tinted beveled greenhouse glass + sculpted painted roof cap above windows
      const glass = new THREE.Mesh(glassGeos[shapeKey], glassMat);
      const roofCap = new THREE.Mesh(roofGeos[shapeKey], paintMat);
      roofCap.castShadow = true;
      group.add(glass, roofCap);

      // Dark glossy B-pillars & window chrome beltline trim along both flanks
      const beltGeo = track(new THREE.BoxGeometry(0.028, 0.032, isHatch ? 2.18 : isSuv ? 2.68 : 2.55));
      [-1, 1].forEach((side) => {
        const bPillar = new THREE.Mesh(pillarGeo, trimBlackMat);
        bPillar.position.set(side * (halfW - 0.14), isSuv ? 1.3 : 1.15, -0.12);
        const belt = new THREE.Mesh(beltGeo, chromeMat);
        belt.position.set(side * (halfW - 0.045), isSuv ? 1.04 : 0.93, isSuv ? -0.45 : -0.18);
        group.add(bPillar, belt);

        // Aerodynamic side wing mirrors with amber repeater strip
        const stalk = new THREE.Mesh(mirrorStalkGeo, trimBlackMat);
        stalk.position.set(side * (halfW - 0.03), isSuv ? 1.06 : 0.96, 0.58);
        const cap = new THREE.Mesh(mirrorCapGeo, paintMat);
        cap.position.set(side * (halfW + 0.07), isSuv ? 1.09 : 0.99, 0.56);
        const blink = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.022, 0.03)), amberSignalMat);
        blink.position.set(side * (halfW + 0.09), isSuv ? 1.09 : 0.99, 0.635);
        group.add(stalk, cap, blink);

        // Front & rear chrome door handles
        [0.08, -0.82].forEach((hz) => {
          const handle = new THREE.Mesh(handleGeo, chromeMat);
          handle.position.set(side * (halfW + 0.005), isSuv ? 0.94 : 0.81, hz);
          group.add(handle);
        });

        // Subtle side rocker skirt panel
        const skirt = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.08, 0.1, isHatch ? 2.15 : 2.52)),
          trimBlackMat
        );
        skirt.position.set(side * (halfW - 0.07), 0.25, 0);
        group.add(skirt);

        // Optional NYC iconic yellow cab black-and-white checkerboard flank stripe
        if (kind === 'ny_taxi' || opts?.taxiChecker) {
          const checker = new THREE.Mesh(
            track(new THREE.PlaneGeometry(2.1, 0.12)),
            checkerMat
          );
          checker.position.set(side * (halfW + 0.008), 0.66, -0.1);
          checker.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
          group.add(checker);
        }
      });

      // Lower front splitter & honeycomb radiator grille with chrome surround + brand emblem
      const splitter = new THREE.Mesh(
        track(new THREE.BoxGeometry(halfW * 1.82, 0.08, 0.16)),
        trimBlackMat
      );
      splitter.position.set(0, 0.28, frontZ - 0.04);
      const grilleH = isSuv ? 0.34 : 0.24;
      const grilleW = isSuv ? 1.18 : 1.02;
      const grilleFrame = new THREE.Mesh(
        track(new THREE.BoxGeometry(grilleW + 0.08, grilleH + 0.06, 0.06)),
        chromeMat
      );
      grilleFrame.position.set(0, isSuv ? 0.68 : 0.56, frontZ - 0.06);
      const grilleMesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(grilleW, grilleH, 0.07)),
        grilleMat
      );
      grilleMesh.position.set(0, isSuv ? 0.68 : 0.56, frontZ - 0.052);
      const emblem = new THREE.Mesh(emblemGeo, chromeMat);
      emblem.position.set(0, isSuv ? 0.72 : 0.58, frontZ - 0.01);
      group.add(splitter, grilleFrame, grilleMesh, emblem);

      // Sculpted LED Projector Headlights + bright DRL strips
      [-halfW * 0.72, halfW * 0.72].forEach((lx) => {
        const hl = new THREE.Mesh(headlightPodGeo, headlightLensMat);
        hl.position.set(lx, isSuv ? 0.78 : 0.65, frontZ - 0.11);
        const drl = new THREE.Mesh(drlBarGeo, drlMat);
        drl.position.set(lx, isSuv ? 0.84 : 0.71, frontZ - 0.1);
        group.add(hl, drl);

        // Rear wrap-around LED taillight pods
        const tl = new THREE.Mesh(taillightPodGeo, taillightMat);
        tl.position.set(lx * 0.96, isSuv ? 0.92 : 0.77, rearZ + 0.07);
        group.add(tl);
      });

      // Sleek full-width rear LED signature light bar + lower rear diffuser + twin chrome exhaust tips
      const rearLightBar = new THREE.Mesh(lightBarGeo, taillightMat);
      rearLightBar.position.set(0, isSuv ? 0.92 : 0.77, rearZ + 0.045);
      const diffuser = new THREE.Mesh(
        track(new THREE.BoxGeometry(halfW * 1.72, 0.16, 0.18)),
        trimBlackMat
      );
      diffuser.position.set(0, 0.3, rearZ + 0.08);
      group.add(rearLightBar, diffuser);

      [-0.56, 0.56].forEach((ex) => {
        const tip = new THREE.Mesh(exhaustGeo, chromeMat);
        tip.position.set(ex, 0.29, rearZ + 0.01);
        const hole = new THREE.Mesh(exhaustHoleGeo, exhaustDarkMat);
        hole.position.set(ex, 0.29, rearZ - 0.075);
        hole.rotation.y = Math.PI;
        group.add(tip, hole);
      });

      // Front & rear recessed license plates
      const plateF = new THREE.Mesh(plateGeo, plateMat);
      plateF.position.set(0, 0.4, frontZ - 0.005);
      const plateR = new THREE.Mesh(plateGeo, plateMat);
      plateR.position.set(0, 0.54, rearZ - 0.005);
      plateR.rotation.y = Math.PI;
      group.add(plateF, plateR);

      // Windshield wipers + shark-fin roof antenna + optional SUV roof rails
      const wiperL = new THREE.Mesh(wiperGeo, trimBlackMat);
      wiperL.position.set(-0.28, isSuv ? 1.11 : 0.99, isHatch ? 0.92 : 1.04);
      wiperL.rotation.set(0.32, 0.12, -0.05);
      const wiperR = new THREE.Mesh(wiperGeo, trimBlackMat);
      wiperR.position.set(0.28, isSuv ? 1.11 : 0.99, isHatch ? 0.92 : 1.04);
      wiperR.rotation.set(0.32, 0.14, -0.05);
      const antenna = new THREE.Mesh(sharkFinGeo, paintMat);
      antenna.position.set(0, isSuv ? 1.74 : 1.53, isHatch ? -1.16 : -0.78);
      antenna.scale.set(0.75, 1, 1.5);
      group.add(wiperL, wiperR, antenna);

      if (isSuv) {
        [-0.58, 0.58].forEach((rx) => {
          const rail = new THREE.Mesh(roofRailGeo, alloyMat);
          rail.position.set(rx, 1.7, -0.62);
          group.add(rail);
        });
      }

      // Authentic city taxi roof signage
      if (kind === 'ny_taxi' || (opts?.roofSign && isNy)) {
        const sign = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.78, 0.24, 0.32)),
          nyTaxiSignMat
        );
        sign.position.set(0, 1.58, -0.18);
        group.add(sign);
      } else if (kind === 'paris_taxi' || (opts?.roofSign && !isNy)) {
        const signBase = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.68, 0.08, 0.2)),
          trimBlackMat
        );
        signBase.position.set(0, 1.49, -0.18);
        const sign = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.64, 0.18, 0.14)),
          parisTaxiSignMat
        );
        sign.position.set(0, 1.6, -0.18);
        group.add(signBase, sign);
      }

      // Recessed dark wheel arches + articulated 5-spoke star alloy wheels + brake rotors & calipers
      const wheels: THREE.Group[] = [];
      (
        [
          [-wheelX, wheelY, wheelZ],
          [wheelX, wheelY, wheelZ],
          [-wheelX, wheelY, -wheelZ],
          [wheelX, wheelY, -wheelZ],
        ] as [number, number, number][]
      ).forEach(([wx, wy, wz]) => {
        const sideSign = wx < 0 ? -1 : 1;
        const arch = new THREE.Mesh(wheelWellGeo, trimBlackMat);
        arch.position.set(wx * 0.94, wy + 0.05, wz);
        group.add(arch);

        // Brake caliper mounted stationary inside the wheel housing
        const caliper = new THREE.Mesh(caliperGeo, caliperMat);
        caliper.position.set(wx + sideSign * 0.035, wy + 0.06, wz - 0.1);
        group.add(caliper);

        const wg = new THREE.Group();
        wg.position.set(wx, wy, wz);
        if (isSuv) wg.scale.setScalar(1.06);

        const tire = new THREE.Mesh(tireGeo, tireMat);
        const sidewallOut = new THREE.Mesh(tireSidewallGeo, tireMat);
        sidewallOut.position.x = sideSign * 0.095;
        const barrel = new THREE.Mesh(rimBarrelGeo, alloyMat);
        const lip = new THREE.Mesh(rimLipGeo, chromeMat);
        lip.position.x = sideSign * 0.11;
        const rotor = new THREE.Mesh(rotorGeo, brakeRotorMat);
        rotor.position.x = sideSign * 0.025;
        const hub = new THREE.Mesh(hubCapGeo, chromeMat);
        wg.add(tire, sidewallOut, barrel, lip, rotor, hub);

        // 5-spoke star alloy pattern
        for (let sp = 0; sp < 5; sp++) {
          const ang = (sp / 5) * Math.PI * 2;
          const spoke = new THREE.Mesh(spokeGeo, alloyMat);
          spoke.position.set(sideSign * 0.1, Math.cos(ang) * 0.09, Math.sin(ang) * 0.09);
          spoke.rotation.x = ang;
          wg.add(spoke);
        }

        group.add(wg);
        wheels.push(wg);
      });

      return { group, wheels };
    },
  };
}
