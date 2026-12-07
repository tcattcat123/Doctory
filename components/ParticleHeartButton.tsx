'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { triggerHaptic } from '@/lib/storage';

interface ParticleHeartButtonProps {
  liked: boolean;
  count: number;
  burstKey: number;
  onToggle: () => void;
}

const PARTICLES = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2;
  const distance = 28 + (i % 2) * 10;
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: i % 2 === 0 ? 5 : 3.5,
    color: i % 3 === 0 ? '#38BDF8' : '#0EA5E9',
  };
});

export default function ParticleHeartButton({
  liked,
  count,
  burstKey,
  onToggle,
}: ParticleHeartButtonProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic(liked ? 8 : [12, 24, 14]);
    onToggle();
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative flex items-center justify-center">
        {burstKey > 0 &&
          PARTICLES.map((p) => (
            <motion.span
              key={`${burstKey}-${p.id}`}
              aria-hidden="true"
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
              animate={{ x: p.x, y: p.y, scale: 1, opacity: 0 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
              style={{
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
              }}
              className="pointer-events-none absolute rounded-full"
            />
          ))}

        <motion.button
          type="button"
          onClick={handleClick}
          whileTap={{ scale: 0.84 }}
          animate={liked ? { scale: [1, 1.24, 1] } : { scale: 1 }}
          transition={{ type: 'spring', stiffness: 460, damping: 20 }}
          aria-label={liked ? 'Убрать лайк' : 'Поставить лайк'}
          aria-pressed={liked}
          className={`flex h-12 w-12 items-center justify-center rounded-full border shadow-sm backdrop-blur-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] ${
            liked
              ? 'border-[#0EA5E9]/45 bg-sky-50/95'
              : 'border-sky-100 bg-white/85 hover:bg-white'
          }`}
        >
          <Heart
            className={`h-[22px] w-[22px] transition-colors ${
              liked ? 'fill-[#0EA5E9] text-[#0EA5E9]' : 'text-slate-700'
            }`}
          />
        </motion.button>
      </div>

      <span className="text-[12px] font-semibold tabular-nums text-slate-700">
        {count}
      </span>
    </div>
  );
}
