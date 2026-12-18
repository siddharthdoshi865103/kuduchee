import React, { useEffect } from 'react';
import { motion, AnimatePresence, type HTMLMotionProps } from 'framer-motion';

export const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Smooth page entrance wrapper for customer & admin views */
export const PageTransition: React.FC<HTMLMotionProps<'div'>> = ({
  children,
  className = '',
  ...props
}) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.42, ease: LUXURY_EASE }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

/** Viewport-triggered scroll reveal for sections & banners */
interface RevealProps extends HTMLMotionProps<'div'> {
  delay?: number;
  yOffset?: number;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  yOffset = 20,
  className = '',
  ...props
}) => (
  <motion.div
    initial={{ opacity: 0, y: yOffset }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.55, delay, ease: LUXURY_EASE }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

/** Container that staggers child entrances smoothly */
interface StaggerGridProps extends HTMLMotionProps<'div'> {
  staggerDelay?: number;
  immediate?: boolean;
}

export const StaggerGrid: React.FC<StaggerGridProps> = ({
  children,
  staggerDelay = 0.045,
  immediate = false,
  className = '',
  ...props
}) => (
  <motion.div
    initial="hidden"
    {...(immediate
      ? { animate: 'visible' }
      : { whileInView: 'visible', viewport: { once: true, amount: 0.08 } })}
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: staggerDelay,
        },
      },
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<HTMLMotionProps<'div'>> = ({
  children,
  className = '',
  ...props
}) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 16, scale: 0.985 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.42, ease: LUXURY_EASE },
      },
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

/** Accessible spring-animated modal with Escape key close & backdrop blur */
interface AnimatedModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  contentClassName?: string;
}

export const AnimatedModal: React.FC<AnimatedModalProps> = ({
  isOpen,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
  contentClassName = 'bg-warm-white border border-warm-gray/60 rounded-2xl shadow-2xl p-6 md:p-8',
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 bg-charcoal/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className={`w-full ${maxWidthClass} my-8 ${contentClassName}`}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
