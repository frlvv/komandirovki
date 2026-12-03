import { createElement, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BotAvatar } from 'bot-avatars';

const celebrations = [
  {name: 'tilt', duration: 480},
  {name: 'hop', duration: 2300},
  {name: 'nod', duration: 720},
  {name: 'spin', duration: 1400},
];

function TripAvatar({element, sad, mood, reducedMotion}) {
  const [celebration, setCelebration] = useState(null);
  const played = useRef(false);
  const previousMood = useRef(mood);
  useEffect(() => {
    const celebrate = mood === 'approved' && previousMood.current !== 'approved';
    previousMood.current = mood;
    if (!celebrate || reducedMotion) return;
    const frame = requestAnimationFrame(() => element.querySelector('canvas')?.click());
    return () => cancelAnimationFrame(frame);
  }, [element, mood, reducedMotion]);
  useEffect(() => {
    if (played.current) return;
    played.current = true;
    if (sad || reducedMotion || ['pending','approved','confirmation'].includes(mood)) return;
    const firstFrame = requestAnimationFrame(() => {
      // Use the same canvas jump and full body turn as a normal click.
      element.querySelector('canvas')?.click();
    });
    return () => cancelAnimationFrame(firstFrame);
  }, [element, sad, reducedMotion, mood]);

  useEffect(() => {
    setCelebration(null);
    if (mood !== 'approved' || reducedMotion) return;
    let index = 0;
    let pause;
    let settle;
    const play = () => {
      const next = celebrations[index];
      setCelebration(next);
      index = (index + 1) % celebrations.length;
      settle = setTimeout(() => setCelebration(null), next.duration);
      pause = setTimeout(play, 8000);
    };
    pause = setTimeout(play, 1800);
    return () => {
      clearTimeout(pause);
      clearTimeout(settle);
    };
  }, [mood, reducedMotion]);

  const reaction = mood === 'approved' && !reducedMotion ? celebration : null;
  useEffect(() => {
    if (reaction?.name !== 'hop' && reaction?.name !== 'spin') return;
    const frame = requestAnimationFrame(() => element.querySelector('canvas')?.click());
    return () => cancelAnimationFrame(frame);
  }, [element, reaction]);

  return createElement(BotAvatar, {
    'data-celebration': reaction?.name,
    type: 'clover',
    path: 'M 8 8 H 92 V 50 C 92 64 85 73 75 79 L 50 92 L 25 79 C 15 73 8 64 8 50 Z',
    color: '#ffdd2d',
    ink: sad ? '#211a10' : mood === 'curious' ? '#32251a' : mood === 'approved' ? '#201a11' : '#201a10',
    shading: 'smooth',
    depth: 0.42,
    size: sad ? 60 : ['pending','approved','confirmation'].includes(mood) ? 80 : 48,
    theme: 'light',
    face: sad || mood === 'approved' ? 'mouth' : 'eyes',
    turn: sad ? .28 : ['pending','confirmation'].includes(mood) ? 0 : mood === 'curious' ? 1.3 : 1,
    jumpEvery: 0,
    jumpSpin: reaction?.name === 'hop' ? 0 : 1,
    interactive: !sad && mood !== 'pending' && !reducedMotion,
    paused: reducedMotion,
  });
}

window.mountTripAvatar = (element, {sad = false, mood = 'neutral'} = {}) => {
  const root = createRoot(element);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const entrance = sad || motion.matches ? null : element.animate([
    { opacity: 0, transform: 'translateY(-8px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ], { duration: 120, easing: 'ease-out' });
  const render = () => {
    if (motion.matches) entrance?.cancel();
    element.dataset.mood = sad ? 'sad' : mood;
    root.render(createElement(TripAvatar, {element, sad, mood, reducedMotion: motion.matches}));
  };
  motion.addEventListener('change', render);
  render();
  return {
    setMood(nextMood) {
      if (mood === nextMood) return;
      mood = nextMood;
      render();
    },
    unmount() {
      entrance?.cancel();
      motion.removeEventListener('change', render);
      root.unmount();
    },
  };
};
