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

  // Keep significant harmonics sorted by amplitude
  return dft.filter((e) => e.amp > 0.4).sort((a, b) => b.amp - a.amp);
}

const MODES = [
  {
    id: 'fourier',
    name: 'Fourier (∞)',
    tag: 'Harmonic Analysis',
    desc: 'Harmonic epicycles synthesizing Lemniscate of Bernoulli',
    formula: 'f(t) = ∑ Cₖ · e^{i k ω t} · Tracing Lemniscate (∞)',
    canonicalRot: { rotX: 0, rotY: 0 },
  },
  {
    id: 'lorenz',
    name: 'Lorenz',
    tag: 'Chaos Theory',
    desc: 'Chaotic strange attractor & butterfly manifolds',
    formula: 'dx/dt = σ(y - x) · dy/dt = x(ρ - z) - y · dz/dt = xy - βz',
    canonicalRot: { rotX: 0.32, rotY: 0.65 },
  },
  {
    id: 'aizawa',
    name: 'Aizawa',
    tag: 'Dynamical Systems',
    desc: 'Spherical torus attractor with interior spiral vortex',
    formula: 'dz/dt = c + az - z³/3 - (x² + y²)(1 + ez) + fzx³',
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

  // Seamless cross-fade transition state between modes
  const transitionRef = useRef({
    active: false,
    fromMode: 'fourier',
    toMode: 'fourier',
    startTime: 0,
    duration: 500,
    fromRotX: 0,
    fromRotY: 0,
    targetRotX: 0,
    targetRotY: 0,
  });

  // Simulation physics state
  const stateRef = useRef({
    rotX: 0,
    rotY: 0,
    velX: 0.0015,
    velY: 0.003,
    dragX: 0,
    dragY: 0,
    isDragging: false,
    fourierTime: 0,
    fourierPath: [],
    fourierParticles: [],
    lorenzParticles: [],
    aizawaParticles: [],
    dftHarmonics: null,
    isDark: true,
  });

  // Initialize mathematical models
  const initSimulation = useCallback(() => {
    const s = stateRef.current;
    if (!s.dftHarmonics) {
      s.dftHarmonics = computeLemniscateDFT(256, 1);
    }

    // 1. Reset Lorenz 3D Swarm (28 particles evenly distributed across dual butterfly wings)
    const dt = 0.008;
    const sigma = 10;
    const rho = 28;
    const beta = 8 / 3;
    let lx = 0.1, ly = 0, lz = 20;
    for (let i = 0; i < 1000; i++) {
      const dx = sigma * (ly - lx);
      const dy = lx * (rho - lz) - ly;
      const dz = lx * ly - beta * lz;
      lx += dx * dt; ly += dy * dt; lz += dz * dt;
    }

    s.lorenzParticles = [];
    for (let p = 0; p < 28; p++) {
      const history = [];
      for (let sStep = 0; sStep < 28; sStep++) {
        const dx = sigma * (ly - lx);
        const dy = lx * (rho - lz) - ly;
        const dz = lx * ly - beta * lz;
        lx += dx * dt; ly += dy * dt; lz += dz * dt;
        history.push({ x: lx, y: lz - 25, z: ly });
      }
      for (let sStep = 0; sStep < 65; sStep++) {
        const dx = sigma * (ly - lx);
        const dy = lx * (rho - lz) - ly;
        const dz = lx * ly - beta * lz;
        lx += dx * dt; ly += dy * dt; lz += dz * dt;
      }
      s.lorenzParticles.push({
        x: lx,
        y: ly,
        z: lz,
        history,
      });
    }

    // 2. Reset Aizawa 3D Torus Vortex Swarm (90 particles)
    s.aizawaParticles = [];
    for (let i = 0; i < 90; i++) {
      const angle = (i / 90) * Math.PI * 2;
      const radius = 0.45 + (i % 6) * 0.08;
      s.aizawaParticles.push({
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: 0.08 + (i % 4) * 0.03,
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
          p.history.push({ x: p.x, y: p.y, z: p.z - 0.655 });
        }
      }
    }

    s.fourierTime = 0;
    // Pre-seed a partial dynamic trail (~140 points) ending at t = 0
    // so the curve begins in the active process of being drawn by the epicycles
    s.fourierPath = [];
    const harmonics = s.dftHarmonics || [];
    const preCount = 140;
    for (let i = 0; i <= preCount; i++) {
      const t = (i / preCount) * Math.PI * 1.25 - Math.PI * 1.25;
      let px = 0;
      let py = 0;
      for (let k = 0; k < Math.min(harmonics.length, 12); k++) {
        const h = harmonics[k];
        const theta = h.freq * t + h.phase;
        px += h.amp * Math.cos(theta);
        py += h.amp * Math.sin(theta);
      }
      s.fourierPath.push({ rx: px, ry: py });
    }

    // Initialize 32 subtle quantum stardust particles streaming along the Lemniscate
    s.fourierParticles = [];
    for (let i = 0; i < 32; i++) {
      s.fourierParticles.push({
        t: (i / 32) * Math.PI * 2,
        speed: 0.006 + (i % 5) * 0.002,
        radialOffset: ((i % 5) - 2) * 1.8,
        size: 1.2 + (i % 3) * 0.5,
        alpha: 0.35 + (i % 4) * 0.15,
      });
    }
  }, []);

  // Smooth mode transition with silky cross-dissolve & camera glide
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

      // Smooth 500ms cross-fade and camera glide
      transitionRef.current = {
        active: true,
        fromMode: mode,
        toMode: newMode,
        startTime: performance.now(),
        duration: 500,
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

  // External mode switch listener (Command Palette)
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

  // Theme observer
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

  // Main Rendering & Physics Loop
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

    // 3D Perspective Projection
    const project3D = (x, y, z, cx, cy, scale, rotX, rotY) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const distance = 240;
      const fov = distance / (distance + z2);
      return {
        px: cx + x1 * scale * fov,
        py: cy - y2 * scale * fov,
        depth: z2,
        scale: fov,
      };
    };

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

          // Smoothly glide camera rotation
          s.rotX = tr.fromRotX + (tr.targetRotX - tr.fromRotX) * eased;
          s.rotY = tr.fromRotY + (tr.targetRotY - tr.fromRotY) * eased;

          if (transProgress >= 1) {
            tr.active = false;
          }
        }

        // Inertial camera rotation
        if (!s.isDragging && !prefersReducedMotion && isRunningNow && !tr.active) {
          if (mode !== 'fourier') {
            s.rotX += s.velX;
            s.rotY += s.velY;
            s.velX *= 0.96;
            s.velY = s.velY * 0.96 + 0.003 * 0.04;
          }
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

        // 1. Subtle coordinate crosshair
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, 16);
        ctx.lineTo(cx, height - 16);
        ctx.moveTo(16, cy);
        ctx.lineTo(width - 16, cy);
        ctx.stroke();

        // Mode alpha values during cross-fade
        const getAlpha = (targetMode) => {
          if (!tr.active) return mode === targetMode ? 1 : 0;
          if (tr.toMode === targetMode) return smoothstep(transProgress);
          if (tr.fromMode === targetMode) return 1 - smoothstep(transProgress);
          return 0;
        };

        // ==========================================
        // MODE 1: FOURIER EPICYCLES (Crisp & Mathematical)
        // ==========================================
        const fourierAlpha = getAlpha('fourier');
        if (fourierAlpha > 0.001) {
          const harmonics = s.dftHarmonics || [];
          const speed = prefersReducedMotion ? 0.005 : 0.015;
          const fourierScale = Math.min(width * 0.35, height * 0.42);

          if (isRunningNow) {
            s.fourierTime += speed;
            if (s.fourierTime > Math.PI * 2) s.fourierTime -= Math.PI * 2;
          }

          ctx.save();
          ctx.globalAlpha = fourierAlpha;

          // Draw faint target guide of the Lemniscate of Bernoulli
          ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(20, 36, 56, 0.07)';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          for (let i = 0; i <= 240; i++) {
            const t = (i / 240) * Math.PI * 2;
            const sn = Math.sin(t);
            const cs = Math.cos(t);
            const d = 1 + sn * sn;
            const gx = cx + (fourierScale * cs) / d;
            const gy = cy + (fourierScale * sn * cs) / d;
            if (i === 0) ctx.moveTo(gx, gy);
            else ctx.lineTo(gx, gy);
          }
          ctx.stroke();
          ctx.setLineDash([]);

          let epX = cx;
          let epY = cy;

          // Draw Fourier epicycles
          const maxHarmonics = Math.min(harmonics.length, 12);
          for (let i = 0; i < maxHarmonics; i++) {
            const h = harmonics[i];
            const prevX = epX;
            const prevY = epY;
            const radius = h.amp * fourierScale;
            const theta = h.freq * s.fourierTime + h.phase;
            epX += radius * Math.cos(theta);
            epY += radius * Math.sin(theta);

            // Epicycle orbit circle
            ctx.strokeStyle = faintColor;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.arc(prevX, prevY, radius, 0, Math.PI * 2);
            ctx.stroke();

            // Vector radius arm
            ctx.strokeStyle = isDark ? 'rgba(47, 107, 255, 0.45)' : 'rgba(240, 58, 42, 0.4)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(epX, epY);
            ctx.stroke();
          }

          if (isRunningNow) {
            // Append current epicycle pen tip to dynamic path
            s.fourierPath.push({
              rx: (epX - cx) / fourierScale,
              ry: (epY - cy) / fourierScale,
            });
            if (s.fourierPath.length > 280) {
              s.fourierPath.shift();
            }
          }

          // Dynamic unrolling Fourier path actively drawn by epicycles
          if (s.fourierPath.length > 1) {
            ctx.beginPath();
            for (let i = 0; i < s.fourierPath.length; i++) {
              const pt = s.fourierPath[i];
              const px = cx + pt.rx * fourierScale;
              const py = cy + pt.ry * fourierScale;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.strokeStyle = primaryColor;
            ctx.lineWidth = 2.4;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.shadowColor = primaryColor;
            ctx.shadowBlur = isDark ? 8 : 2;
            ctx.stroke();
            ctx.shadowBlur = 0;
          }

          // Quantum stardust particles flowing along Lemniscate of Bernoulli
          if (s.fourierParticles) {
            for (let p of s.fourierParticles) {
              if (isRunningNow && !prefersReducedMotion) {
                p.t += p.speed;
                if (p.t > Math.PI * 2) p.t -= Math.PI * 2;
              }
              const sn = Math.sin(p.t);
              const cs = Math.cos(p.t);
              const d = 1 + sn * sn;
              const bx = (fourierScale * cs) / d;
              const by = (fourierScale * sn * cs) / d;
              const angle = Math.atan2(by, bx) + Math.PI / 2;
              const px = cx + bx + Math.cos(angle) * p.radialOffset;
              const py = cy + by + Math.sin(angle) * p.radialOffset;

              ctx.fillStyle = isDark
                ? `rgba(79, 138, 255, ${p.alpha})`
                : `rgba(27, 51, 80, ${p.alpha * 0.75})`;
              ctx.beginPath();
              ctx.arc(px, py, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Vibrant Tracing Pen Tip with glowing halo at epicycle end
          ctx.fillStyle = isDark ? 'rgba(47, 107, 255, 0.3)' : 'rgba(240, 58, 42, 0.25)';
          ctx.beginPath();
          ctx.arc(epX, epY, 6.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = secondaryColor;
          ctx.beginPath();
          ctx.arc(epX, epY, 3.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }

        // ==========================================
        // MODE 2: LORENZ CHAOTIC BUTTERFLY ATTRACTOR
        // ==========================================
        const lorenzAlpha = getAlpha('lorenz');
        if (lorenzAlpha > 0.001) {
          const dt = 0.008;
          const sigma = 10;
          const rho = 28;
          const beta = 8 / 3;
          const scale = Math.min(width, height) * 0.0155;

          ctx.save();
          ctx.globalAlpha = lorenzAlpha;

          if (isRunningNow && !prefersReducedMotion) {
            for (let p of s.lorenzParticles) {
              const dx = sigma * (p.y - p.x);
              const dy = p.x * (rho - p.z) - p.y;
              const dz = p.x * p.y - beta * p.z;
              p.x += dx * dt;
              p.y += dy * dt;
              p.z += dz * dt;

              p.history.push({ x: p.x, y: p.z - 25, z: p.y });
              if (p.history.length > 28) p.history.shift();
            }
          }

          for (let p of s.lorenzParticles) {
            if (p.history.length > 2) {
              ctx.beginPath();
              for (let i = 0; i < p.history.length; i++) {
                const pt = p.history[i];
                const pr = project3D(pt.x, pt.y, pt.z, cx, cy, scale, s.rotX, s.rotY);
                if (i === 0) ctx.moveTo(pr.px, pr.py);
                else ctx.lineTo(pr.px, pr.py);
              }
              const alpha = Math.min(1, p.history.length / 28);
              ctx.strokeStyle = isDark
                ? `rgba(255, 122, 26, ${0.52 * alpha})`
                : `rgba(27, 51, 80, ${0.52 * alpha})`;
              ctx.lineWidth = 1.3;
              ctx.stroke();
            }

            const head = project3D(p.x, p.z - 25, p.y, cx, cy, scale, s.rotX, s.rotY);
            ctx.fillStyle = secondaryColor;
            ctx.beginPath();
            ctx.arc(head.px, head.py, 2.0 * head.scale, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }

        // ==========================================
        // MODE 3: AIZAWA DYNAMICAL ATTRACTOR
        // ==========================================
        const aizawaAlpha = getAlpha('aizawa');
        if (aizawaAlpha > 0.001) {
          const dt = 0.01;
          const a = 0.95;
          const b = 0.7;
          const c = 0.6;
          const d = 3.5;
          const e = 0.25;
          const f = 0.1;
          const scale = Math.min(width, height) * 0.25;

          ctx.save();
          ctx.globalAlpha = aizawaAlpha;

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

              p.history.push({ x: p.x, y: p.y, z: p.z - 0.655 });
              if (p.history.length > 30) p.history.shift();
            }
          }

          for (let p of s.aizawaParticles) {
            if (p.history.length > 2) {
              ctx.beginPath();
              for (let i = 0; i < p.history.length; i++) {
                const pt = p.history[i];
                const pr = project3D(pt.x, pt.y, pt.z, cx, cy, scale, s.rotX, s.rotY);
                if (i === 0) ctx.moveTo(pr.px, pr.py);
                else ctx.lineTo(pr.px, pr.py);
              }
              const alpha = Math.min(1, p.history.length / 30);
              ctx.strokeStyle = isDark
                ? `rgba(255, 122, 26, ${0.44 * alpha})`
                : `rgba(27, 51, 80, ${0.44 * alpha})`;
              ctx.lineWidth = 1.3;
              ctx.stroke();
            }

            const head = project3D(p.x, p.y, p.z - 0.655, cx, cy, scale, s.rotX, s.rotY);
            ctx.fillStyle = secondaryColor;
            ctx.beginPath();
            ctx.arc(head.px, head.py, 1.6 * head.scale, 0, Math.PI * 2);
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
      if (s.isDragging || mode === 'fourier') return;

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
  }, [mode, prefersReducedMotion]);

  // Pointer interactions (Touch & Mouse Drag)
  const onPointerDown = async (e) => {
    if (mode === 'fourier') return; // Fourier is canonical 2D planar
    const s = stateRef.current;
    s.isDragging = true;
    s.dragX = e.clientX;
    s.dragY = e.clientY;
    setIsInteracting(true);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}

    // Unlock iOS Safari gyroscope on first touch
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
    const s = stateRef.current;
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

  const handleReset = () => {
    const targetConfig = MODES.find((m) => m.id === mode) || MODES[0];
    stateRef.current.rotX = targetConfig.canonicalRot.rotX;
    stateRef.current.rotY = targetConfig.canonicalRot.rotY;
    stateRef.current.velX = 0.0015;
    stateRef.current.velY = 0.003;
    initSimulation();
  };

  const activeMode = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <div
      ref={containerRef}
      className={`card relative overflow-hidden rounded-2xl border border-fg/15 bg-card p-3 sm:p-5 shadow-xl transition-all w-full min-w-0 max-w-full ${className}`}
      role="region"
      aria-label="Interactive mathematical visualizer: 3D chaotic attractors and Fourier epicycles"
    >
      {/* Blueprint Header: Mode Switcher Pills & Play/Reset Controls */}
      <div className="flex items-center justify-between gap-1.5 pb-2.5 sm:pb-3 border-b border-fg/10 w-full min-w-0">
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar min-w-0 flex-1" role="tablist">
          {MODES.map((m) => {
            const isActive = m.id === mode;
            return (
              <button
                key={m.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSwitchMode(m.id)}
                className={`px-2 py-1 text-[10.5px] sm:text-xs font-mono rounded-lg transition-all whitespace-nowrap active:scale-95 shrink-0 ${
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
        <div className="flex items-center gap-1 shrink-0 ml-1">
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

      {/* Main Interactive Canvas — Clean, crisp, mathematical, watermark-free */}
      <div className="relative mt-2.5 sm:mt-3 w-full h-[270px] sm:h-[295px] md:h-[320px] rounded-xl overflow-hidden bg-bg/50 border border-fg/5">
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`w-full h-full block ${
            mode === 'fourier'
              ? 'cursor-default touch-auto'
              : isInteracting
              ? 'cursor-grabbing touch-none'
              : 'cursor-grab touch-none'
          }`}
          aria-hidden="true"
        />

        {/* Status / Drag Hint — Unified position, curved pill style across all modes */}
        {!isRunning ? (
          <div className="pointer-events-none absolute top-2.5 right-2.5 text-[9.5px] sm:text-[10px] font-mono text-sunset bg-bg/90 px-2.5 py-0.5 rounded-full border border-sunset/30 select-none flex items-center gap-1.5 font-semibold shadow-sm z-10">
            <span className="w-1.5 h-1.5 rounded-full bg-sunset" />
            <span>PAUSED</span>
          </div>
        ) : mode === 'fourier' ? (
          <div className="pointer-events-none absolute top-2.5 right-2.5 text-[9.5px] sm:text-[10px] font-mono text-muted bg-bg/90 px-2.5 py-0.5 rounded-full border border-fg/10 select-none flex items-center gap-1.5 shadow-sm z-10">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span>Harmonic Epicycles</span>
          </div>
        ) : (
          <div className="pointer-events-none absolute top-2.5 right-2.5 text-[9.5px] sm:text-[10px] font-mono text-muted bg-bg/90 px-2.5 py-0.5 rounded-full border border-fg/10 select-none flex items-center gap-1.5 shadow-sm z-10">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span>Drag to rotate 3D</span>
          </div>
        )}
      </div>

      {/* Mathematical Caption & Live Formula Bar (Streamlined, clean editorial presentation) */}
      <div className="mt-2.5 sm:mt-3 pt-2 sm:pt-2.5 border-t border-fg/10 flex flex-col justify-between gap-1 text-xs w-full min-w-0">
        <div className="min-w-0 flex-1 w-full">
          <div className="flex items-center gap-x-2 gap-y-0.5 overflow-hidden w-full">
            <span className="font-mono text-[10px] sm:text-[11px] font-semibold text-accent uppercase tracking-wider shrink-0">
              {activeMode.tag}
            </span>
            <span className="text-muted/40" aria-hidden="true">·</span>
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
