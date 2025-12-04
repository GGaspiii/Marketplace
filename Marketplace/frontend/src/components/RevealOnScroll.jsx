import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Hook para detectar si el usuario prefiere animaciones reducidas
 */
const useReducedMotion = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (event) => {
      setPrefersReducedMotion(event.matches);
    };

    // Escuchar cambios en la preferencia
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      // Fallback para navegadores más antiguos
      mediaQuery.addListener(handleChange);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, []);

  return prefersReducedMotion;
};

/**
 * Variantes de animación reutilizables
 */
export const revealVariants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.25, 0.46, 0.45, 0.94], // ease-out
    },
  },
};

export const revealVariantsLeft = {
  hidden: {
    opacity: 0,
    x: -16,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.35,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export const revealVariantsRight = {
  hidden: {
    opacity: 0,
    x: 16,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.35,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export const revealVariantsDown = {
  hidden: {
    opacity: 0,
    y: -16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

/**
 * Componente RevealOnScroll
 * 
 * @param {Object} props
 * @param {'up'|'down'|'left'|'right'} props.direction - Dirección de la animación (default: 'up')
 * @param {number} props.delay - Retraso en segundos antes de la animación (default: 0)
 * @param {number} props.stagger - Intervalo en segundos para stagger de hijos (default: 0)
 * @param {boolean} props.once - Si true, la animación solo se ejecuta una vez (default: true)
 * @param {number} props.amount - Porcentaje del elemento que debe estar visible para disparar (0-1, default: 0.2)
 * @param {string} props.as - Elemento HTML o componente a renderizar (default: 'div')
 * @param {React.ReactNode} props.children - Contenido a animar
 * @param {Object} props.style - Estilos adicionales
 * @param {string} props.className - Clases CSS adicionales
 */
function RevealOnScroll({
  direction = 'up',
  delay = 0,
  stagger = 0,
  once = true,
  amount = 0.2,
  as: Component = 'div',
  children,
  style,
  className,
  ...props
}) {
  const prefersReducedMotion = useReducedMotion();

  // Seleccionar variante según la dirección
  const getVariants = () => {
    switch (direction) {
      case 'left':
        return revealVariantsLeft;
      case 'right':
        return revealVariantsRight;
      case 'down':
        return revealVariantsDown;
      case 'up':
      default:
        return revealVariants;
    }
  };

  const baseVariants = getVariants();

  // Si hay stagger, crear variantes para contenedor e hijos
  const containerVariants = stagger > 0
    ? {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }
    : {
        hidden: {
          ...baseVariants.hidden,
        },
        visible: {
          ...baseVariants.visible,
          transition: {
            ...baseVariants.visible.transition,
            delay: delay,
          },
        },
      };

  // Variantes para hijos (cuando hay stagger)
  const childVariants = stagger > 0 ? baseVariants : undefined;

  // Si el usuario prefiere animaciones reducidas, renderizar sin animación
  if (prefersReducedMotion) {
    const ComponentWrapper = Component;
    return (
      <ComponentWrapper style={style} className={className} {...props}>
        {children}
      </ComponentWrapper>
    );
  }

  // Si hay stagger, envolver cada hijo en un motion.div
  if (stagger > 0) {
    return (
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once, amount }}
        variants={containerVariants}
        style={style}
        className={className}
        {...props}
      >
        {React.Children.map(children, (child, index) => {
          if (!child) return null;
          return (
            <motion.div key={index} variants={childVariants}>
              {child}
            </motion.div>
          );
        })}
      </motion.div>
    );
  }

  // Sin stagger, animación directa
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={containerVariants}
      style={style}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export default RevealOnScroll;
