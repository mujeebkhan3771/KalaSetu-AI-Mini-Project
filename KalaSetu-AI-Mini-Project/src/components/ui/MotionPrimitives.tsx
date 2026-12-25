import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

const EASE_HERITAGE = [0.22, 1, 0.36, 1] as const;

interface FadeInUpProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  className?: string;
}

export function FadeInUp({
  children,
  delay = 0,
  duration = 0.55,
  y = 22,
  className = '',
}: FadeInUpProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration, delay, ease: EASE_HERITAGE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGridProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function StaggerGrid({
  children,
  className = '',
  staggerDelay = 0.08,
}: StaggerGridProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: staggerDelay },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.48, ease: EASE_HERITAGE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface FloatingOrbProps {
  className?: string;
  delay?: number;
}

export function FloatingOrb({ className = '', delay = 0 }: FloatingOrbProps) {
  return (
    <div
      aria-hidden="true"
      style={delay ? { animationDelay: `${delay}s` } : undefined}
      className={`orb-drift pointer-events-none absolute rounded-full blur-3xl ${className}`}
    />
  );
}
