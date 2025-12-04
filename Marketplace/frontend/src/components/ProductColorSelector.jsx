import { useState, useEffect, useRef } from 'react';

// Mapeo de colores para obtener el color del destello
const colorFlashMap = {
  'Negro': '#1a1a1a',
  'BLACK': '#1a1a1a',
  'Blanco': '#f5f5f5',
  'WHITE': '#f5f5f5',
  'Azul': '#1976d2',
  'BLUE': '#1976d2',
  'Verde': '#4CAF50',
  'GREEN': '#4CAF50',
  'Rojo': '#d32f2f',
  'RED': '#d32f2f',
  'Morado': '#7b1fa2',
  'PURPLE': '#7b1fa2',
  'Plata': '#c0c0c0',
  'SILVER': '#c0c0c0',
  'Gris': '#9e9e9e',
  'GRAY': '#9e9e9e',
  'Gris Espacial': '#616161',
  'Oro': '#ffc107',
  'GOLD': '#ffc107',
  'Amarillo': '#ffc107',
  'YELLOW': '#ffc107',
};

// Función para normalizar nombres de colores
const normalizeColorName = (color) => {
  if (!color) return 'Verde';
  const normalized = color.trim();
  const mapping = {
    'negro': 'Negro',
    'black': 'Negro',
    'blanco': 'Blanco',
    'white': 'Blanco',
    'azul': 'Azul',
    'blue': 'Azul',
    'verde': 'Verde',
    'green': 'Verde',
    'rojo': 'Rojo',
    'red': 'Rojo',
    'morado': 'Morado',
    'purple': 'Morado',
    'violet': 'Morado',
    'plata': 'Plata',
    'silver': 'Plata',
    'gris': 'Gris',
    'gray': 'Gris',
    'grey': 'Gris',
    'gris espacial': 'Gris Espacial',
    'space gray': 'Gris Espacial',
    'space grey': 'Gris Espacial',
    'oro': 'Oro',
    'gold': 'Oro',
    'amarillo': 'Amarillo',
    'yellow': 'Amarillo',
  };
  return mapping[normalized.toLowerCase()] || normalized;
};

export default function ProductColorSelector({ 
  product, 
  theme, 
  colors, 
  selectedColor, 
  onColorChange,
  availableColors 
}) {
  const [showFlash, setShowFlash] = useState(false);
  const [flashColor, setFlashColor] = useState('#4CAF50');
  const selectRef = useRef(null);
  const previousColorRef = useRef(selectedColor);

  // Detectar cambio de color y mostrar destello
  useEffect(() => {
    if (selectedColor !== previousColorRef.current && previousColorRef.current) {
      const normalized = normalizeColorName(selectedColor);
      const color = colorFlashMap[normalized] || colorFlashMap[selectedColor] || '#4CAF50';
      setFlashColor(color);
      setShowFlash(true);
      
      // Ocultar el destello después de la animación
      setTimeout(() => {
        setShowFlash(false);
      }, 600);
    }
    previousColorRef.current = selectedColor;
  }, [selectedColor]);

  // Obtener el color del destello actual
  const normalizedSelectedColor = normalizeColorName(selectedColor);
  const currentFlashColor = colorFlashMap[normalizedSelectedColor] || colorFlashMap[selectedColor] || '#4CAF50';

  return (
    <div style={{ width: '100%', position: 'relative' }}>
      {/* Selector de color tipo dropdown */}
      <div style={{ position: 'relative', width: '100%' }}>
        <select 
          ref={selectRef}
          key={`color-select-${theme}-${product.baseModel}`}
          value={selectedColor} 
          onChange={(e) => {
            if (onColorChange) {
              onColorChange(e.target.value);
            }
          }}
          style={{ 
            width: '100%',
            flex: 1,
            padding: '8px 28px 8px 12px', 
            borderRadius: 8, 
            border: `1px solid ${colors.border}`,
            fontSize: '13px',
            outline: 'none',
            cursor: 'pointer',
            background: colors.inputBg,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            fontWeight: '500',
            color: colors.text,
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
            WebkitAppearance: 'none',
            MozAppearance: 'none',
            appearance: 'none',
            position: 'relative',
            zIndex: 2,
          }}
          onFocus={(e) => {
            e.currentTarget.style.border = `1px solid ${colors.accent}`;
            e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.accent}20`;
          }}
          onBlur={(e) => {
            e.currentTarget.style.border = `1px solid ${colors.border}`;
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {availableColors.map(color => (
            <option key={color} value={color}>{color}</option>
          ))}
        </select>

        {/* Flecha del dropdown */}
        <div
          style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            color: colors.textMuted,
            fontSize: '10px',
            zIndex: 3,
          }}
        >
          ▼
        </div>

        {/* Efecto de destello */}
        {showFlash && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 8,
              background: `radial-gradient(circle at center, ${flashColor}40 0%, ${flashColor}20 40%, transparent 70%)`,
              pointerEvents: 'none',
              zIndex: 1,
              animation: 'colorFlash 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: `0 0 20px ${flashColor}60, inset 0 0 30px ${flashColor}40`,
            }}
          />
        )}
      </div>

      {/* Estilos CSS para la animación del destello */}
      <style>{`
        @keyframes colorFlash {
          0% {
            opacity: 0;
            transform: scale(0.8);
          }
          50% {
            opacity: 1;
            transform: scale(1.05);
          }
          100% {
            opacity: 0;
            transform: scale(1);
          }
        }
        
        @media (prefers-reduced-motion: reduce) {
          @keyframes colorFlash {
            0%, 100% {
              opacity: 0;
            }
            50% {
              opacity: 0.5;
            }
          }
        }
      `}</style>
    </div>
  );
}
