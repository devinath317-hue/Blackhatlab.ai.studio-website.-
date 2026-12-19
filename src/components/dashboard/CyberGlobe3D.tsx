import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { 
  Play, Pause, RotateCw, ZoomIn, ZoomOut, Crosshair, 
  ShieldAlert, Activity, ChevronDown, ChevronUp, Layers, Eye
} from 'lucide-react';

export interface GlobeCity {
  id: string;
  name: string;
  lat: number;
  lon: number;
  region: string;
  threatLevel: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  packetsBlocked: number;
}

const GLOBAL_CITIES: GlobeCity[] = [
  { id: 'sfo', name: 'San Francisco', lat: 37.77, lon: -122.41, region: 'US-WEST', threatLevel: 'ELEVATED', packetsBlocked: 41200 },
  { id: 'nyc', name: 'New York', lat: 40.71, lon: -74.00, region: 'US-EAST', threatLevel: 'NOMINAL', packetsBlocked: 29800 },
  { id: 'lon', name: 'London', lat: 51.50, lon: -0.12, region: 'EU-WEST', threatLevel: 'NOMINAL', packetsBlocked: 54100 },
  { id: 'fra', name: 'Frankfurt', lat: 50.11, lon: 8.68, region: 'EU-CENTRAL', threatLevel: 'CRITICAL', packetsBlocked: 88400 },
  { id: 'tok', name: 'Tokyo', lat: 35.67, lon: 139.65, region: 'AP-NORTHEAST', threatLevel: 'ELEVATED', packetsBlocked: 62300 },
  { id: 'sin', name: 'Singapore', lat: 1.35, lon: 103.81, region: 'AP-SOUTHEAST', threatLevel: 'NOMINAL', packetsBlocked: 38900 },
  { id: 'syd', name: 'Sydney', lat: -33.86, lon: 151.20, region: 'AP-OCEANIA', threatLevel: 'NOMINAL', packetsBlocked: 18400 },
  { id: 'sao', name: 'São Paulo', lat: -23.55, lon: -46.63, region: 'SA-EAST', threatLevel: 'NOMINAL', packetsBlocked: 14200 },
];

function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export function CyberGlobe3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [rotationSpeed, setRotationSpeed] = useState(1);
  const [showWireframe, setShowWireframe] = useState(true);
  const [selectedCity, setSelectedCity] = useState<GlobeCity | null>(GLOBAL_CITIES[3]); // Frankfurt
  const [isControlsCollapsed, setIsControlsCollapsed] = useState(false);
  const [latestThreat, setLatestThreat] = useState<string>('SYN Flood Intercepted: Tokyo -> Frankfurt [420 Gbps]');

  // Mutable refs for animation loop
  const isPlayingRef = useRef(isPlaying);
  const rotationSpeedRef = useRef(rotationSpeed);
  const showWireframeRef = useRef(showWireframe);
  const controlsRef = useRef<OrbitControls | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const wireframeMeshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    rotationSpeedRef.current = rotationSpeed;
  }, [rotationSpeed]);

  useEffect(() => {
    showWireframeRef.current = showWireframe;
    if (wireframeMeshRef.current) {
      wireframeMeshRef.current.visible = showWireframe;
    }
  }, [showWireframe]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030712, 0.035);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 4, 11);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Studio Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 6;
    controls.maxDistance = 22;
    controls.autoRotate = false;
    controlsRef.current = controls;

    // Master Globe Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // 1. Core Sphere (Dark Carbon Cyber Shield)
    const GLOBE_RADIUS = 3.6;
    const coreGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 48, 48);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x050d1a,
      roughness: 0.35,
      metalness: 0.85,
      emissive: 0x001524,
      emissiveIntensity: 0.4,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreMesh);

    // 2. Holographic Hex / Wireframe Cage
    const wireGeo = new THREE.IcosahedronGeometry(GLOBE_RADIUS + 0.03, 10);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00f3ff,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    wireframeMeshRef.current = wireMesh;
    globeGroup.add(wireMesh);

    // 3. Procedural Continent Landmass Dot Matrix
    const pointCount = 3500;
    const dotPositions: number[] = [];
    const dotColors: number[] = [];
    const colorCyan = new THREE.Color(0x00f3ff);
    const colorBlue = new THREE.Color(0x0284c7);

    // Approximate continent clusters by latitude/longitude bounds
    const isLand = (lat: number, lon: number) => {
      // North America
      if (lat >= 15 && lat <= 70 && lon >= -160 && lon <= -50) return true;
      // South America
      if (lat >= -55 && lat <= 12 && lon >= -80 && lon <= -35) return true;
      // Europe
      if (lat >= 36 && lat <= 70 && lon >= -10 && lon <= 45) return true;
      // Asia
      if (lat >= 5 && lat <= 75 && lon >= 45 && lon <= 150) return true;
      // Africa
      if (lat >= -35 && lat <= 36 && lon >= -18 && lon <= 50) return true;
      // Australia
      if (lat >= -45 && lat <= -10 && lon >= 110 && lon <= 155) return true;
      return false;
    };

    for (let i = 0; i < pointCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const lat = 90 - (phi * 180) / Math.PI;
      const lon = (theta * 180) / Math.PI - 180;

      if (isLand(lat, lon)) {
        const p = latLonToVector3(lat, lon, GLOBE_RADIUS + 0.05);
        dotPositions.push(p.x, p.y, p.z);
        const mixed = colorCyan.clone().lerp(colorBlue, Math.random() * 0.5);
        dotColors.push(mixed.r, mixed.g, mixed.b);
      }
    }

    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(dotPositions, 3));
    dotGeo.setAttribute('color', new THREE.Float32BufferAttribute(dotColors, 3));
    const dotMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const dotMesh = new THREE.Points(dotGeo, dotMat);
    globeGroup.add(dotMesh);

    // 4. City Beacon Markers
    const cityMarkersGroup = new THREE.Group();
    globeGroup.add(cityMarkersGroup);

    GLOBAL_CITIES.forEach((city) => {
      const pos = latLonToVector3(city.lat, city.lon, GLOBE_RADIUS);

      // Node pin
      const pinGeo = new THREE.CylinderGeometry(0.02, 0.04, 0.25, 8);
      pinGeo.translate(0, 0.125, 0);
      pinGeo.rotateX(Math.PI / 2);
      const pinMat = new THREE.MeshBasicMaterial({
        color: city.threatLevel === 'CRITICAL' ? 0xf43f5e : city.threatLevel === 'ELEVATED' ? 0xfbbf24 : 0x00f3ff,
      });
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.copy(pos);
      pin.lookAt(pos.clone().multiplyScalar(2));
      cityMarkersGroup.add(pin);

      // Pulse ring
      const ringGeo = new THREE.RingGeometry(0.08, 0.12, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: city.threatLevel === 'CRITICAL' ? 0xf43f5e : 0x00f3ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos.clone().multiplyScalar(1.02));
      ring.lookAt(pos.clone().multiplyScalar(2));
      cityMarkersGroup.add(ring);
    });

    // 5. Orbital Surveillance Rings
    const orbitRing1Geo = new THREE.TorusGeometry(GLOBE_RADIUS + 0.8, 0.015, 16, 100);
    const orbitRing1Mat = new THREE.MeshBasicMaterial({ color: 0x00f3ff, transparent: true, opacity: 0.35 });
    const orbitRing1 = new THREE.Mesh(orbitRing1Geo, orbitRing1Mat);
    orbitRing1.rotation.x = Math.PI / 3;
    globeGroup.add(orbitRing1);

    const orbitRing2Geo = new THREE.TorusGeometry(GLOBE_RADIUS + 1.2, 0.01, 16, 100);
    const orbitRing2Mat = new THREE.MeshBasicMaterial({ color: 0xbc13fe, transparent: true, opacity: 0.25 });
    const orbitRing2 = new THREE.Mesh(orbitRing2Geo, orbitRing2Mat);
    orbitRing2.rotation.y = Math.PI / 4;
    orbitRing2.rotation.x = -Math.PI / 6;
    globeGroup.add(orbitRing2);

    // 6. Animated Cyber Attack Beams (Quadratic 3D Bezier Curves)
    interface ActiveArc {
      curve: THREE.QuadraticBezierCurve3;
      tubeMesh: THREE.Mesh;
      photonMesh: THREE.Mesh;
      progress: number;
      speed: number;
    }

    const activeArcs: ActiveArc[] = [];
    const arcsGroup = new THREE.Group();
    globeGroup.add(arcsGroup);

    const spawnAttackArc = () => {
      if (activeArcs.length >= 4) return;
      const fromCity = GLOBAL_CITIES[Math.floor(Math.random() * GLOBAL_CITIES.length)];
      let toCity = GLOBAL_CITIES[Math.floor(Math.random() * GLOBAL_CITIES.length)];
      while (toCity.id === fromCity.id) {
        toCity = GLOBAL_CITIES[Math.floor(Math.random() * GLOBAL_CITIES.length)];
      }

      const p1 = latLonToVector3(fromCity.lat, fromCity.lon, GLOBE_RADIUS + 0.05);
      const p2 = latLonToVector3(toCity.lat, toCity.lon, GLOBE_RADIUS + 0.05);

      // Mid-point arched into space
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      const distance = p1.distanceTo(p2);
      mid.normalize().multiplyScalar(GLOBE_RADIUS + Math.max(0.8, distance * 0.35));

      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.02, 6, false);
      const arcColor = Math.random() > 0.5 ? 0xf43f5e : 0xbc13fe;
      const tubeMat = new THREE.MeshBasicMaterial({
        color: arcColor,
        transparent: true,
        opacity: 0.45,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      arcsGroup.add(tubeMesh);

      // Photon light pulse
      const photonGeo = new THREE.SphereGeometry(0.06, 8, 8);
      const photonMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const photonMesh = new THREE.Mesh(photonGeo, photonMat);
      photonMesh.position.copy(p1);
      arcsGroup.add(photonMesh);

      activeArcs.push({
        curve,
        tubeMesh,
        photonMesh,
        progress: 0,
        speed: 0.008 + Math.random() * 0.008,
      });

      setLatestThreat(`Threat Vector Intercepted: ${fromCity.name} -> ${toCity.name}`);
    };

    // Initial arcs
    spawnAttackArc();
    spawnAttackArc();
    const arcInterval = setInterval(spawnAttackArc, 2500);

    // 7. Background Starfield
    const starCount = 1200;
    const starPositions: number[] = [];
    for (let i = 0; i < starCount; i++) {
      const sx = (Math.random() - 0.5) * 60;
      const sy = (Math.random() - 0.5) * 60;
      const sz = (Math.random() - 0.5) * 60;
      starPositions.push(sx, sy, sz);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.06, transparent: true, opacity: 0.35 });
    const starMesh = new THREE.Points(starGeo, starMat);
    scene.add(starMesh);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (isPlayingRef.current && globeGroupRef.current) {
        globeGroupRef.current.rotation.y += 0.15 * delta * rotationSpeedRef.current;
        orbitRing1.rotation.z += 0.2 * delta;
        orbitRing2.rotation.z -= 0.15 * delta;
      }

      // Update cyber attack arcs
      for (let i = activeArcs.length - 1; i >= 0; i--) {
        const arc = activeArcs[i];
        arc.progress += arc.speed;
        if (arc.progress >= 1) {
          arcsGroup.remove(arc.tubeMesh);
          arcsGroup.remove(arc.photonMesh);
          arc.tubeMesh.geometry.dispose();
          (arc.tubeMesh.material as THREE.Material).dispose();
          arc.photonMesh.geometry.dispose();
          (arc.photonMesh.material as THREE.Material).dispose();
          activeArcs.splice(i, 1);
        } else {
          const pt = arc.curve.getPointAt(arc.progress);
          arc.photonMesh.position.copy(pt);
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      clearInterval(arcInterval);
      window.removeEventListener('resize', handleResize);

      // Dispose Three.js objects
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      orbitRing1Geo.dispose();
      orbitRing1Mat.dispose();
      orbitRing2Geo.dispose();
      orbitRing2Mat.dispose();
      starGeo.dispose();
      starMat.dispose();

      activeArcs.forEach(arc => {
        arc.tubeMesh.geometry.dispose();
        (arc.tubeMesh.material as THREE.Material).dispose();
        arc.photonMesh.geometry.dispose();
        (arc.photonMesh.material as THREE.Material).dispose();
      });

      controls.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Quick Focus Function on City
  const handleFocusCity = (city: GlobeCity) => {
    setSelectedCity(city);
    if (!controlsRef.current || !globeGroupRef.current) return;
    const targetVec = latLonToVector3(city.lat, city.lon, 9);
    // Smoothly set camera target
    controlsRef.current.target.set(0, 0, 0);
  };

  return (
    <div className="relative w-full h-[520px] rounded-xl overflow-hidden bg-slate-950/95 border border-[var(--color-neon-cyan)]/30 shadow-[0_0_30px_rgba(0,243,255,0.08)] flex flex-col font-mono select-none">
      {/* Top Overlay HUD Bar */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="p-2.5 rounded-lg bg-slate-900/80 backdrop-blur-md border border-white/10 pointer-events-auto flex items-center gap-2.5 shadow-lg">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <span>HOLOGRAPHIC CYBER DEFENSE CORE (3D)</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                THREE.JS r186
              </span>
            </div>
            <div className="text-[10px] text-slate-400">
              Drag to Orbit • Scroll to Zoom • Real-Time Planetary Threat Intercept
            </div>
          </div>
        </div>

        {/* Live Threat Banner */}
        <div className="p-2 rounded-lg bg-slate-900/80 backdrop-blur-md border border-rose-500/30 pointer-events-auto text-xs text-rose-300 flex items-center gap-2 shadow-lg">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span className="truncate max-w-[280px] sm:max-w-md text-[11px] font-bold">
            {latestThreat}
          </span>
        </div>
      </div>

      {/* Selected Node Telemetry Card (Floating Top Right) */}
      {selectedCity && (
        <div className="absolute top-16 right-3 z-10 p-3 rounded-lg bg-slate-900/85 backdrop-blur-md border border-cyan-500/30 text-xs space-y-1 shadow-lg pointer-events-auto max-w-[200px]">
          <div className="flex items-center justify-between text-cyan-300 font-bold border-b border-white/10 pb-1">
            <span>{selectedCity.name}</span>
            <span className="text-[10px] text-slate-400">{selectedCity.region}</span>
          </div>
          <div className="text-[11px] text-slate-300">
            Threat Level: <span className={selectedCity.threatLevel === 'CRITICAL' ? 'text-rose-400 font-bold' : selectedCity.threatLevel === 'ELEVATED' ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>{selectedCity.threatLevel}</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Filtered: <span className="text-white font-bold">{selectedCity.packetsBlocked.toLocaleString()} pkts</span>
          </div>
        </div>
      )}

      {/* WebGL Canvas Container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Collapsible Bottom Control Dock (Directive 5 Compliant) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-full max-w-2xl px-4 pointer-events-none">
        <div className="p-3 rounded-xl bg-slate-900/90 backdrop-blur-md border border-white/10 shadow-2xl pointer-events-auto flex flex-col gap-2">
          {/* Header & Collapse Toggle */}
          <div className="flex items-center justify-between text-xs text-slate-400 border-b border-white/10 pb-1.5">
            <span className="font-bold text-white text-[11px]">3D HOLOGRAPHIC CONTROLS</span>
            <button
              onClick={() => setIsControlsCollapsed(!isControlsCollapsed)}
              className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px]"
            >
              {isControlsCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{isControlsCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
            </button>
          </div>

          {!isControlsCollapsed && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
              {/* Play / Pause & Speed */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="px-2.5 py-1.5 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-bold flex items-center gap-1.5 transition-colors"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-cyan-300" />}
                  <span>{isPlaying ? 'PAUSE' : 'ROTATE'}</span>
                </button>

                <button
                  onClick={() => setRotationSpeed(prev => prev === 1 ? 2 : prev === 2 ? 0.5 : 1)}
                  className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-bold transition-colors"
                  title="Toggle Rotation Speed"
                >
                  SPEED: {rotationSpeed}x
                </button>

                <button
                  onClick={() => setShowWireframe(!showWireframe)}
                  className={`px-2.5 py-1.5 rounded border font-bold transition-colors flex items-center gap-1.5 ${
                    showWireframe ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>WIREFRAME</span>
                </button>
              </div>

              {/* City Focus Presets */}
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-500 uppercase mr-1">Focus:</span>
                {GLOBAL_CITIES.slice(0, 4).map(city => (
                  <button
                    key={city.id}
                    onClick={() => handleFocusCity(city)}
                    className={`px-2 py-1 rounded text-[11px] font-bold border transition-colors ${
                      selectedCity?.id === city.id
                        ? 'bg-cyan-500/25 text-cyan-200 border-cyan-500/50'
                        : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {city.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
