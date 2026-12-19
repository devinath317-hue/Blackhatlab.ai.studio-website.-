import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, FastForward, Compass, Shield, Sparkles, Orbit } from 'lucide-react';

interface FourDSpaceIntroProps {
  onComplete: () => void;
}

export function FourDSpaceIntro({ onComplete }: FourDSpaceIntroProps) {
  const TOTAL_DURATION_MS = 6000; // 6 seconds
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isAudioActive, setIsAudioActive] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthNodesRef = useRef<{ osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode } | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Sound generator using Web Audio API for futuristic warp drive rumble
  const toggleAudio = () => {
    try {
      if (!isAudioActive) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContextClass();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(55, ctx.currentTime); // Low A

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(110, ctx.currentTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(280, ctx.currentTime);

        gain.gain.setValueAtTime(0.01, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 1.5);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc1.start();
        osc2.start();

        synthNodesRef.current = { osc1, osc2, gain };
        setIsAudioActive(true);
      } else {
        if (synthNodesRef.current) {
          try {
            synthNodesRef.current.osc1.stop();
            synthNodesRef.current.osc2.stop();
          } catch (e) {
            // ignore
          }
          synthNodesRef.current = null;
        }
        setIsAudioActive(false);
      }
    } catch (e) {
      console.warn("Web Audio not supported or blocked:", e);
    }
  };

  const stopAudio = () => {
    if (synthNodesRef.current) {
      try {
        synthNodesRef.current.gain.gain.exponentialRampToValueAtTime(0.0001, (audioCtxRef.current?.currentTime || 0) + 0.3);
        setTimeout(() => {
          synthNodesRef.current?.osc1.stop();
          synthNodesRef.current?.osc2.stop();
          synthNodesRef.current = null;
        }, 300);
      } catch (e) {
        // ignore
      }
    }
  };

  const handleFinish = () => {
    setIsExiting(true);
    stopAudio();
    setTimeout(() => {
      onComplete();
    }, 450); // allow warp flash exit animation
  };

  // Keyboard shortcut: ESC to skip
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Space') {
        handleFinish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 4D Tesseract & Relativistic Warp Starfield Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // 4D Tesseract (16 vertices in 4D space {-1, 1}^4)
    const tesseractVertices: number[][] = [];
    for (let i = 0; i < 16; i++) {
      tesseractVertices.push([
        (i & 1 ? 1 : -1),
        (i & 2 ? 1 : -1),
        (i & 4 ? 1 : -1),
        (i & 8 ? 1 : -1),
      ]);
    }

    // 32 edges connecting vertices that differ by exactly 1 bit
    const tesseractEdges: [number, number][] = [];
    for (let i = 0; i < 16; i++) {
      for (let j = i + 1; j < 16; j++) {
        const diff = i ^ j;
        if (diff === 1 || diff === 2 || diff === 4 || diff === 8) {
          tesseractEdges.push([i, j]);
        }
      }
    }

    // Relativistic Hyperspace Stars (3D + W velocity)
    const STAR_COUNT = 320;
    const stars: { x: number; y: number; z: number; w: number; pz: number; size: number; hue: number }[] = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: (Math.random() - 0.5) * 2000,
        y: (Math.random() - 0.5) * 2000,
        z: Math.random() * 1500 + 100,
        w: Math.random() * Math.PI * 2,
        pz: 1600,
        size: Math.random() * 2 + 1,
        hue: Math.random() > 0.6 ? 185 : (Math.random() > 0.5 ? 290 : 210), // Cyan, Magenta, Deep Blue
      });
    }

    let angleXW = 0;
    let angleYW = 0;
    let angleZW = 0;
    let angleXY = 0;

    const render = (now: number) => {
      if (!startTimeRef.current) startTimeRef.current = now;
      const elapsed = now - startTimeRef.current;
      setElapsedMs(Math.min(TOTAL_DURATION_MS, elapsed));

      if (elapsed >= TOTAL_DURATION_MS) {
        handleFinish();
        return;
      }

      const progress = elapsed / TOTAL_DURATION_MS; // 0.0 to 1.0
      const warpSpeed = 12 + Math.pow(progress, 2.2) * 65; // exponential warp acceleration

      // Clear with slight trailing alpha for relativistic light streaking
      ctx.fillStyle = 'rgba(2, 6, 18, 0.45)';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // 1. Draw Relativistic Warp Starfield
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        star.pz = star.z;
        star.z -= warpSpeed;

        // 4D spatial rotation of stars
        star.w += 0.015;
        const wOffset = Math.sin(star.w) * 1.5;

        if (star.z <= 10) {
          star.z = 1500;
          star.pz = 1500;
          star.x = (Math.random() - 0.5) * 2200;
          star.y = (Math.random() - 0.5) * 2200;
        }

        const k = 450 / star.z;
        const px_k = 450 / star.pz;

        const sx = star.x * k + cx;
        const sy = (star.y + wOffset) * k + cy;

        const prevX = star.x * px_k + cx;
        const prevY = (star.y + wOffset) * px_k + cy;

        if (sx >= 0 && sx <= width && sy >= 0 && sy <= height) {
          const alpha = Math.min(1, (1500 - star.z) / 900);
          const streakWidth = Math.max(1, star.size * (1 - star.z / 1500) * 1.6);

          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = `hsla(${star.hue}, 95%, 70%, ${alpha * 0.85})`;
          ctx.lineWidth = streakWidth;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Star head spark
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.8, streakWidth * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Rotate & Project 4D Tesseract (Hypercube)
      angleXW += 0.018;
      angleYW += 0.014;
      angleZW += 0.012;
      angleXY += 0.008;

      const scale4D = 180 + Math.sin(elapsed * 0.003) * 25 + progress * 60;
      const distance4D = 2.4; // 4D camera distance

      const projected3D: { x: number; y: number; z: number }[] = [];

      for (let v of tesseractVertices) {
        let x = v[0];
        let y = v[1];
        let z = v[2];
        let w = v[3];

        // 4D Rotation in XW plane
        let cos = Math.cos(angleXW);
        let sin = Math.sin(angleXW);
        let x1 = x * cos - w * sin;
        let w1 = x * sin + w * cos;

        // 4D Rotation in YW plane
        cos = Math.cos(angleYW);
        sin = Math.sin(angleYW);
        let y1 = y * cos - w1 * sin;
        let w2 = y * sin + w1 * cos;

        // 4D Rotation in ZW plane
        cos = Math.cos(angleZW);
        sin = Math.sin(angleZW);
        let z1 = z * cos - w2 * sin;
        let w3 = z * sin + w2 * cos;

        // 3D Rotation in XY plane for aesthetic roll
        cos = Math.cos(angleXY);
        sin = Math.sin(angleXY);
        let x2 = x1 * cos - y1 * sin;
        let y2 = x1 * sin + y1 * cos;

        // Stereographic / Perspective projection from 4D to 3D
        const wFactor = 1 / (distance4D - w3);
        const p3x = x2 * wFactor * scale4D;
        const p3y = y2 * wFactor * scale4D;
        const p3z = z1 * wFactor * scale4D;

        projected3D.push({ x: p3x, y: p3y, z: p3z });
      }

      // Perspective projection from 3D to 2D screen
      const projected2D: { x: number; y: number; scale: number }[] = [];
      const camDist3D = 350;

      for (let p of projected3D) {
        const factor = camDist3D / (camDist3D + p.z);
        const x2d = p.x * factor + cx;
        const y2d = p.y * factor + cy;
        projected2D.push({ x: x2d, y: y2d, scale: factor });
      }

      // Draw Tesseract 4D Edges
      ctx.save();
      for (let edge of tesseractEdges) {
        const p1 = projected2D[edge[0]];
        const p2 = projected2D[edge[1]];

        const avgScale = (p1.scale + p2.scale) / 2;
        const edgeAlpha = Math.min(0.9, Math.max(0.15, avgScale * 0.7));

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);

        // Gradient line from cyan to neon magenta
        const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
        grad.addColorStop(0, `rgba(0, 243, 255, ${edgeAlpha})`);
        grad.addColorStop(1, `rgba(255, 0, 128, ${edgeAlpha})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(1, avgScale * 2.2);
        ctx.shadowColor = 'rgba(0, 243, 255, 0.6)';
        ctx.shadowBlur = 8;
        ctx.stroke();
      }

      // Draw 4D Nodes (Vertices)
      for (let i = 0; i < projected2D.length; i++) {
        const p = projected2D[i];
        const isInnerNode = i >= 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(2, p.scale * 4.5), 0, Math.PI * 2);
        ctx.fillStyle = isInnerNode ? '#ff0080' : '#00f3ff';
        ctx.shadowColor = isInnerNode ? '#ff0080' : '#00f3ff';
        ctx.shadowBlur = 12;
        ctx.fill();
      }
      ctx.restore();

      // 3. Central Gravitational Event Horizon / Quantum Vortex Rings
      ctx.save();
      const ringCount = 4;
      for (let r = 1; r <= ringCount; r++) {
        const radius = (r * 75 + (now * 0.06) % 75) * (0.8 + progress * 0.6);
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius, radius * 0.45, (now * 0.0004 * r), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 243, 255, ${0.12 - (r * 0.02)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      stopAudio();
    };
  }, []);

  const progressRatio = Math.min(1, elapsedMs / TOTAL_DURATION_MS);
  const secondsRemaining = Math.max(0, (TOTAL_DURATION_MS - elapsedMs) / 1000).toFixed(2);
  const warpVelocity = (4.2 + Math.pow(progressRatio, 1.8) * 5.78).toFixed(2);

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-[#020612] flex flex-col justify-between select-none overflow-hidden transition-all duration-500 ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* 4D Space Video Layer (NASA Gravitational Spacetime / Cosmic Nebula) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-60 mix-blend-screen">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          onCanPlay={() => setVideoLoaded(true)}
          className="w-full h-full object-cover filter contrast-125 brightness-110"
        >
          <source
            src="https://images-assets.nasa.gov/video/GSFC_20181002_SMBH_m13043_Simulation/GSFC_20181002_SMBH_m13043_Simulation~mobile.mp4"
            type="video/mp4"
          />
          <source
            src="https://images-assets.nasa.gov/video/JPL-20221122-SOLSYSf-0001-Orion%20Dust%20and%20Death/JPL-20221122-SOLSYSf-0001-Orion%20Dust%20and%20Death~mobile.mp4"
            type="video/mp4"
          />
        </video>
        {/* Deep space color gradient blending */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#020612] via-transparent to-[#020612]/80 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,#020612_95%)] pointer-events-none" />
      </div>

      {/* 4D Tesseract & Relativistic Warp Starfield Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-10 pointer-events-none" />

      {/* Flash overlay when 6 seconds expire */}
      {isExiting && (
        <div className="absolute inset-0 z-40 bg-cyan-300 animate-out fade-out duration-500 pointer-events-none" />
      )}

      {/* Futuristic HUD Header */}
      <header className="relative z-20 p-4 md:p-6 flex items-center justify-between text-white/90">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(0,243,255,0.4)]">
            <Orbit className="w-6 h-6 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs md:text-sm font-black tracking-widest text-cyan-300 uppercase">
                4D SUBSPACE TRANSIT PROTOCOL
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 border border-pink-500/40 font-bold animate-pulse">
                WARP {warpVelocity}c
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 tracking-wider">
              QUANTUM TESSERACT ROTATION [X: +1.409 | Y: -0.892 | Z: +8.411 | W: +3.141]
            </p>
          </div>
        </div>

        {/* Action Controls: Audio Synth & Skip Transit */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <button
            onClick={toggleAudio}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${
              isAudioActive
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(0,243,255,0.3)]'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
            title="Toggle Warp Engine Audio Synthesizer"
          >
            {isAudioActive ? <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline font-bold">{isAudioActive ? 'AUDIO: ON' : 'AUDIO: OFF'}</span>
          </button>

          <button
            onClick={handleFinish}
            className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-cyan-500/20 border border-white/20 hover:border-cyan-400 text-white font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 group"
          >
            <span>SKIP TRANSIT</span>
            <FastForward className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-0.5 transition-transform" />
            <span className="text-[10px] text-slate-400 hidden sm:inline">[ESC]</span>
          </button>
        </div>
      </header>

      {/* Central Telemetry & 6-Second Digital Countdown Display */}
      <div className="relative z-20 flex flex-col items-center justify-center text-center px-4 py-8 pointer-events-none">
        {/* Dimensional Crosshair */}
        <div className="relative mb-3">
          <div className="w-28 h-28 md:w-36 md:h-36 rounded-full border border-cyan-500/30 flex items-center justify-center relative animate-pulse">
            <div className="absolute inset-0 rounded-full border-t-2 border-cyan-400 animate-spin" style={{ animationDuration: '3s' }} />
            <div className="absolute inset-2 rounded-full border-b-2 border-pink-500 animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }} />
            <div className="w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_12px_#00f3ff]" />
            
            {/* Center Time Counter */}
            <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
              <span className="text-2xl md:text-3xl font-black text-white tracking-tight drop-shadow-[0_0_10px_rgba(0,243,255,0.8)]">
                {secondsRemaining}s
              </span>
              <span className="text-[9px] text-cyan-300 tracking-widest uppercase font-semibold">
                WARP EXIT
              </span>
            </div>
          </div>
        </div>

        <h1 className="text-xl md:text-3xl font-extrabold tracking-widest text-white uppercase font-mono mb-2 drop-shadow-[0_0_15px_rgba(0,243,255,0.6)]">
          TRANSITING 4D SPACETIME HYPERSPACE
        </h1>

        <p className="text-xs md:text-sm font-mono text-cyan-300/80 max-w-lg mx-auto tracking-wide mb-1">
          Locking coordinates to Blackhat.io Offensive Cyber Command & Planetary Grid...
        </p>

        <div className="flex items-center gap-4 text-[10px] md:text-xs font-mono text-slate-400 mt-2">
          <span>COSMIC TIME DILATION: <strong className="text-white">Δt = 6.00s</strong></span>
          <span className="text-slate-600">•</span>
          <span>ENTANGLEMENT: <strong className="text-emerald-400">100% SYNCHRONIZED</strong></span>
        </div>
      </div>

      {/* Bottom Mission Transit Progress Bar & Destination Status */}
      <footer className="relative z-20 p-4 md:p-6 space-y-3 bg-gradient-to-t from-[#020612] via-[#020612]/90 to-transparent">
        <div className="max-w-3xl mx-auto w-full space-y-2">
          <div className="flex items-center justify-between font-mono text-xs">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span className="text-slate-300 uppercase tracking-wider font-semibold">
                DESTINATION: BLACKHAT.IO // LEVEL 1 RECON COMMAND
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-cyan-400 font-bold">{Math.round(progressRatio * 100)}%</span>
              <span className="text-slate-500 font-mono text-[11px]">INITIALIZED</span>
            </div>
          </div>

          {/* 6-Second Linear Progress Bar */}
          <div className="w-full bg-slate-900/80 h-2.5 rounded-full overflow-hidden border border-cyan-500/30 p-0.5 shadow-[0_0_10px_rgba(0,243,255,0.2)]">
            <div
              className="bg-gradient-to-r from-cyan-500 via-teal-400 to-pink-500 h-full rounded-full transition-all duration-75 shadow-[0_0_12px_rgba(0,243,255,0.8)]"
              style={{ width: `${progressRatio * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span>TRANSIT ENGINE: 4D RELATIVISTIC TESSERACT</span>
            <span className="text-cyan-400/90 font-bold">WEBSITE LOADS IN {secondsRemaining}s</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
