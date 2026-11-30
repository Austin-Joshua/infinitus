'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useReducedMotion } from 'framer-motion';
import { playAttractorSwitch, playClick } from '@/lib/soundEffects';

/** Precomputed Discrete Fourier Transform of the Lemniscate of Bernoulli: (x² + y²)² = a²(x² - y²) */
function computeLemniscateDFT(numSamples = 256, scale = 110) {
  const points = [];
  for (let i = 0; i < numSamples; i++) {
    const t = (i / numSamples) * Math.PI * 2;
    const s = Math.sin(t);
    const c = Math.cos(t);
    const d = 1 + s * s;
    points.push({
      x: (scale * c) / d,
      y: (scale * s * c) / d,
      // 3D non-planar spatial ribbon coordinate
      z: 28 * Math.sin(2 * t) * Math.cos(t),
    });
  }

  const dft = [];
  for (let k = 0; k < numSamples; k++) {
    let re = 0;
    let im = 0;
    for (let n = 0; n < numSamples; n++) {
      const phi = (2 * Math.PI * k * n) / numSamples;
      re += points[n].x * Math.cos(phi) + points[n].y * Math.sin(phi);
      im += points[n].y * Math.cos(phi) - points[n].x * Math.sin(phi);
    }
    re /= numSamples;
    im /= numSamples;
    const freq = k > numSamples / 2 ? k - numSamples : k;
    const amp = Math.hypot(re, im);
    const phase = Math.atan2(im, re);
    dft.push({ freq, amp, phase });
  }

  return dft.filter((e) => e.amp > 0.4).sort((a, b) => b.amp - a.amp);
}

const MODES = [
  {
    id: 'fourier',
    name: 'Fourier (∞)',
    tag: 'Harmonic Analysis',
    formula: 'f(t) = ∑ Cₖ · e^{i k ω t} · Tracing Lemniscate (∞)',
    desc: 'Harmonic epicycles & 3D quantum stardust synthesizing Lemniscate of Bernoulli',
    canonicalRot: { rotX: 0.28, rotY: -0.18 },
  },
  {
    id: 'lorenz',
    name: 'Lorenz',
    tag: 'Chaos Theory',
    formula: 'dx/dt = σ(y - x) · dy/dt = x(ρ - z) - y · dz/dt = xy - βz',
    desc: '3D strange attractor illustrating deterministic chaos & butterfly manifolds',
    canonicalRot: { rotX: 0.35, rotY: -0.65 },
  },
  {
    id: 'aizawa',
    name: 'Aizawa',
    tag: 'Dynamical Systems',
    formula: 'dz/dt = c + az - z³/3 - (x² + y²)(1 + ez) + fzx³',
    desc: 'Volumetric spherical torus attractor with interior spiral vortex',
    canonicalRot: { rotX: 0.40, rotY: -0.38 },
  },
];

export default function HeroMathCanvas({ className = '' }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [mode, setMode] = useState('fourier');
  const [isRunning, setIsRunning] = useState(true);
  const [isInteracting, setIsInteracting] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const isRunningRef = useRef(isRunning);
  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  // Transition state for smooth animated morphing between attractors
  const transitionRef = useRef({
    active: false,
    fromMode: 'fourier',
    toMode: 'fourier',
    startTime: 0,
    duration: 650,
    fromRotX: 0.28,
    fromRotY: -0.18,
    targetRotX: 0.28,
    targetRotY: -0.18,
  });

  // 3D rotation angles, physics, and particle swarms
  const stateRef = useRef({
    rotX: 0.28,
    rotY: -0.18,
    velX: 0.0018,
    velY: 0.0035,
    dragX: 0,
    dragY: 0,
    isDragging: false,
    pointerPos: { x: -1000, y: -1000, active: false },
    ripples: [],
    fourierTime: 0,
    fourierPath: [],
    fourierParticles: [],
    lorenzParticles: [],
    aizawaParticles: [],
    morphParticles: [],
    dftHarmonics: null,
    isDark: true,
  });

  // Initialize simulation states for all three mathematical systems
  const initSimulation = useCallback(() => {
    const s = stateRef.current;
    if (!s.dftHarmonics) {
      s.dftHarmonics = computeLemniscateDFT(256, 110);
    }

    // 1. Initialize Fourier 3D Stardust Particle Stream (130 particles)
    s.fourierParticles = [];
    for (let i = 0; i < 130; i++) {
      const t = (i / 130) * Math.PI * 2;
      s.fourierParticles.push({
        t,
        speed: 0.008 + (i % 5) * 0.0025,
        offsetR: (Math.sin(i * 1.7) * 9),
        offsetZ: (Math.cos(i * 2.3) * 12),
        size: 1.1 + (i % 3) * 0.7,
        phase: Math.random() * Math.PI * 2,
        history: [],
      });
    }

    // 2. Initialize Lorenz 3D Swarm (140 particles with micro-offsets)
    s.lorenzParticles = [];
    for (let i = 0; i < 140; i++) {
      const offset = (i - 70) * 0.0018;
      s.lorenzParticles.push({
        x: 0.1 + offset,
        y: offset,
        z: 20 + offset,
        history: [],
      });
    }

    // Pre-warm Lorenz so chaotic butterfly wings are fully formed on first paint
    const dt = 0.008;
    const sigma = 10;
    const rho = 28;
    const beta = 8 / 3;
    const centerZ = 25;
    for (let step = 0; step < 260; step++) {
      for (let p of s.lorenzParticles) {
        const dx = sigma * (p.y - p.x);
        const dy = p.x * (rho - p.z) - p.y;
        const dz = p.x * p.y - beta * p.z;
        p.x += dx * dt;
        p.y += dy * dt;
        p.z += dz * dt;
        if (step > 218) {
          p.history.push({ x: p.x, y: p.y, z: p.z - centerZ });
        }
      }
    }

    // 3. Initialize Aizawa 3D Torus Vortex Swarm (140 particles on a disk)
    s.aizawaParticles = [];
    for (let i = 0; i < 140; i++) {
      const angle = (i / 140) * Math.PI * 2;
      const radius = 0.45 + (i % 7) * 0.08;
      s.aizawaParticles.push({
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: 0.08 + (i % 4) * 0.04,
        history: [],
      });
    }

    // Pre-warm Aizawa flow
    const adt = 0.01;
    const aa = 0.95;
    const ab = 0.7;
    const ac = 0.6;
    const ad = 3.5;
    const ae = 0.25;
    const af = 0.1;
    for (let step = 0; step < 190; step++) {
      for (let p of s.aizawaParticles) {
        const dx = (p.z - ab) * p.x - ad * p.y;
        const dy = ad * p.x + (p.z - ab) * p.y;
        const dz =
          ac +
          aa * p.z -
          Math.pow(p.z, 3) / 3 -
          (p.x * p.x + p.y * p.y) * (1 + ae * p.z) +
          af * p.z * Math.pow(p.x, 3);
        p.x += dx * adt;
        p.y += dy * adt;
        p.z += dz * adt;
        if (step > 156) {
          p.history.push({ x: p.x, y: p.y, z: p.z });
        }
      }
    }

    s.fourierTime = 0;
    s.fourierPath = [];
  }, []);

  // Smooth mode transition with animated particle morphing and camera slerp
  const handleSwitchMode = useCallback(
    (newMode) => {
      if (newMode === mode) return;

      const s = stateRef.current;
      const targetConfig = MODES.find((m) => m.id === newMode) || MODES[0];

      if (prefersReducedMotion) {
        setMode(newMode);
        s.rotX = targetConfig.canonicalRot.rotX;
        s.rotY = targetConfig.canonicalRot.rotY;
        initSimulation();
        playAttractorSwitch();
        return;
      }

      // Capture active particles as seeds for the transition morph swarm
      let sourcePositions = [];
      if (mode === 'fourier') {
        sourcePositions = s.fourierParticles.map((p) => {
          const t = p.t;
          const sn = Math.sin(t);
          const cs = Math.cos(t);
          const d = 1 + sn * sn;
          return {
            x: (110 * cs) / d,
            y: (110 * sn * cs) / d,
            z: 28 * Math.sin(2 * t) * Math.cos(t),
          };
        });
      } else if (mode === 'lorenz') {
        sourcePositions = s.lorenzParticles.map((p) => ({ x: p.x * 2.5, y: p.y * 2.5, z: (p.z - 25) * 2.5 }));
      } else {
        sourcePositions = s.aizawaParticles.map((p) => ({ x: p.x * 60, y: p.y * 60, z: p.z * 60 }));
      }

      // Generate target positions on the destination manifold
      const morphSwarm = [];
      const particleCount = Math.min(sourcePositions.length, 120);
      for (let i = 0; i < particleCount; i++) {
        const src = sourcePositions[i] || { x: 0, y: 0, z: 0 };
        let dst = { x: 0, y: 0, z: 0 };

        if (newMode === 'fourier') {
          const t = (i / particleCount) * Math.PI * 2;
          const sn = Math.sin(t);
          const cs = Math.cos(t);
          const d = 1 + sn * sn;
          dst = {
            x: (110 * cs) / d,
            y: (110 * sn * cs) / d,
            z: 28 * Math.sin(2 * t) * Math.cos(t),
          };
        } else if (newMode === 'lorenz') {
          const lp = s.lorenzParticles[i % s.lorenzParticles.length];
          dst = { x: lp.x * 2.5, y: lp.y * 2.5, z: (lp.z - 25) * 2.5 };
        } else {
          const ap = s.aizawaParticles[i % s.aizawaParticles.length];
          dst = { x: ap.x * 60, y: ap.y * 60, z: ap.z * 60 };
        }

        morphSwarm.push({
          startX: src.x,
          startY: src.y,
          startZ: src.z,
          targetX: dst.x,
          targetY: dst.y,
          targetZ: dst.z,
          seed: Math.random() * Math.PI * 2,
          size: 1.2 + Math.random() * 1.8,
        });
      }
      s.morphParticles = morphSwarm;

      // Start seamless 650ms transition
      transitionRef.current = {
        active: true,
        fromMode: mode,
        toMode: newMode,
        startTime: performance.now(),
        duration: 650,
        fromRotX: s.rotX,
        fromRotY: s.rotY,
        targetRotX: targetConfig.canonicalRot.rotX,
        targetRotY: targetConfig.canonicalRot.rotY,
      };

      setMode(newMode);
      playAttractorSwitch();
    },
    [mode, prefersReducedMotion, initSimulation]
  );

  // External mode switch listener (Command Palette & shortcuts)
  useEffect(() => {
    const handleSetMode = (e) => {
      const targetMode = e?.detail;
      if (targetMode && ['lorenz', 'fourier', 'aizawa'].includes(targetMode)) {
        handleSwitchMode(targetMode);
      }
    };
    window.addEventListener('infinitus:set-math-mode', handleSetMode);
    return () => window.removeEventListener('infinitus:set-math-mode', handleSetMode);
  }, [handleSwitchMode]);

  // Theme observer for crisp dark/light palette synchronization
  useEffect(() => {
    const updateTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      stateRef.current.isDark = isDark;
    };
    updateTheme();

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Main 3D Rendering & Animation Engine
  useEffect(() => {
    initSimulation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId;
    let isVisible = true;

    const io = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    if (containerRef.current) io.observe(containerRef.current);

    const onVisibilityChange = () => {
      isVisible = document.visibilityState === 'visible';
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

    // 3D Perspective Projection Matrix
    const project3D = (x, y, z, cx, cy, scale, rotX, rotY) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const distance = 160;
      const fov = distance / (distance + z2);
      return {
        px: cx + x1 * scale * fov,
        py: cy - y2 * scale * fov,
        depth: z2,
        scale: fov,
      };
    };

    // Smoothstep easing helper
    const smoothstep = (t) => t * t * (3 - 2 * t);

    const render = (timestamp) => {
      if (isVisible) {
        const isRunningNow = isRunningRef.current;
        const rect = canvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const cx = width / 2;
        const cy = height / 2;
        const s = stateRef.current;
        const isDark = s.isDark;

        // Transition progress interpolation
        const tr = transitionRef.current;
        let transProgress = 1;
        if (tr.active) {
          const elapsed = timestamp - tr.startTime;
          transProgress = Math.min(1, elapsed / tr.duration);
          const eased = smoothstep(transProgress);

          // Smoothly slerp camera rotation angles
          s.rotX = tr.fromRotX + (tr.targetRotX - tr.fromRotX) * eased;
          s.rotY = tr.fromRotY + (tr.targetRotY - tr.fromRotY) * eased;

          if (transProgress >= 1) {
            tr.active = false;
            s.morphParticles = [];
          }
        }

        // Inertial rotation & gentle ambient drift
        if (!s.isDragging && !prefersReducedMotion && isRunningNow && !tr.active) {
          s.rotX += s.velX;
          s.rotY += s.velY;
          s.velX *= 0.96;
          s.velY = s.velY * 0.96 + 0.003 * 0.04;
        } else if (!s.isDragging && !tr.active && (Math.abs(s.velX) > 0.0001 || Math.abs(s.velY) > 0.0001)) {
          s.rotX += s.velX;
          s.rotY += s.velY;
          s.velX *= 0.92;
          s.velY *= 0.92;
        }

        ctx.clearRect(0, 0, width, height);

        // Core visual theme colors
        const primaryColor = isDark ? '#FF7A1A' : '#1B3350';
        const secondaryColor = isDark ? '#2F6BFF' : '#F03A2A';
        const faintColor = isDark ? 'rgba(255, 122, 26, 0.16)' : 'rgba(27, 51, 80, 0.14)';
        const gridColor = isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(20, 36, 56, 0.04)';

        // 1. Subtle mathematical coordinate crosshair
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, 16);
        ctx.lineTo(cx, height - 16);
        ctx.moveTo(16, cy);
        ctx.lineTo(width - 16, cy);
        ctx.stroke();

        // 2. Interactive Pointer Flux Glow (Liquid ink reveal under touch / cursor)
        if (s.pointerPos.active) {
          const glowGrad = ctx.createRadialGradient(
            s.pointerPos.x,
            s.pointerPos.y,
            2,
            s.pointerPos.x,
            s.pointerPos.y,
            85
          );
          glowGrad.addColorStop(0, isDark ? 'rgba(255, 122, 26, 0.12)' : 'rgba(47, 107, 255, 0.10)');
          glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(s.pointerPos.x, s.pointerPos.y, 85, 0, Math.PI * 2);
          ctx.fill();
        }

        // 3. Fluid Shockwave Ripples (spawned on tap / click)
        if (s.ripples.length > 0) {
          for (let i = s.ripples.length - 1; i >= 0; i--) {
            const rip = s.ripples[i];
            rip.radius += 2.8;
            rip.alpha -= rip.decay;
            if (rip.alpha <= 0.01) {
              s.ripples.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.strokeStyle = isDark
              ? `rgba(255, 122, 26, ${rip.alpha * 0.45})`
              : `rgba(47, 107, 255, ${rip.alpha * 0.45})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Helper for interactive pointer fluid repulsion/vortex
        const applyPointerForce = (px, py) => {
          if (!s.pointerPos.active) return { x: px, y: py };
          const dx = px - s.pointerPos.x;
          const dy = py - s.pointerPos.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 85 && dist > 1) {
            const force = (1 - dist / 85) * 6;
            const angle = Math.atan2(dy, dx);
            return {
              x: px + Math.cos(angle + Math.PI / 3) * force,
              y: py + Math.sin(angle + Math.PI / 3) * force,
            };
          }
          return { x: px, y: py };
        };

        // ==========================================
        // MODE 1: FOURIER EPICYCLES & 3D QUANTUM STARDUST
        // ==========================================
        if (mode === 'fourier' || (tr.active && (tr.fromMode === 'fourier' || tr.toMode === 'fourier'))) {
          const harmonics = s.dftHarmonics || [];
          const speed = prefersReducedMotion ? 0.005 : 0.014;
          const modeAlpha = tr.active
            ? tr.toMode === 'fourier'
              ? smoothstep(transProgress)
              : 1 - smoothstep(transProgress)
            : 1;

          if (isRunningNow) {
            s.fourierTime += speed;
            if (s.fourierTime > Math.PI * 2) s.fourierTime -= Math.PI * 2;
          }

          // Compute epicycle tip position
          let epX = 0;
          let epY = 0;
          let epZ = 28 * Math.sin(2 * s.fourierTime) * Math.cos(s.fourierTime);

          // Draw 3D-projected epicycles with perspective orientation
          ctx.save();
          ctx.globalAlpha = modeAlpha;

          for (let i = 0; i < harmonics.length; i++) {
            const h = harmonics[i];
            const prevX = epX;
            const prevY = epY;
            const prevZ = epZ;
            const theta = h.freq * s.fourierTime + h.phase;
            epX += h.amp * Math.cos(theta);
            epY += h.amp * Math.sin(theta);
            epZ = 28 * Math.sin(2 * theta) * Math.cos(theta);

            const p0 = project3D(prevX, prevY, prevZ, cx, cy, 1, s.rotX, s.rotY);
            const p1 = project3D(epX, epY, epZ, cx, cy, 1, s.rotX, s.rotY);

            // Epicycle orbit ring in 3D
            ctx.strokeStyle = faintColor;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.arc(p0.px, p0.py, h.amp * p0.scale, 0, Math.PI * 2);
            ctx.stroke();

            // Vector radius arm
            ctx.strokeStyle = isDark ? 'rgba(47, 107, 255, 0.45)' : 'rgba(240, 58, 42, 0.4)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(p0.px, p0.py);
            ctx.lineTo(p1.px, p1.py);
            ctx.stroke();
          }

          // Append traced point
          const pen3D = project3D(epX, epY, epZ, cx, cy, 1, s.rotX, s.rotY);
          if (isRunningNow) {
            s.fourierPath.push({ x: epX, y: epY, z: epZ });
            if (s.fourierPath.length > 340) s.fourierPath.shift();
          }

          // Traced 3D Infinity Ribbon with depth glow
          if (s.fourierPath.length > 2) {
            ctx.beginPath();
            for (let i = 0; i < s.fourierPath.length; i++) {
              const pt = s.fourierPath[i];
              const pr = project3D(pt.x, pt.y, pt.z, cx, cy, 1, s.rotX, s.rotY);
              const morphed = applyPointerForce(pr.px, pr.py);
              if (i === 0) ctx.moveTo(morphed.x, morphed.y);
              else ctx.lineTo(morphed.x, morphed.y);
            }
            ctx.strokeStyle = primaryColor;
            ctx.lineWidth = 2.4;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.shadowColor = primaryColor;
            ctx.shadowBlur = isDark ? 9 : 3;
            ctx.stroke();
            ctx.shadowBlur = 0;
          }

          // 3D Quantum Stardust Particles flowing along the Lemniscate
          for (let p of s.fourierParticles) {
            if (isRunningNow) {
              p.t += p.speed;
              if (p.t > Math.PI * 2) p.t -= Math.PI * 2;
            }
            const sn = Math.sin(p.t);
            const cs = Math.cos(p.t);
            const d = 1 + sn * sn;
            const px = (110 * cs) / d + Math.cos(p.phase) * p.offsetR;
            const py = (110 * sn * cs) / d + Math.sin(p.phase) * p.offsetR;
            const pz = 28 * Math.sin(2 * p.t) * Math.cos(p.t) + p.offsetZ;

            const proj = project3D(px, py, pz, cx, cy, 1, s.rotX, s.rotY);
            const morphed = applyPointerForce(proj.px, proj.py);

            const depthAlpha = Math.max(0.2, Math.min(1, (proj.scale - 0.7) * 1.8));
            ctx.fillStyle = isDark
              ? `rgba(255, 122, 26, ${depthAlpha * 0.85})`
              : `rgba(47, 107, 255, ${depthAlpha * 0.85})`;
            ctx.beginPath();
            ctx.arc(morphed.x, morphed.y, p.size * proj.scale, 0, Math.PI * 2);
            ctx.fill();
          }

          // Pen glow emitter tip
          ctx.fillStyle = secondaryColor;
          ctx.beginPath();
          ctx.arc(pen3D.px, pen3D.py, 3.8 * pen3D.scale, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }

        // ==========================================
        // MODE 2: LORENZ CHAOTIC STRANGE ATTRACTOR
        // ==========================================
        if (mode === 'lorenz' || (tr.active && (tr.fromMode === 'lorenz' || tr.toMode === 'lorenz'))) {
          const dt = 0.008;
          const sigma = 10;
          const rho = 28;
          const beta = 8 / 3;
          const scale = Math.min(width, height) * 0.024;
          const centerZ = 25;
          const modeAlpha = tr.active
            ? tr.toMode === 'lorenz'
              ? smoothstep(transProgress)
              : 1 - smoothstep(transProgress)
            : 1;

          ctx.save();
          ctx.globalAlpha = modeAlpha;

          if (isRunningNow && !prefersReducedMotion) {
            for (let p of s.lorenzParticles) {
              const dx = sigma * (p.y - p.x);
              const dy = p.x * (rho - p.z) - p.y;
              const dz = p.x * p.y - beta * p.z;
              p.x += dx * dt;
              p.y += dy * dt;
              p.z += dz * dt;

              p.history.push({ x: p.x, y: p.y, z: p.z - centerZ });
              if (p.history.length > 38) p.history.shift();
            }
          }

          // Draw trajectory ribbons with depth-attenuated luminosity
          for (let p of s.lorenzParticles) {
            if (p.history.length > 2) {
              ctx.beginPath();
              for (let i = 0; i < p.history.length; i++) {
                const pt = p.history[i];
                const pr = project3D(pt.x, pt.y, pt.z, cx, cy, scale, s.rotX, s.rotY);
                const morphed = applyPointerForce(pr.px, pr.py);
                if (i === 0) ctx.moveTo(morphed.x, morphed.y);
                else ctx.lineTo(morphed.x, morphed.y);
              }
              const alpha = Math.min(1, p.history.length / 38);
              ctx.strokeStyle = isDark
                ? `rgba(255, 122, 26, ${0.48 * alpha})`
                : `rgba(27, 51, 80, ${0.48 * alpha})`;
              ctx.lineWidth = 1.35;
              ctx.stroke();
            }

            // Head particle with 3D depth corona
            const head = project3D(p.x, p.y, p.z - centerZ, cx, cy, scale, s.rotX, s.rotY);
            const morphedHead = applyPointerForce(head.px, head.py);
            const radius = Math.max(1.2, 2.2 * head.scale);

            ctx.fillStyle = secondaryColor;
            ctx.beginPath();
            ctx.arc(morphedHead.x, morphedHead.y, radius, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }

        // ==========================================
        // MODE 3: AIZAWA DYNAMICAL TORUS VORTEX
        // ==========================================
        if (mode === 'aizawa' || (tr.active && (tr.fromMode === 'aizawa' || tr.toMode === 'aizawa'))) {
          const dt = 0.01;
          const a = 0.95;
          const b = 0.7;
          const c = 0.6;
          const d = 3.5;
          const e = 0.25;
          const f = 0.1;
          const scale = Math.min(width, height) * 0.22;
          const modeAlpha = tr.active
            ? tr.toMode === 'aizawa'
              ? smoothstep(transProgress)
              : 1 - smoothstep(transProgress)
            : 1;

          ctx.save();
          ctx.globalAlpha = modeAlpha;

          if (isRunningNow && !prefersReducedMotion) {
            for (let p of s.aizawaParticles) {
              const dx = (p.z - b) * p.x - d * p.y;
              const dy = d * p.x + (p.z - b) * p.y;
              const dz =
                c +
                a * p.z -
                Math.pow(p.z, 3) / 3 -
                (p.x * p.x + p.y * p.y) * (1 + e * p.z) +
                f * p.z * Math.pow(p.x, 3);

              p.x += dx * dt;
              p.y += dy * dt;
              p.z += dz * dt;

              p.history.push({ x: p.x, y: p.y, z: p.z });
              if (p.history.length > 32) p.history.shift();
            }
          }

          for (let p of s.aizawaParticles) {
            if (p.history.length > 2) {
              ctx.beginPath();
              for (let i = 0; i < p.history.length; i++) {
                const pt = p.history[i];
                const pr = project3D(pt.x, pt.y, pt.z, cx, cy, scale, s.rotX, s.rotY);
                const morphed = applyPointerForce(pr.px, pr.py);
                if (i === 0) ctx.moveTo(morphed.x, morphed.y);
                else ctx.lineTo(morphed.x, morphed.y);
              }
              const alpha = Math.min(1, p.history.length / 32);
              ctx.strokeStyle = isDark
                ? `rgba(255, 122, 26, ${0.44 * alpha})`
                : `rgba(27, 51, 80, ${0.44 * alpha})`;
              ctx.lineWidth = 1.3;
              ctx.stroke();
            }

            const head = project3D(p.x, p.y, p.z, cx, cy, scale, s.rotX, s.rotY);
            const morphedHead = applyPointerForce(head.px, head.py);
            ctx.fillStyle = secondaryColor;
            ctx.beginPath();
            ctx.arc(morphedHead.x, morphedHead.y, 1.8 * head.scale, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }

        // ==========================================
        // 4. TRANSITION MORPHING SWARM
        // ==========================================
        if (tr.active && s.morphParticles && s.morphParticles.length > 0) {
          const t = smoothstep(transProgress);
          const curlAmp = Math.sin(t * Math.PI) * 22;

          ctx.save();
          for (let i = 0; i < s.morphParticles.length; i++) {
            const mp = s.morphParticles[i];
            const curlX = Math.cos(mp.seed + t * 4) * curlAmp;
            const curlY = Math.sin(mp.seed + t * 4) * curlAmp;
            const curlZ = Math.cos(mp.seed * 2) * (curlAmp * 0.6);

            const mx = mp.startX + (mp.targetX - mp.startX) * t + curlX;
            const my = mp.startY + (mp.targetY - mp.startY) * t + curlY;
            const mz = mp.startZ + (mp.targetZ - mp.startZ) * t + curlZ;

            const proj = project3D(mx, my, mz, cx, cy, 1, s.rotX, s.rotY);
            const morphed = applyPointerForce(proj.px, proj.py);

            const particleAlpha = Math.sin(t * Math.PI) * 0.95;
            ctx.fillStyle = i % 2 === 0 ? primaryColor : secondaryColor;
            ctx.globalAlpha = Math.max(0, particleAlpha);
            ctx.beginPath();
            ctx.arc(morphed.x, morphed.y, mp.size * proj.scale, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [mode, initSimulation, prefersReducedMotion]);

  // Mobile/tablet 3D gyroscope orientation tilt tracking
  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;

    const handleOrientation = (e) => {
      if (e.beta === null || e.gamma === null) return;
      const s = stateRef.current;
      if (s.isDragging) return;

      const targetVelY = (e.gamma || 0) * 0.00035;
      const targetVelX = ((e.beta || 45) - 45) * 0.0003;
      s.velY = s.velY * 0.9 + targetVelY * 0.1;
      s.velX = s.velX * 0.9 + targetVelX * 0.1;
    };

    if (window.DeviceOrientationEvent) {
      if (typeof DeviceOrientationEvent.requestPermission !== 'function') {
        window.addEventListener('deviceorientation', handleOrientation, { passive: true });
        return () => window.removeEventListener('deviceorientation', handleOrientation);
      }
    }
  }, [prefersReducedMotion]);

  // Pointer interactions (Touch & Mouse Drag, Hover, Click Ripples)
  const onPointerDown = async (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    const s = stateRef.current;
    s.isDragging = true;
    s.dragX = e.clientX;
    s.dragY = e.clientY;
    setIsInteracting(true);

    if (rect) {
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      s.pointerPos = { x: clickX, y: clickY, active: true };
      s.ripples.push({
        x: clickX,
        y: clickY,
        radius: 4,
        maxRadius: 100,
        alpha: 0.55,
        decay: 0.022,
      });
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}

    // Unlock iOS Safari gyroscope on first touch gesture
    if (
      typeof window !== 'undefined' &&
      window.DeviceOrientationEvent &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      try {
        const state = await DeviceOrientationEvent.requestPermission();
        if (state === 'granted') {
          const handleOrientation = (ev) => {
            if (ev.beta === null || ev.gamma === null) return;
            const st = stateRef.current;
            if (st.isDragging) return;
            const targetVelY = (ev.gamma || 0) * 0.00035;
            const targetVelX = ((ev.beta || 45) - 45) * 0.0003;
            st.velY = st.velY * 0.9 + targetVelY * 0.1;
            st.velX = st.velX * 0.9 + targetVelX * 0.1;
          };
          window.addEventListener('deviceorientation', handleOrientation, { passive: true });
        }
      } catch {}
    }
  };

  const onPointerMove = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    const s = stateRef.current;
    if (rect) {
      s.pointerPos = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    }

    if (!s.isDragging) return;
    const deltaX = e.clientX - s.dragX;
    const deltaY = e.clientY - s.dragY;
    s.dragX = e.clientX;
    s.dragY = e.clientY;

    s.velY = deltaX * 0.005;
    s.velX = -deltaY * 0.005;
    s.rotY += s.velY;
    s.rotX += s.velX;
  };

  const onPointerUp = (e) => {
    stateRef.current.isDragging = false;
    setIsInteracting(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  const onPointerLeave = () => {
    stateRef.current.pointerPos.active = false;
  };

  const handleReset = () => {
    const targetConfig = MODES.find((m) => m.id === mode) || MODES[0];
    stateRef.current.rotX = targetConfig.canonicalRot.rotX;
    stateRef.current.rotY = targetConfig.canonicalRot.rotY;
    stateRef.current.velX = 0.0018;
    stateRef.current.velY = 0.0035;
    initSimulation();
  };

  const activeMode = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <div
      ref={containerRef}
      className={`card relative overflow-hidden rounded-2xl border border-fg/15 bg-card p-4 sm:p-5 shadow-xl transition-all ${className}`}
      role="region"
      aria-label="Interactive mathematical visualizer: 3D chaotic attractors and Fourier epicycles"
    >
      {/* Blueprint Header: Mode Switcher Pills & Play/Reset Controls */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-fg/10">
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar" role="tablist">
          {MODES.map((m) => {
            const isActive = m.id === mode;
            return (
              <button
                key={m.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSwitchMode(m.id)}
                className={`px-2.5 py-1 text-[11px] sm:text-xs font-mono rounded-lg transition-all whitespace-nowrap active:scale-95 ${
                  isActive
                    ? 'bg-accent text-btn-fg font-semibold shadow-sm'
                    : 'text-muted hover:text-fg hover:bg-fg/5'
                }`}
              >
                {m.name}
              </button>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              setIsRunning(!isRunning);
              playClick();
            }}
            className="p-1 sm:p-1.5 text-xs font-mono rounded-md border border-fg/10 text-muted hover:text-fg hover:bg-fg/5 active:scale-95 transition-all"
            title={isRunning ? 'Pause animation' : 'Resume animation'}
            aria-label={isRunning ? 'Pause animation' : 'Resume animation'}
          >
            {isRunning ? (
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
          <button
            onClick={() => {
              handleReset();
              playClick();
            }}
            className="p-1 sm:p-1.5 text-xs font-mono rounded-md border border-fg/10 text-muted hover:text-fg hover:bg-fg/5 active:scale-95 transition-all"
            title="Reset simulation & orientation"
            aria-label="Reset simulation & orientation"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Interactive Canvas — Watermarks (+Z / Phase, Infinitus Math Engine) removed for pristine focus */}
      <div className="relative mt-3 w-full h-[260px] sm:h-[290px] md:h-[320px] rounded-xl overflow-hidden bg-bg/50 border border-fg/5">
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerLeave}
          className={`w-full h-full block touch-none ${
            isInteracting ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          aria-hidden="true"
        />

        {/* Status / Drag Hint */}
        {!isRunning ? (
          <div className="pointer-events-none absolute top-2 right-2 text-[10px] font-mono text-sunset bg-bg/90 px-2 py-0.5 rounded border border-sunset/30 select-none flex items-center gap-1.5 font-semibold shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-sunset" />
            <span>PAUSED</span>
          </div>
        ) : (
          <div className="pointer-events-none absolute top-2 right-2 text-[10px] font-mono text-muted bg-bg/90 px-2 py-0.5 rounded border border-fg/10 select-none flex items-center gap-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span>3D Interactive · Drag / Hover</span>
          </div>
        )}
      </div>

      {/* Mathematical Caption & Live Formula Bar (Streamlined, clean editorial presentation) */}
      <div className="mt-3 pt-2.5 border-t border-fg/10 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-xs">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-mono text-[11px] font-semibold text-accent uppercase tracking-wider shrink-0">
              {activeMode.tag}
            </span>
            <span className="text-muted/40 hidden sm:inline" aria-hidden="true">·</span>
            <span className="font-medium text-fg text-xs truncate">{activeMode.desc}</span>
          </div>
          <p className="font-mono text-[10px] sm:text-[11px] text-muted truncate mt-0.5" title={activeMode.formula}>
            {activeMode.formula}
          </p>
        </div>
      </div>
    </div>
  );
}
