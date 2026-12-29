import { useEffect, useRef, useState } from 'react';

const INGREDIENTS = ['🌿', '🍅', '🌶️', '🧄', '🥔', '🌿', '🍅', '🧂'];
const GATHER_OFFSETS = [
  [-18, -22],
  [0, -27],
  [18, -21],
  [-25, -5],
  [-8, 0],
  [12, 1],
  [27, 0],
  [-14, 19],
];
const MAX_PARTICLES = 8;

export default function FoodCursorTrail() {
  const [particles, setParticles] = useState([]);
  const nextId = useRef(0);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) return undefined;

    let activeParticles = [];
    let lastX = null;
    let lastY = null;
    let idleTimer;
    let clearTimer;

    const clearGatherTimers = () => {
      window.clearTimeout(idleTimer);
      window.clearTimeout(clearTimer);
    };

    const handlePointerMove = event => {
      if (event.pointerType !== 'mouse') return;
      clearGatherTimers();

      const gathered = activeParticles.some(particle => particle.gathered);
      if (gathered) {
        activeParticles = [];
        setParticles([]);
        lastX = null;
        lastY = null;
      }

      const movedEnough = lastX === null
        || Math.hypot(event.clientX - lastX, event.clientY - lastY) >= 30;

      if (movedEnough) {
        lastX = event.clientX;
        lastY = event.clientY;
        const particle = {
          id: nextId.current++,
          symbol: INGREDIENTS[nextId.current % INGREDIENTS.length],
          x: event.clientX,
          y: event.clientY,
          gathered: false,
          fading: false,
        };
        activeParticles = [...activeParticles, particle].slice(-MAX_PARTICLES);
        setParticles(activeParticles);
      }

      idleTimer = window.setTimeout(() => {
        activeParticles = activeParticles.map((particle, index) => {
          const [offsetX, offsetY] = GATHER_OFFSETS[index];
          return {
            ...particle,
            x: Math.max(20, Math.min(window.innerWidth - 20, event.clientX + offsetX)),
            y: Math.max(20, Math.min(window.innerHeight - 20, event.clientY + offsetY)),
            gathered: true,
          };
        });
        setParticles(activeParticles);

        clearTimer = window.setTimeout(() => {
          activeParticles = activeParticles.map(particle => ({ ...particle, fading: true }));
          setParticles(activeParticles);
          clearTimer = window.setTimeout(() => {
            activeParticles = [];
            setParticles([]);
          }, 350);
        }, 1300);
      }, 140);
    };

    const clearTrail = () => {
      clearGatherTimers();
      activeParticles = [];
      setParticles([]);
      lastX = null;
      lastY = null;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('blur', clearTrail);
    document.addEventListener('mouseleave', clearTrail);

    return () => {
      clearGatherTimers();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('blur', clearTrail);
      document.removeEventListener('mouseleave', clearTrail);
    };
  }, []);

  if (!particles.length) return null;

  return (
    <div className="food-cursor-layer" aria-hidden="true">
      {particles.map(particle => (
        <span
          key={particle.id}
          className={`food-cursor-particle${particle.gathered ? ' is-gathered' : ''}${particle.fading ? ' is-fading' : ''}`}
          style={{ left: particle.x, top: particle.y }}
        >
          {particle.symbol}
        </span>
      ))}
    </div>
  );
}
