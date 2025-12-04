import { useEffect, useState, useMemo, useCallback, useRef, Suspense, Component } from 'react';
import { api } from './api';
import { Toaster, toast } from 'react-hot-toast';
import { useCart } from './store/cart';
import { useAuth } from './store/auth';
import ProductColorSelector from './components/ProductColorSelector';
import RevealOnScroll from './components/RevealOnScroll';
import Product3DViewer from './components/Product3DViewer';
import './styles/tokens.css';
import './index.css';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {}

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function getModel3DPath(modelName) {
  if (!modelName) return null;
  
  const normalized = modelName.toLowerCase().trim();
  
  const model3DMap = {
    'iphone 11': '/models/iphone_11.glb',
    'iphone 11 pro': '/models/iphone_11_pro.glb',
    'iphone 11 pro max': '/models/iphone-11-pro-max.glb',
    'iphone 12': '/models/iphone_12.glb',
    'iphone 12 pro': '/models/iphone_12.glb',
    'iphone 12 pro max': '/models/iphone-12-pro_max.glb',
    'iphone 13': '/models/iphone_13.glb',
    'iphone 13 pro': '/models/iphone_13_pro.glb',
    'iphone 13 pro max': '/models/iphone_13_pro_max.glb',
    'iphone 14': '/models/iphone_14.glb',
    'iphone 14 pro': '/models/iphone_14_pro.glb',
    'iphone 14 pro max': '/models/iphone_14_pro.glb',
    'iphone 15': '/models/iphone_15.glb',
    'iphone 15 pro': '/models/iphone_15_pro.glb',
    'iphone 15 pro max': '/models/iphone_15_pro_max.glb',
  };
  
  if (model3DMap[normalized]) {
    return model3DMap[normalized];
  }
  
  const match = normalized.match(/iphone\s+(\d+)(?:\s+(pro(?:\s+max)?|plus|mini))?/i);
  if (!match) return null;
  
  const modelNumber = match[1];
  let variant = match[2] ? match[2].toLowerCase().trim() : '';
  
  if (variant === 'pro max' || variant === 'pro_max') {
    variant = 'pro_max';
  } else if (variant === 'pro') {
    variant = 'pro';
  } else {
    variant = '';
  }
  
  const variantMap = {
    '11': {
      '': '/models/iphone_11.glb',
      'pro': '/models/iphone_11_pro.glb',
      'pro_max': '/models/iphone-11-pro-max.glb',
    },
    '12': {
      '': '/models/iphone_12.glb',
      'pro': '/models/iphone_12.glb',
      'pro_max': '/models/iphone-12-pro_max.glb',
    },
    '13': {
      '': '/models/iphone_13.glb',
      'pro': '/models/iphone_13_pro.glb',
      'pro_max': '/models/iphone_13_pro_max.glb',
    },
    '14': {
      '': '/models/iphone_14.glb',
      'pro': '/models/iphone_14_pro.glb',
      'pro_max': '/models/iphone_14_pro.glb',
    },
    '15': {
      '': '/models/iphone_15.glb',
      'pro': '/models/iphone_15_pro.glb',
      'pro_max': '/models/iphone_15_pro_max.glb',
    },
  };
  
  return variantMap[modelNumber]?.[variant] || variantMap[modelNumber]?.[''] || null;
}


function ImageCarousel({ images, productName, theme, selectedColor }) {
  const [currentIndex, setCurrentIndex] = useState(Math.floor(images.length / 2));
  const [isHovered, setIsHovered] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
    const imagePromises = images.map((src) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = reject;
        img.src = src;
      });
    });

    Promise.all(imagePromises)
      .then(() => setImagesLoaded(true))
      .catch((err) => {
        console.warn('Error precargando imágenes:', err);
        setImageError(true);
        setImagesLoaded(true);
      });
  }, [images]);

  useEffect(() => {
    if (!isHovered || images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 8000);

    return () => clearInterval(interval);
  }, [isHovered, images.length]);

  const nextImage = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToImage = (index, e) => {
    e.stopPropagation();
    setCurrentIndex(index);
  };

  return (
    <div 
      style={{ 
        position: 'relative', 
        height: 240, 
        width: '100%',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        background: 'transparent',
        transition: 'background 0.3s ease', 
        borderRadius: 12,
        marginBottom: 12,
        overflow: 'hidden',
        userSelect: 'none',
        padding: '10px',
        border: 'none'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        background: 'transparent'
      }}>
        <img 
          src={imageError ? '/iphone-placeholder.png' : images[currentIndex]} 
          style={{ 
            maxWidth: 'calc(100% - 40px)',
            maxHeight: 'calc(100% - 40px)',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
            objectPosition: 'center',
            transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
            transform: isHovered ? 'scale(1.03)' : 'scale(1)',
            opacity: imagesLoaded ? 1 : 0.3,
            display: 'block',
            imageRendering: 'auto',
            minHeight: '160px',
            mixBlendMode: 'multiply',
            WebkitFilter: theme === 'dark' ? 'brightness(1.2) contrast(1.1)' : 'none',
            filter: theme === 'dark' ? 'brightness(1.2) contrast(1.1)' : 'none'
          }}
          alt={`${productName} - imagen ${currentIndex + 1}`}
          onError={() => setImageError(true)}
          loading="lazy"
        />
      </div>
      
      {images.length > 1 && (
        <>
          <button
            onClick={prevImage}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              background: theme === 'dark' ? 'rgba(255, 255, 255, 0.95)' : '#f5f5f5',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              border: 'none',
              borderRadius: '50%',
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: theme === 'dark' ? '0 4px 12px rgba(0,0,0,0.1)' : '0 2px 8px rgba(0,0,0,0.08)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              fontSize: '20px',
              color: theme === 'dark' ? '#3b82f6' : '#666666',
              fontWeight: '400',
              zIndex: 2,
              opacity: 0.9
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? '#fff' : '#e5e5e5';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
              e.currentTarget.style.boxShadow = theme === 'dark' ? '0 8px 20px rgba(59, 130, 246, 0.25)' : '0 4px 12px rgba(0,0,0,0.15)';
              e.currentTarget.style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(255, 255, 255, 0.95)' : '#f5f5f5';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
              e.currentTarget.style.boxShadow = theme === 'dark' ? '0 4px 12px rgba(0,0,0,0.1)' : '0 2px 8px rgba(0,0,0,0.08)';
              e.currentTarget.style.opacity = '0.9';
            }}
          >
            ‹
          </button>
          
          <button
            onClick={nextImage}
            style={{
              position: 'absolute',
              right: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              background: theme === 'dark' ? 'rgba(255, 255, 255, 0.95)' : '#f5f5f5',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              border: 'none',
              borderRadius: '50%',
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: theme === 'dark' ? '0 4px 12px rgba(0,0,0,0.1)' : '0 2px 8px rgba(0,0,0,0.08)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              fontSize: '20px',
              color: theme === 'dark' ? '#3b82f6' : '#666666',
              fontWeight: '400',
              zIndex: 2,
              opacity: 0.9
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? '#fff' : '#e5e5e5';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
              e.currentTarget.style.boxShadow = theme === 'dark' ? '0 8px 20px rgba(59, 130, 246, 0.25)' : '0 4px 12px rgba(0,0,0,0.15)';
              e.currentTarget.style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(255, 255, 255, 0.95)' : '#f5f5f5';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
              e.currentTarget.style.boxShadow = theme === 'dark' ? '0 4px 12px rgba(0,0,0,0.1)' : '0 2px 8px rgba(0,0,0,0.08)';
              e.currentTarget.style.opacity = '0.9';
            }}
          >
            ›
          </button>

          <div style={{
            position: 'absolute',
            bottom: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 6,
            zIndex: 2
          }}>
            {images.map((_, index) => (
              <button
                key={index}
                onClick={(e) => goToImage(index, e)}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  border: 'none',
                  background: currentIndex === index 
                    ? '#3b82f6' 
                    : theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.2)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  opacity: currentIndex === index ? 1 : 0.6
                }}
                onMouseEnter={(e) => {
                  if (currentIndex !== index) {
                    e.currentTarget.style.opacity = '0.8';
                    e.currentTarget.style.transform = 'scale(1.2)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentIndex !== index) {
                    e.currentTarget.style.opacity = '0.6';
                    e.currentTarget.style.transform = 'scale(1)';
                  }
                }}
              />
            ))}
          </div>
        </>
      )}

      {images.length > 1 && (
        <div style={{
          position: 'absolute',
          top: 12,
          left: 12,
          background: theme === 'dark' ? 'rgba(60, 60, 67, 0.8)' : 'rgba(60, 60, 67, 0.85)',
          color: '#fff',
          padding: '4px 10px',
          borderRadius: 12,
          fontSize: 11,
          fontWeight: '600',
          backdropFilter: 'blur(10px)',
          zIndex: 2,
          letterSpacing: '0.2px',
          lineHeight: '1.4'
        }}>
          {currentIndex + 1} / {images.length}
        </div>
      )}
    </div>
  );
}

function GroupedProductCard({ product, theme, colors, onAdd, isAuthenticated, getModel3DPath, cartItems = [], sortBy = 'newest' }) {
  // Función helper para encontrar la primera combinación con stock disponible
  const findFirstAvailableCombination = useMemo(() => {
    // Buscar la primera combinación que tenga productos disponibles
    for (const variant of product.variants) {
      for (const capacity of product.capacities) {
        for (const color of product.colors) {
          const matchingProducts = product.products.filter(p => 
            p.variant === variant &&
            p.capacity === capacity &&
            p.color === color
          );
          
          if (matchingProducts.length > 0) {
            return { variant, capacity, color };
          }
        }
      }
    }
    
    // Si no hay ninguna combinación con stock, devolver los valores por defecto
    return {
      variant: product.variants[0] || 'Standard',
      capacity: product.capacities[0] || 128,
      color: product.colors[0] || ''
    };
  }, [product]);

  // Función helper para encontrar una combinación con stock manteniendo los valores actuales cuando sea posible
  const findAvailableCombination = useCallback((currentVariant, currentCapacity, currentColor) => {
    // Primero intentar mantener el variant y capacity, solo cambiar el color
    const matchingVariantCapacity = product.products.filter(p => 
      p.variant === currentVariant &&
      p.capacity === currentCapacity
    );
    
    if (matchingVariantCapacity.length > 0) {
      const availableColor = matchingVariantCapacity.find(p => 
        product.colors.includes(p.color)
      );
      if (availableColor) {
        return {
          variant: currentVariant,
          capacity: currentCapacity,
          color: availableColor.color
        };
      }
    }
    
    // Si no funciona, intentar mantener el variant, cambiar capacity y color
    const matchingVariant = product.products.filter(p => 
      p.variant === currentVariant
    );
    
    if (matchingVariant.length > 0) {
      const available = matchingVariant[0];
      return {
        variant: currentVariant,
        capacity: available.capacity,
        color: available.color
      };
    }
    
    // Si nada funciona, buscar cualquier combinación con stock
    return findFirstAvailableCombination;
  }, [product, findFirstAvailableCombination]);

  const [selectedVariant, setSelectedVariant] = useState(() => findFirstAvailableCombination.variant);
  const [selectedCapacity, setSelectedCapacity] = useState(() => findFirstAvailableCombination.capacity);
  const [selectedColor, setSelectedColor] = useState(() => findFirstAvailableCombination.color);
  const [quantity, setQuantity] = useState(1);
  const [selectedUsedProduct, setSelectedUsedProduct] = useState(null);
  
  // Obtener IMEIs de productos en el carrito
  const cartImeis = useMemo(() => {
    return new Set(cartItems.map(item => item.imei));
  }, [cartItems]);

  // Filtrar productos disponibles (excluir vendidos y productos en el carrito)
  const availableProducts = useMemo(() => {
    const cartImeisSet = new Set(cartItems.map(item => item.imei));
    const filtered = product.products.filter(p => 
      p.variant === selectedVariant &&
      p.capacity === selectedCapacity &&
      p.color === selectedColor &&
      p.availability !== 'Vendido' &&
      (p.availability === 'Deposito' || p.availability === 'Local') &&
      !cartImeisSet.has(p.imei) // Excluir productos que ya están en el carrito
    );
    return filtered;
  }, [product.products, selectedVariant, selectedCapacity, selectedColor, cartItems]);

  const availableProduct = availableProducts[0];
  
  // Calcular el precio a mostrar según el ordenamiento
  // Si se ordena por "Más caro", mostrar el precio máximo del grupo
  // Si se ordena por "Más barato", mostrar el precio mínimo del grupo
  // En otros casos, mostrar el precio del producto disponible seleccionado
  const getDisplayPrice = () => {
    if (sortBy === 'expensive') {
      // Mostrar precio máximo del grupo cuando se ordena por "Más caro"
      if (product.maxPrice && product.maxPrice > 0) {
        return product.maxPrice;
      }
      // Calcular máximo de productos individuales si no hay maxPrice del backend
      if (product.products && product.products.length > 0) {
        const prices = product.products
          .map(p => typeof p.price === 'number' ? p.price : Number(p.price))
          .filter(p => p != null && p > 0 && isFinite(p) && p < 2000000);
        if (prices.length > 0) {
          return Math.max(...prices);
        }
      }
    } else if (sortBy === 'cheapest') {
      // Mostrar precio mínimo del grupo cuando se ordena por "Más barato"
      if (product.minPrice && product.minPrice > 0) {
        return product.minPrice;
      }
      // Calcular mínimo de productos individuales si no hay minPrice del backend
      if (product.products && product.products.length > 0) {
        const prices = product.products
          .map(p => typeof p.price === 'number' ? p.price : Number(p.price))
          .filter(p => p != null && p > 0 && isFinite(p) && p < 2000000);
        if (prices.length > 0) {
          return Math.min(...prices);
        }
      }
    }
    // En otros casos, mostrar el precio del producto disponible seleccionado
    return availableProduct ? availableProduct.price : product.minPrice;
  };
  
  const price = getDisplayPrice();
  const stock = availableProducts.length;
  
  const isAllUsed = product.products.every(p => p.condition === 'USADO');
  const usedProducts = product.products;
  
  const productBaseRef = useRef(product.baseModel);
  
  useEffect(() => {
    if (productBaseRef.current !== product.baseModel && !isAllUsed) {
      productBaseRef.current = product.baseModel;
      const newCombination = findFirstAvailableCombination;
      setSelectedVariant(newCombination.variant);
      setSelectedCapacity(newCombination.capacity);
      setSelectedColor(newCombination.color);
    }
  }, [product.baseModel, isAllUsed, findFirstAvailableCombination]);
  
  useEffect(() => {
    if (!isAllUsed && stock === 0) {
      const newCombination = findFirstAvailableCombination;
      setSelectedVariant(newCombination.variant);
      setSelectedCapacity(newCombination.capacity);
      setSelectedColor(newCombination.color);
    }
  }, [stock, isAllUsed, findFirstAvailableCombination]);
  
  
  useEffect(() => {
    setQuantity(1);
  }, [selectedVariant, selectedCapacity, selectedColor]);

  useEffect(() => {
    if (isAllUsed && usedProducts.length > 0) {
      setSelectedUsedProduct(usedProducts[0]);
    }
  }, [isAllUsed, usedProducts]);

  if (isAllUsed) {
    return (
      <article 
        style={{ 
          background: colors.cardBg, 
          padding: 24, 
          borderRadius: 20, 
          display: 'flex', 
          flexDirection: 'column',
          boxShadow: colors.shadow,
          border: `1px solid ${theme === 'dark' ? 'rgba(255, 193, 7, 0.15)' : 'rgba(255, 152, 0, 0.12)'}`,
          transition: 'all 0.4s cubic-bezier(0.28, 0.11, 0.32, 1)',
          cursor: 'default',
          position: 'relative',
          overflow: 'hidden',
          height: '100%',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-6px)';
          e.currentTarget.style.boxShadow = colors.shadowHover;
          e.currentTarget.style.border = `1px solid ${theme === 'dark' ? 'rgba(255, 193, 7, 0.25)' : 'rgba(255, 152, 0, 0.2)'}`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = colors.shadow;
          e.currentTarget.style.border = `1px solid ${theme === 'dark' ? 'rgba(255, 193, 7, 0.15)' : 'rgba(255, 152, 0, 0.12)'}`;
        }}
      >
        <div style={{
          position: 'absolute',
          top: 12,
          right: 12,
          background: theme === 'dark' ? 'rgba(255, 193, 7, 0.2)' : 'rgba(255, 152, 0, 0.15)',
          color: theme === 'dark' ? '#ffc107' : '#ff9800',
          padding: '6px 12px',
          borderRadius: 8,
          fontSize: '11px',
          fontWeight: '700',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          zIndex: 2,
          border: `1px solid ${theme === 'dark' ? 'rgba(255, 193, 7, 0.3)' : 'rgba(255, 152, 0, 0.25)'}`
        }}>
          USADO
        </div>

          {(() => {
          try {
            if (!getModel3DPath || typeof getModel3DPath !== 'function') {
              return (
                <ImageCarousel 
                  images={product.images} 
                  productName={product.baseModel}
                  theme={theme}
                />
              );
            }
            
            const variant = selectedUsedProduct?.variant || product.variants[0] || '';
            let fullModelName = product.baseModel;
            if (variant && variant !== 'Standard') {
              const baseModelLower = product.baseModel.toLowerCase().trim();
              const variantLower = variant.toLowerCase().trim();
              const variantRegex = new RegExp(`\\b${variantLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
              const baseModelContainsVariant = variantRegex.test(baseModelLower);
              if (!baseModelContainsVariant) {
                fullModelName = `${product.baseModel} ${variant}`;
              }
            }
            
            const modelPath = getModel3DPath(fullModelName);
            
            if (!modelPath) {
              return (
                <ImageCarousel 
                  images={product.images} 
                  productName={product.baseModel}
                  theme={theme}
                />
              );
            }
            
            return (
              <ErrorBoundary fallback={
                <ImageCarousel 
                  images={product.images} 
                  productName={product.baseModel}
                  theme={theme}
                />
              }>
                <Product3DViewer
                  modelPath={modelPath}
                  autoRotate={false}
                  backgroundColor={theme === 'dark' ? '#1c1c1e' : '#f5f5f5'}
                  height={400}
                  isUsed={true}
                />
              </ErrorBoundary>
            );
          } catch (error) {
            return (
              <ImageCarousel 
                images={product.images} 
                productName={product.baseModel}
                theme={theme}
              />
            );
          }
        })()}
        
        <div style={{ 
          marginTop: 12,
          marginBottom: 12, 
          fontWeight: 600, 
          fontSize: '18px',
          color: colors.text,
          letterSpacing: '-0.02em',
          lineHeight: '1.3',
          transition: 'color 0.3s ease',
          fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif'
        }}>
          {product.baseModel}
        </div>

        <div style={{
          marginBottom: 12,
          padding: '12px',
          background: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
          borderRadius: 8,
          border: `1px solid ${colors.border}`
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 12
          }}>
            <div>
              <div style={{
                fontSize: '11px',
                fontWeight: '600',
                color: colors.textMuted,
                marginBottom: 4,
                letterSpacing: '-0.01em'
              }}>
                Modelo
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '500',
                color: colors.text
              }}>
                {selectedUsedProduct?.variant || 'Standard'}
              </div>
            </div>
            <div>
              <div style={{
                fontSize: '11px',
                fontWeight: '600',
                color: colors.textMuted,
                marginBottom: 4,
                letterSpacing: '-0.01em'
              }}>
                Almacenamiento
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '500',
                color: colors.text
              }}>
                {selectedUsedProduct?.capacity || 128} GB
              </div>
            </div>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12
          }}>
            <div>
              <div style={{
                fontSize: '11px',
                fontWeight: '600',
                color: colors.textMuted,
                marginBottom: 4,
                letterSpacing: '-0.01em'
              }}>
                Color
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '500',
                color: colors.text
              }}>
                {selectedUsedProduct?.color || ''}
              </div>
            </div>
            <div>
              <div style={{
                fontSize: '11px',
                fontWeight: '600',
                color: colors.textMuted,
                marginBottom: 4,
                letterSpacing: '-0.01em'
              }}>
                Batería
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '600',
                color: selectedUsedProduct?.battery >= 85 ? '#34c759' : selectedUsedProduct?.battery >= 70 ? '#ff9500' : '#ff3b30',
                display: 'flex',
                alignItems: 'center',
                gap: 4
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="4" y="7" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
                  <rect x="18" y="10" width="2" height="4" rx="1" fill="currentColor"/>
                  <rect x="6" y="9" width={`${Math.max(2, (selectedUsedProduct?.battery || 0) * 0.1)}`} height="6" rx="1" fill="currentColor"/>
                </svg>
                {selectedUsedProduct?.battery || 0}%
              </div>
            </div>
          </div>
        </div>

        {usedProducts.length > 1 && (
          <div style={{ marginBottom: 12 }}>
            <label style={{ 
              display: 'block', 
              marginBottom: 8, 
              fontSize: '12px', 
              fontWeight: '600', 
              color: colors.textMuted,
              letterSpacing: '-0.01em'
            }}>
              Seleccionar unidad ({usedProducts.length} disponibles)
            </label>
            <div style={{ position: 'relative' }}>
              <select 
                key={`used-product-select-${theme}-${product.baseModel}-${selectedUsedProduct?.imei}`}
                value={usedProducts.findIndex(p => p.imei === selectedUsedProduct?.imei)}
                onChange={(e) => setSelectedUsedProduct(usedProducts[Number(e.target.value)])}
                style={{ 
                  width: '100%', 
                  padding: '8px 28px 8px 12px', 
                  borderRadius: 8, 
                  border: `1px solid ${colors.border}`,
                  fontSize: '13px',
                  outline: 'none',
                  cursor: 'pointer',
                  background: colors.inputBg,
                  transition: 'all 0.2s ease',
                  fontWeight: '500',
                  color: colors.text,
                  letterSpacing: '-0.01em',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                  WebkitAppearance: 'none',
                  MozAppearance: 'none',
                  appearance: 'none',
                  boxSizing: 'border-box'
                }}
              >
                {usedProducts.map((p, idx) => (
                  <option key={p.imei} value={idx}>
                    {p.variant} • {p.capacity}GB • {p.color} • Batería {p.battery}%
                  </option>
                ))}
              </select>
              <div 
                key={`used-product-arrow-${theme}-${product.baseModel}`}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  color: colors.textMuted,
                  fontSize: '12px'
                }}
              >
                ▼
              </div>
            </div>
          </div>
        )}
        
        <div style={{ 
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginBottom: 12,
          marginTop: 'auto',
          gap: 12
        }}>
        <div 
          style={{ 
            fontSize: '24px', 
            fontWeight: '700',
            color: colors.text,
            letterSpacing: '-0.02em',
            transition: 'all 0.3s ease',
            filter: isAuthenticated ? 'none' : 'blur(8px)',
            cursor: isAuthenticated ? 'default' : 'pointer',
            position: 'relative',
            userSelect: 'none'
          }}
          title={!isAuthenticated ? 'Inicia sesión para ver el precio' : ''}
          onMouseEnter={(e) => {
            if (!isAuthenticated) {
              e.currentTarget.style.filter = 'blur(4px)';
              const tooltip = e.currentTarget.querySelector('[data-tooltip]');
              if (tooltip) {
                tooltip.style.opacity = 1;
              }
            }
          }}
          onMouseLeave={(e) => {
            if (!isAuthenticated) {
              e.currentTarget.style.filter = 'blur(8px)';
              const tooltip = e.currentTarget.querySelector('[data-tooltip]');
              if (tooltip) {
                tooltip.style.opacity = 0;
              }
            }
          }}
        >
          USD ${selectedUsedProduct?.price || product.minPrice}
          {!isAuthenticated && (
            <div 
              data-tooltip
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: '600',
                color: colors.accent,
                opacity: 0,
                transition: 'opacity 0.3s ease',
                pointerEvents: 'none',
                textAlign: 'center',
                padding: '0 8px',
                zIndex: 10
              }}
            >
              Inicia sesión para ver el precio
            </div>
          )}
        </div>
          <div style={{ 
            fontSize: '12px', 
            fontWeight: '500',
            padding: '4px 8px',
            borderRadius: 6,
            background: theme === 'dark' ? 'rgba(255, 193, 7, 0.1)' : 'rgba(255, 152, 0, 0.08)',
            color: theme === 'dark' ? '#ffc107' : '#ff9800'
          }}>
            USADO
          </div>
        </div>
        
        <button 
          onClick={() => {
            if (selectedUsedProduct) {
              onAdd(selectedUsedProduct);
            }
          }} 
        disabled={!selectedUsedProduct}
        style={{ 
          width: '100%',
          padding: '12px 20px', 
          borderRadius: 8, 
          border: 'none',
          background: selectedUsedProduct
            ? (theme === 'dark' ? '#ffc107' : '#ff9800')
            : colors.inputBg,
          color: selectedUsedProduct ? '#000' : colors.textMuted,
          fontWeight: '600',
          cursor: selectedUsedProduct ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s ease',
          fontSize: '14px',
          letterSpacing: '-0.01em',
          opacity: selectedUsedProduct ? 1 : 0.5,
          fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
          marginTop: 0
        }}
        onMouseEnter={(e) => {
          if (selectedUsedProduct) {
            e.currentTarget.style.background = theme === 'dark' ? '#ffca28' : '#ffa726';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }
        }}
        onMouseLeave={(e) => {
          if (selectedUsedProduct) {
            e.currentTarget.style.background = theme === 'dark' ? '#ffc107' : '#ff9800';
            e.currentTarget.style.transform = 'translateY(0)';
          }
        }}
      >
        {selectedUsedProduct ? 'Agregar al carrito' : 'No disponible'}
      </button>
      </article>
    );
  }

  // Detectar si es iPhone 12 para usar el selector de color mejorado
  const isIPhone12 = product?.baseModel?.toLowerCase().includes('iphone 12') || 
                     product?.baseModel?.toLowerCase().includes('iphone12');
  
  // Obtener colores disponibles para este producto específico
  const availableColorsForProduct = product.colors || [];

  return (
    <article 
      style={{ 
        background: colors.cardBg, 
        padding: 24, 
        borderRadius: 20, 
        display: 'flex', 
        flexDirection: 'column',
        boxShadow: colors.shadow,
        border: `1px solid ${colors.border}`,
        transition: 'all 0.4s cubic-bezier(0.28, 0.11, 0.32, 1)',
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-6px)';
        e.currentTarget.style.boxShadow = colors.shadowHover;
        e.currentTarget.style.border = `1px solid ${colors.accent}40`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = colors.shadow;
        e.currentTarget.style.border = `1px solid ${colors.border}`;
      }}
    >
      {(() => {
        try {
            if (!getModel3DPath || typeof getModel3DPath !== 'function') {
            return (
              <ImageCarousel 
                images={product.images} 
                productName={product.baseModel}
                theme={theme}
                selectedColor={selectedColor}
              />
            );
          }
          
          let fullModelName = product.baseModel;
          if (selectedVariant && selectedVariant !== 'Standard') {
            const baseModelLower = product.baseModel.toLowerCase().trim();
            const variantLower = selectedVariant.toLowerCase().trim();
            const variantRegex = new RegExp(`\\b${variantLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
            const baseModelContainsVariant = variantRegex.test(baseModelLower);
            if (!baseModelContainsVariant) {
              fullModelName = `${product.baseModel} ${selectedVariant}`;
            }
          }
          
          const modelPath = getModel3DPath(fullModelName);
          
          if (!modelPath) {
            return (
              <ImageCarousel 
                images={product.images} 
                productName={product.baseModel}
                theme={theme}
                selectedColor={selectedColor}
              />
            );
          }
          
          return (
            <ErrorBoundary fallback={
              <ImageCarousel 
                images={product.images} 
                productName={product.baseModel}
                theme={theme}
                selectedColor={selectedColor}
              />
            }>
              <Product3DViewer
                modelPath={modelPath}
                autoRotate={false}
                backgroundColor={theme === 'dark' ? '#1c1c1e' : '#f5f5f5'}
                height={400}
              />
            </ErrorBoundary>
          );
        } catch (error) {
          return (
            <ImageCarousel 
              images={product.images} 
              productName={product.baseModel}
              theme={theme}
              selectedColor={selectedColor}
            />
          );
        }
      })()}
      
      <div style={{ 
        marginTop: 12,
        marginBottom: 12, 
        fontWeight: 600, 
        fontSize: '18px',
        color: colors.text,
        letterSpacing: '-0.02em',
        lineHeight: '1.3',
        transition: 'color 0.3s ease',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif'
      }}>
        {product.baseModel}
      </div>

      {/* Selectores en fila: primero completo, luego dos juntos */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        marginBottom: 12
      }}>
        {product.variants.length > 1 && (
          <select 
            key={`variant-select-${theme}-${product.baseModel}`}
            value={selectedVariant} 
            onChange={(e) => {
              const newVariant = e.target.value;
              setSelectedVariant(newVariant);
              
              // Verificar si la nueva combinación tiene stock
              const testProducts = product.products.filter(p => 
                p.variant === newVariant &&
                p.capacity === selectedCapacity &&
                p.color === selectedColor
              );
              
              if (testProducts.length === 0) {
                // Buscar una combinación con stock manteniendo el variant nuevo
                const available = findAvailableCombination(newVariant, selectedCapacity, selectedColor);
                setSelectedCapacity(available.capacity);
                setSelectedColor(available.color);
              }
            }}
            style={{ 
              width: '100%', 
              padding: '8px 12px', 
              borderRadius: 8, 
              border: `1px solid ${colors.border}`,
              fontSize: '13px',
              outline: 'none',
              cursor: 'pointer',
              background: colors.inputBg,
              transition: 'all 0.2s ease',
              fontWeight: '500',
              color: colors.text,
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              WebkitAppearance: 'none',
              MozAppearance: 'none',
              appearance: 'none',
              backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='${encodeURIComponent(colors.textMuted)}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 8px center',
              backgroundSize: '12px',
              paddingRight: '28px'
            }}
          >
            {product.variants.map(variant => (
              <option key={variant} value={variant}>{variant}</option>
            ))}
          </select>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <select 
            key={`capacity-select-${theme}-${product.baseModel}`}
            value={selectedCapacity} 
            onChange={(e) => {
              const newCapacity = Number(e.target.value);
              setSelectedCapacity(newCapacity);
              
              // Verificar si la nueva combinación tiene stock
              const testProducts = product.products.filter(p => 
                p.variant === selectedVariant &&
                p.capacity === newCapacity &&
                p.color === selectedColor
              );
              
              if (testProducts.length === 0) {
                // Buscar una combinación con stock manteniendo el capacity nuevo
                const available = findAvailableCombination(selectedVariant, newCapacity, selectedColor);
                setSelectedColor(available.color);
              }
            }}
            style={{ 
              flex: 1,
              padding: '8px 12px', 
              borderRadius: 8, 
              border: `1px solid ${colors.border}`,
              fontSize: '13px',
              outline: 'none',
              cursor: 'pointer',
              background: colors.inputBg,
              transition: 'all 0.2s ease',
              fontWeight: '500',
              color: colors.text,
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              WebkitAppearance: 'none',
              MozAppearance: 'none',
              appearance: 'none',
              backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='${encodeURIComponent(colors.textMuted)}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 8px center',
              backgroundSize: '12px',
              paddingRight: '28px'
            }}
          >
            {product.capacities.map(capacity => (
              <option key={capacity} value={capacity}>{capacity}GB</option>
            ))}
          </select>

          {isIPhone12 ? (
            <ProductColorSelector
              product={product}
              theme={theme}
              colors={colors}
              selectedColor={selectedColor}
              onColorChange={(newColor) => {
                setSelectedColor(newColor);
                
                // Verificar si la nueva combinación tiene stock
                const testProducts = product.products.filter(p => 
                  p.variant === selectedVariant &&
                  p.capacity === selectedCapacity &&
                  p.color === newColor
                );
                
                if (testProducts.length === 0) {
                  // Buscar una combinación con stock manteniendo el color nuevo
                  const available = findAvailableCombination(selectedVariant, selectedCapacity, newColor);
                  setSelectedVariant(available.variant);
                  setSelectedCapacity(available.capacity);
                  setSelectedColor(available.color);
                }
              }}
              availableColors={availableColorsForProduct}
            />
          ) : (
            <select 
              key={`color-select-${theme}-${product.baseModel}`}
              value={selectedColor} 
              onChange={(e) => {
                const newColor = e.target.value;
                setSelectedColor(newColor);
                
                // Verificar si la nueva combinación tiene stock
                const testProducts = product.products.filter(p => 
                  p.variant === selectedVariant &&
                  p.capacity === selectedCapacity &&
                  p.color === newColor
                );
                
                if (testProducts.length === 0) {
                  // Buscar una combinación con stock manteniendo el color nuevo
                  const available = findAvailableCombination(selectedVariant, selectedCapacity, newColor);
                  setSelectedVariant(available.variant);
                  setSelectedCapacity(available.capacity);
                  setSelectedColor(available.color);
                }
              }}
              style={{ 
                flex: 1,
                padding: '8px 12px', 
                borderRadius: 8, 
                border: `1px solid ${colors.border}`,
                fontSize: '13px',
                outline: 'none',
                cursor: 'pointer',
                background: colors.inputBg,
                transition: 'all 0.2s ease',
                fontWeight: '500',
                color: colors.text,
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                WebkitAppearance: 'none',
                MozAppearance: 'none',
                appearance: 'none',
                backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='${encodeURIComponent(colors.textMuted)}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 8px center',
                backgroundSize: '12px',
                paddingRight: '28px'
              }}
            >
              {product.colors.map(color => (
                <option key={color} value={color}>{color}</option>
              ))}
            </select>
          )}
        </div>
      </div>
      
      {/* Precio destacado */}
      <div style={{ 
        display: 'flex',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        marginBottom: 12,
        marginTop: 'auto',
        gap: 12
      }}>
        <div 
          style={{ 
            fontSize: '24px', 
            fontWeight: '700',
            color: colors.text,
            letterSpacing: '-0.02em',
            transition: 'all 0.3s ease',
            filter: isAuthenticated ? 'none' : 'blur(8px)',
            cursor: isAuthenticated ? 'default' : 'pointer',
            position: 'relative',
            userSelect: 'none'
          }}
          title={!isAuthenticated ? 'Inicia sesión para ver el precio' : ''}
          onMouseEnter={(e) => {
            if (!isAuthenticated) {
              e.currentTarget.style.filter = 'blur(4px)';
              const tooltip = e.currentTarget.querySelector('[data-tooltip]');
              if (tooltip) {
                tooltip.style.opacity = 1;
              }
            }
          }}
          onMouseLeave={(e) => {
            if (!isAuthenticated) {
              e.currentTarget.style.filter = 'blur(8px)';
              const tooltip = e.currentTarget.querySelector('[data-tooltip]');
              if (tooltip) {
                tooltip.style.opacity = 0;
              }
            }
          }}
        >
          USD ${price}
          {!isAuthenticated && (
            <div 
              data-tooltip
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: '600',
                color: colors.accent,
                opacity: 0,
                transition: 'opacity 0.3s ease',
                pointerEvents: 'none',
                textAlign: 'center',
                padding: '0 8px'
              }}
            >
              Inicia sesión para ver el precio
            </div>
          )}
        </div>
        <div style={{ 
          fontSize: '12px', 
          fontWeight: '500',
          padding: '4px 10px',
          borderRadius: 12,
          background: stock > 0 
            ? '#4CAF50'
            : (theme === 'dark' ? 'rgba(255, 107, 107, 0.2)' : 'rgba(230, 57, 70, 0.15)'),
          color: stock > 0 
            ? '#fff'
            : (theme === 'dark' ? '#ff6b6b' : '#e63946')
        }}>
          {stock > 0 ? `${stock} ${stock === 1 ? 'disponible' : 'disponibles'}` : 'Sin stock'}
        </div>
      </div>

        {stock > 0 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
            borderRadius: 8,
            padding: '4px',
            marginBottom: 12
          }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setQuantity(Math.max(1, quantity - 1));
              }}
              disabled={quantity <= 1}
              style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                border: 'none',
                background: 'transparent',
                color: quantity > 1 ? colors.text : colors.textMuted,
                cursor: quantity > 1 ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                opacity: quantity > 1 ? 1 : 0.3
              }}
              onMouseEnter={(e) => {
                if (quantity > 1) {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              −
            </button>

            <div style={{
              minWidth: 24,
              textAlign: 'center',
              fontSize: '14px',
              fontWeight: '600',
              color: colors.text,
              letterSpacing: '-0.01em',
              transition: 'color 0.3s ease'
            }}>
              {quantity}
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setQuantity(Math.min(stock, quantity + 1));
              }}
              disabled={quantity >= stock}
              style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                border: 'none',
                background: 'transparent',
                color: quantity < stock ? colors.text : colors.textMuted,
                cursor: quantity < stock ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                opacity: quantity < stock ? 1 : 0.3
              }}
              onMouseEnter={(e) => {
                if (quantity < stock) {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              +
            </button>
          </div>
        )}
        
        {!stock && (
          <div style={{
            height: 44,
            marginBottom: 12
          }} />
        )}
      
      <button 
        onClick={() => {
          if (availableProduct && stock > 0) {
            for (let i = 0; i < quantity; i++) {
              const productToAdd = availableProducts[i];
              if (productToAdd) {
                onAdd(productToAdd);
              }
            }
          }
        }} 
        disabled={!availableProduct || stock === 0}
        style={{ 
          width: '100%',
          padding: '12px 20px', 
          borderRadius: 8, 
          border: 'none',
          background: availableProduct && stock > 0
            ? (theme === 'dark' ? '#007AFF' : '#0071E3')
            : colors.inputBg,
          color: availableProduct && stock > 0
            ? '#fff'
            : colors.textMuted,
          fontWeight: '600',
          cursor: availableProduct && stock > 0 ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s ease',
          fontSize: '14px',
          letterSpacing: '-0.01em',
          opacity: availableProduct && stock > 0 ? 1 : 0.5,
          fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
          marginTop: 0
        }}
        onMouseEnter={(e) => {
          if (availableProduct && stock > 0) {
            e.currentTarget.style.background = theme === 'dark' ? '#0056CC' : '#0066CC';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }
        }}
        onMouseLeave={(e) => {
          if (availableProduct && stock > 0) {
            e.currentTarget.style.background = theme === 'dark' ? '#007AFF' : '#0071E3';
            e.currentTarget.style.transform = 'translateY(0)';
          }
        }}
      >
        {availableProduct && stock > 0 
          ? (quantity > 1 ? `Agregar ${quantity} unidades` : 'Agregar al carrito') 
          : 'No disponible'}
      </button>
    </article>
  );
}

function LoginForm({ theme, colors, onLogin, onClose }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nombre: '',
    nombreFantasia: '',
    telefono: '',
    cuit: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validación adicional para registro
    if (!isLogin) {
      if (!formData.nombre || formData.nombre.trim() === '') {
        toast.error('El nombre es obligatorio');
        return;
      }
      if (!formData.email || formData.email.trim() === '') {
        toast.error('El correo electrónico es obligatorio');
        return;
      }
      if (!formData.email.includes('@')) {
        toast.error('El correo electrónico debe contener un @');
        return;
      }
      if (!formData.password || formData.password.length < 5) {
        toast.error('La contraseña debe tener al menos 5 caracteres');
        return;
      }
    }
    
    setLoading(true);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      let data;
      
      if (isLogin) {
        if (!formData.email || !formData.password) {
          toast.error('Por favor completa todos los campos');
          setLoading(false);
          return;
        }
        data = { email: formData.email.trim(), password: formData.password };
      } else {
        // Limpiar campos vacíos para el registro - enviar null en lugar de undefined para campos opcionales
        const cleanNombreFantasia = formData.nombreFantasia?.trim();
        const cleanTelefono = formData.telefono?.trim();
        const cleanCuit = formData.cuit?.trim();
        
        data = {
          email: formData.email.trim(),
          password: formData.password,
          nombre: formData.nombre.trim(),
        };
        
        // Solo agregar campos opcionales si tienen valor
        if (cleanNombreFantasia && cleanNombreFantasia !== '') {
          data.nombreFantasia = cleanNombreFantasia;
        }
        if (cleanTelefono && cleanTelefono !== '') {
          data.telefono = cleanTelefono;
        }
        if (cleanCuit && cleanCuit !== '') {
          data.cuit = cleanCuit;
        }
      }

      const response = await api.post(endpoint, data);
      onLogin(response.data.user, response.data.access_token);
      toast.success(isLogin ? '¡Bienvenido!' : '¡Cuenta creada exitosamente!');
    } catch (error) {
      let errorMessage = 'Error desconocido';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        // Si el mensaje es un array (errores de validación de NestJS)
        if (Array.isArray(errorData.message)) {
          errorMessage = errorData.message.join(', ');
        } 
        // Si es un string
        else if (typeof errorData.message === 'string') {
          errorMessage = errorData.message;
        }
        // Si hay un campo 'error' con mensaje
        else if (errorData.error && typeof errorData.error === 'string') {
          errorMessage = errorData.error;
        }
        // Si el mensaje está directamente en data
        else if (errorData.message) {
          errorMessage = errorData.message;
        }
      }
      
      // Mensajes más amigables para errores comunes
      if (error.response?.status === 409) {
        errorMessage = 'Este email ya está registrado. ¿Quieres iniciar sesión?';
        toast.error(errorMessage);
        // Sugerir cambiar a login después de 2 segundos
        setTimeout(() => {
          if (confirm('Este email ya está registrado. ¿Quieres iniciar sesión en su lugar?')) {
            setIsLogin(true);
            // Pre-llenar el email en el formulario de login
            setFormData(prev => ({ ...prev, email: formData.email }));
          }
        }, 1500);
        return;
      } else if (error.response?.status === 401) {
        // Error de autenticación (contraseña incorrecta o usuario no encontrado)
        if (isLogin) {
          // Si el mensaje del backend es específico, usarlo; si no, usar mensaje genérico
          if (errorMessage && errorMessage.includes('Contraseña incorrecta')) {
            errorMessage = 'Contraseña incorrecta. Intente nuevamente.';
          } else if (errorMessage && errorMessage.includes('Credenciales inválidas')) {
            errorMessage = 'Email o contraseña incorrectos. Intente nuevamente.';
          } else {
            errorMessage = 'Contraseña incorrecta. Intente nuevamente.';
          }
        } else {
          errorMessage = 'Error de autenticación. Por favor, verifica tus datos.';
        }
      } else if (error.response?.status === 400) {
        if (errorMessage === 'Error desconocido' || errorMessage.includes('Error al crear la cuenta')) {
          errorMessage = 'Por favor, verifica que todos los campos estén completos correctamente.';
        }
      } else if (errorMessage === 'Error desconocido') {
        errorMessage = isLogin 
          ? 'Error al iniciar sesión. Verifica tus credenciales.' 
          : `Error al registrar (${error.response?.status || 'sin respuesta'}). Por favor, verifica los datos e intenta nuevamente.`;
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
      background: colors.bg
    }}>
      <div style={{
        background: colors.cardBg,
        padding: '40px',
        borderRadius: 20,
        boxShadow: colors.shadow,
        border: `1px solid ${colors.border}`,
        width: '100%',
        maxWidth: '450px',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        position: 'relative'
      }}>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: 16,
              right: 16,
              width: 36,
              height: 36,
              borderRadius: '50%',
              border: 'none',
              background: colors.inputBg,
              color: colors.text,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
              fontSize: '18px',
              fontWeight: '600'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(255, 59, 48, 0.2)' : 'rgba(255, 59, 48, 0.1)';
              e.currentTarget.style.color = '#ff3b30';
              e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = colors.inputBg;
              e.currentTarget.style.color = colors.text;
              e.currentTarget.style.transform = 'scale(1)';
            }}
            title="Cerrar"
          >
            ×
          </button>
        )}
        <div style={{
          textAlign: 'center',
          marginBottom: 32
        }}>
          <img 
            src="/logo-ipro.png" 
            alt="iPro Logo"
            style={{
              height: '60px',
              width: 'auto',
              marginBottom: 16,
              filter: theme === 'dark' ? 'drop-shadow(0 2px 8px rgba(0, 113, 227, 0.3))' : 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))'
            }}
          />
          <h1 style={{
            fontSize: '28px',
            fontWeight: '700',
            color: colors.text,
            marginBottom: 8,
            letterSpacing: '-0.02em'
          }}>
            {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
          </h1>
          <p style={{
            fontSize: '15px',
            color: colors.textMuted,
            margin: 0
          }}>
            {isLogin ? 'Ingresa a tu cuenta' : 'Regístrate para comenzar'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div style={{ marginBottom: 20 }}>
                <label style={{
                  display: 'block',
                  marginBottom: 8,
                  fontSize: '14px',
                  fontWeight: '600',
                  color: colors.text
                }}>
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  name="nombre"
                  required={!isLogin}
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Ej: Juan Pérez"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: 12,
                    border: `1px solid ${colors.border}`,
                    background: colors.inputBg,
                    color: colors.text,
                    fontSize: '15px',
                    transition: 'all 0.2s ease',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = colors.accent;
                    e.currentTarget.style.boxShadow = colors.glow;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = colors.border;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
                <div style={{
                  fontSize: '12px',
                  color: colors.textMuted,
                  marginTop: 4
                }}>
                  Ingresa tu nombre y apellido
                </div>
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={{
                  display: 'block',
                  marginBottom: 8,
                  fontSize: '14px',
                  fontWeight: '600',
                  color: colors.text
                }}>
                  Nombre de Fantasía
                </label>
                <input
                  type="text"
                  name="nombreFantasia"
                  value={formData.nombreFantasia}
                  onChange={(e) => setFormData({ ...formData, nombreFantasia: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: 12,
                    border: `1px solid ${colors.border}`,
                    background: colors.inputBg,
                    color: colors.text,
                    fontSize: '15px',
                    transition: 'all 0.2s ease',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = colors.accent;
                    e.currentTarget.style.boxShadow = colors.glow;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = colors.border;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </div>
            </>
          )}

          <div style={{ marginBottom: 20 }}>
            <label style={{
              display: 'block',
              marginBottom: 8,
              fontSize: '14px',
              fontWeight: '600',
              color: colors.text
            }}>
              Correo Electrónico (Email) *
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="ejemplo@correo.com"
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 12,
                border: `1px solid ${colors.border}`,
                background: colors.inputBg,
                color: colors.text,
                fontSize: '15px',
                transition: 'all 0.2s ease',
                outline: 'none',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = colors.accent;
                e.currentTarget.style.boxShadow = colors.glow;
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <div style={{
              fontSize: '12px',
              color: colors.textMuted,
              marginTop: 4
            }}>
              Ingresa tu dirección de correo electrónico completa
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{
              display: 'block',
              marginBottom: 8,
              fontSize: '14px',
              fontWeight: '600',
              color: colors.text
            }}>
              Contraseña *
            </label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Mínimo 5 caracteres"
              minLength={5}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 12,
                border: `1px solid ${colors.border}`,
                background: colors.inputBg,
                color: colors.text,
                fontSize: '15px',
                transition: 'all 0.2s ease',
                outline: 'none',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = colors.accent;
                e.currentTarget.style.boxShadow = colors.glow;
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <div style={{
              fontSize: '12px',
              color: colors.textMuted,
              marginTop: 4
            }}>
              Debe tener al menos 5 caracteres
            </div>
          </div>

          {!isLogin && (
            <>
              <div style={{ marginBottom: 20 }}>
                <label style={{
                  display: 'block',
                  marginBottom: 8,
                  fontSize: '14px',
                  fontWeight: '600',
                  color: colors.text
                }}>
                  Número de Teléfono
                </label>
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={(e) => {
                    // Solo permitir números, espacios, guiones y paréntesis
                    const value = e.target.value.replace(/[^\d\s\-\(\)]/g, '');
                    setFormData({ ...formData, telefono: value });
                  }}
                  placeholder="Ej: 11 1234-5678 o (011) 1234-5678"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: 12,
                    border: `1px solid ${colors.border}`,
                    background: colors.inputBg,
                    color: colors.text,
                    fontSize: '15px',
                    transition: 'all 0.2s ease',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = colors.accent;
                    e.currentTarget.style.boxShadow = colors.glow;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = colors.border;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
                <div style={{
                  fontSize: '12px',
                  color: colors.textMuted,
                  marginTop: 4
                }}>
                  Opcional: Ingresa tu número de teléfono con código de área
                </div>
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{
                  display: 'block',
                  marginBottom: 8,
                  fontSize: '14px',
                  fontWeight: '600',
                  color: colors.text
                }}>
                  CUIT (Clave Única de Identificación Tributaria)
                </label>
                <input
                  type="text"
                  name="cuit"
                  value={formData.cuit}
                  onChange={(e) => {
                    // Solo permitir números y guiones
                    const value = e.target.value.replace(/[^\d\-]/g, '');
                    setFormData({ ...formData, cuit: value });
                  }}
                  placeholder="Ej: 20-12345678-9"
                  maxLength={13}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: 12,
                    border: `1px solid ${colors.border}`,
                    background: colors.inputBg,
                    color: colors.text,
                    fontSize: '15px',
                    transition: 'all 0.2s ease',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = colors.accent;
                    e.currentTarget.style.boxShadow = colors.glow;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = colors.border;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
                <div style={{
                  fontSize: '12px',
                  color: colors.textMuted,
                  marginTop: 4
                }}>
                  Opcional: Formato XX-XXXXXXXX-X (11 dígitos)
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px 24px',
              borderRadius: 12,
              border: 'none',
              background: colors.accent,
              color: '#fff',
              fontSize: '16px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              opacity: loading ? 0.6 : 1,
              marginBottom: 20
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.background = colors.accentHover;
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = colors.shadowHover;
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.currentTarget.style.background = colors.accent;
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }
            }}
          >
            {loading ? 'Cargando...' : (isLogin ? 'Iniciar Sesión' : 'Crear Cuenta')}
          </button>

          <div style={{
            textAlign: 'center',
            fontSize: '14px',
            color: colors.textMuted
          }}>
            {isLogin ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              style={{
                background: 'none',
                border: 'none',
                color: colors.accent,
                cursor: 'pointer',
                fontWeight: '600',
                textDecoration: 'underline',
                fontSize: '14px',
                padding: 0
              }}
            >
              {isLogin ? 'Regístrate' : 'Inicia sesión'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  // ==================== Hooks de Autenticación ====================
  const { isAuthenticated, user, login, logout } = useAuth();
  const { totalItems, set: setBadge } = useCart();

  // ==================== Estados de Tema ====================
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved || 'light';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    setSliderActive(null);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const colors = useMemo(() => theme === 'dark' ? {
    bg: 'linear-gradient(135deg, #0a0a0a 0%, #111111 50%, #0a0a0a 100%)',
    bgSolid: '#0a0a0a',
    headerBg: 'rgba(0, 0, 0, 0.85)',
    cardBg: 'rgba(20, 20, 22, 0.95)',
    sidebarBg: 'rgba(20, 20, 22, 0.95)',
    text: '#f5f5f7',
    textMuted: '#98989d',
    border: 'rgba(255, 255, 255, 0.08)',
    inputBg: 'rgba(255, 255, 255, 0.06)',
    accent: '#007AFF',
    accentHover: '#0051D5',
    shadow: '0 4px 16px rgba(0, 0, 0, 0.4), 0 2px 4px rgba(0, 0, 0, 0.3)',
    shadowHover: '0 12px 32px rgba(0, 122, 255, 0.25), 0 4px 8px rgba(0, 122, 255, 0.15)',
    glow: '0 0 20px rgba(0, 122, 255, 0.15)',
  } : {
    bg: 'linear-gradient(135deg, #fafafa 0%, #ffffff 50%, #fafafa 100%)',
    bgSolid: '#ffffff',
    headerBg: 'rgba(255, 255, 255, 0.92)',
    cardBg: 'rgba(255, 255, 255, 0.98)',
    sidebarBg: 'rgba(255, 255, 255, 0.95)',
    text: '#1d1d1f',
    textMuted: '#86868b',
    border: 'rgba(0, 0, 0, 0.06)',
    inputBg: 'rgba(0, 0, 0, 0.04)',
    accent: '#0071E3',
    accentHover: '#0051D5',
    shadow: '0 2px 12px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04)',
    shadowHover: '0 8px 24px rgba(0, 113, 227, 0.2), 0 4px 8px rgba(0, 113, 227, 0.1)',
    glow: '0 0 20px rgba(0, 113, 227, 0.1)',
  }, [theme]);

  // ==================== Estados de Productos ====================
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // ==================== Estados de Filtros ====================
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 2000 });
  const [currentPriceRange, setCurrentPriceRange] = useState({ min: 0, max: 2000 });
  const [sliderActive, setSliderActive] = useState(null); // 'min' | 'max' | null

  // ==================== Estados de UI (Modales y Dialogs) ====================
  const [showLogin, setShowLogin] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showOffices, setShowOffices] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState({ subtotal: 0, extras: 0, total: 0 });
  const [cartLoading, setCartLoading] = useState(false);

  const toQuery = (f) => Object.entries(f)
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');

  function getModelReleaseOrder(name) {
    const modelMap = {
      'iPhone 16 Pro Max': 16.4,
      'iPhone 16 Pro': 16.3,
      'iPhone 16 Plus': 16.2,
      'iPhone 16': 16.1,
      'iPhone 15 Pro Max': 15.4,
      'iPhone 15 Pro': 15.3,
      'iPhone 15 Plus': 15.2,
      'iPhone 15': 15.1,
      'iPhone 14 Pro Max': 14.4,
      'iPhone 14 Pro': 14.3,
      'iPhone 14 Plus': 14.2,
      'iPhone 14': 14.1,
      'iPhone 13 Pro Max': 13.4,
      'iPhone 13 Pro': 13.3,
      'iPhone 13 mini': 13.2,
      'iPhone 13': 13.1,
      'iPhone 12 Pro Max': 12.4,
      'iPhone 12 Pro': 12.3,
      'iPhone 12 mini': 12.2,
      'iPhone 12': 12.1,
      'iPhone 11 Pro Max': 11.3,
      'iPhone 11 Pro': 11.2,
      'iPhone 11': 11.1,
      'iPhone SE (3rd generation)': 10.3,
      'iPhone SE (2nd generation)': 10.2,
      'iPhone XS Max': 10.1,
      'iPhone XS': 10.0,
      'iPhone XR': 9.9,
      'iPhone X': 9.8,
    };
    return modelMap[name] || 0;
  }

  // Función para obtener la imagen del modelo desde la carpeta ImagenesIphone
  function getModelImage(modelName) {
    if (!modelName) return null;
    
    // Extraer el número del modelo (ej: "iPhone 15" -> 15, "iPhone 14 Pro" -> 14)
    const match = modelName.match(/iPhone\s+(\d+)/i);
    if (!match) return null;
    
    const modelNumber = match[1];
    
    // Mapear el número del modelo al nombre del archivo (respetando mayúsculas/minúsculas exactas)
    const imageMap = {
      '11': '/ImagenesIphone/Iphone 11.png',
      '12': '/ImagenesIphone/iphone 12.png',
      '13': '/ImagenesIphone/iphone 13.png',
      '14': '/ImagenesIphone/iphone 14.png',
      '15': '/ImagenesIphone/iphone 15.png',
    };
    
    return imageMap[modelNumber] || null;
  }


  // ==================== Función Resetear Filtros ====================
  function clear() {
    setFilters({});
    setSortBy('newest');
    setCurrentPriceRange({ min: priceRange.min, max: priceRange.max });
  }

  // ==================== Funciones de Productos ====================
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = toQuery(filters);
      const { data } = await api.get(`/products/grouped${qs ? `?${qs}` : ''}`);
      
      // Usar solo la imagen del modelo, sin las otras imágenes
      const itemsWithImages = data.items.map(item => {
        const modelImage = getModelImage(item.baseModel);
        
        return {
          ...item,
          images: modelImage ? [modelImage] : []
        };
      });
      
      // Ordenar los productos según sortBy
      let sortedItems = [...itemsWithImages];
      
      // Función helper para obtener precio mínimo
      const getMinPrice = (item) => {
        if (item.minPrice && item.minPrice > 0) return item.minPrice;
        if (item.products && item.products.length > 0) {
          const prices = item.products
            .map(p => p.price)
            .filter(p => p != null && p > 0 && isFinite(p));
          if (prices.length > 0) return Math.min(...prices);
        }
        return Infinity;
      };
      
      // Función helper para obtener precio máximo
      // IMPORTANTE: Usar SOLO los precios que vienen del backend (item.products[].price)
      // No confiar en item.maxPrice o item.minPrice ya que pueden no reflejar los precios reales
      const getMaxPrice = (item) => {
        // Obtener TODOS los precios de productos individuales del backend
        if (item.products && item.products.length > 0) {
          const prices = item.products
            .map(p => {
              // Asegurarse de que el precio sea un número válido
              const price = typeof p.price === 'number' ? p.price : Number(p.price);
              return price;
            })
            .filter(p => p != null && p > 0 && isFinite(p) && p < 2000000); // Filtrar precios inválidos o extremos
          
          if (prices.length > 0) {
            const calculatedMax = Math.max(...prices);
            return calculatedMax;
          }
        }
        
        // Fallback: usar maxPrice del backend solo si no hay productos individuales
        if (item.maxPrice && item.maxPrice > 0 && item.maxPrice < 2000000) {
          return item.maxPrice;
        }
        
        // Último fallback: usar minPrice
        if (item.minPrice && item.minPrice > 0 && item.minPrice < 2000000) {
          return item.minPrice;
        }
        
        return -Infinity;
      };
      
      switch (sortBy) {
        case 'newest':
          sortedItems.sort((a, b) => getModelReleaseOrder(b.baseModel) - getModelReleaseOrder(a.baseModel));
          break;
        case 'oldest':
          sortedItems.sort((a, b) => getModelReleaseOrder(a.baseModel) - getModelReleaseOrder(b.baseModel));
          break;
        case 'cheapest':
          sortedItems.sort((a, b) => {
            const priceA = getMinPrice(a);
            const priceB = getMinPrice(b);
            return priceA - priceB;
          });
          break;
        case 'expensive':
          // Calcular precios máximos para todos los items antes de ordenar
          const itemsWithMaxPrice = sortedItems.map(item => ({
            item,
            maxPrice: getMaxPrice(item)
          }));
          
          // Ordenar por precio máximo (de mayor a menor)
          itemsWithMaxPrice.sort((a, b) => {
            if (a.maxPrice === b.maxPrice) return 0;
            return b.maxPrice - a.maxPrice;
          });
          
          // Extraer los items ordenados
          sortedItems = itemsWithMaxPrice.map(({ item }) => item);
          
          break;
      }
      
      setItems(sortedItems);
      setTotal(data.total);
      setFilteredItems(sortedItems);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy]);

  async function add(p) {
    // Verificar autenticación antes de agregar productos
    if (!isAuthenticated) {
      toast.error('Debes iniciar sesión para agregar productos al carrito');
      setShowLogin(true);
      return;
    }

    if (p.condition === 'USADO') {
      const confirmed = await new Promise((resolve) => {
        setConfirmDialog({
          message: `Agregar "${p.fullName}" (USADO) al pedido?`,
          onConfirm: () => {
            setConfirmDialog(null);
            resolve(true);
          },
          onCancel: () => {
            setConfirmDialog(null);
            resolve(false);
          }
        });
      });
      if (!confirmed) return;
    }

    try {
      const { data } = await api.post('/orders/current/items', { 
        productId: p.imei, 
        qty: 1 
      });
      
      toast.success('Producto añadido con éxito');
      // Recargar carrito primero para actualizar cartItems y luego productos para actualizar el stock
      await loadCart();
      await load();
    } catch (error) {
      console.error('Error adding product:', error);
      if (error.response?.status === 401) {
        toast.error('Tu sesión ha expirado. Por favor, inicia sesión nuevamente');
        setShowLogin(true);
      } else {
        toast.error(error.response?.data?.message || 'Error al agregar producto');
      }
    }
  }

  // ==================== Funciones de Carrito ====================
  async function loadCart() {
    // No intentar cargar el carrito si no está autenticado
    if (!isAuthenticated) {
      setCartItems([]);
      setCartSummary({ subtotal: 0, extras: 0, total: 0 });
      setBadge(0);
      return;
    }

    setCartLoading(true);
    try {
      const { data } = await api.get('/orders/current/items');
      setCartItems(data.items);
      setCartSummary({
        subtotal: data.subtotal,
        extras: data.extras,
        total: data.total
      });
      setBadge(data.items.length);
    } catch (error) {
      // Solo mostrar error si no es un 401 (no autorizado)
      if (error.response?.status !== 401) {
        console.error('Error loading cart:', error);
        toast.error('Error al cargar el carrito');
      }
      // Si es 401, simplemente limpiar el carrito
      setCartItems([]);
      setCartSummary({ subtotal: 0, extras: 0, total: 0 });
      setBadge(0);
    } finally {
      setCartLoading(false);
    }
  }

  async function removeCartItem(imei) {
    try {
      await api.delete(`/orders/current/items/${imei}`);
      await loadCart();
      await load();
      toast.success('Producto eliminado del carrito');
    } catch (error) {
      console.error('Error removing item:', error);
      toast.error(error.response?.data?.message || 'Error al eliminar producto');
    }
  }

  async function clearCart() {
    const confirmed = await new Promise((resolve) => {
      setConfirmDialog({
        message: '¿Está seguro de que desea limpiar todo el carrito?',
        onConfirm: () => {
          setConfirmDialog(null);
          resolve(true);
        },
        onCancel: () => {
          setConfirmDialog(null);
          resolve(false);
        }
      });
    });
    if (!confirmed) return;
    
    try {
      await api.delete('/orders/current/items');
      await loadCart();
      await load();
      toast.success('Carrito limpiado');
    } catch (error) {
      console.error('Error clearing cart:', error);
      toast.error('Error al limpiar el carrito');
    }
  }

  async function confirmOrder() {
    const confirmed = await new Promise((resolve) => {
      setConfirmDialog({
        message: '¿Confirmar este pedido? Esta acción no se puede deshacer.',
        onConfirm: () => {
          setConfirmDialog(null);
          resolve(true);
        },
        onCancel: () => {
          setConfirmDialog(null);
          resolve(false);
        }
      });
    });
    if (!confirmed) return;

    try {
      await api.post('/orders/current/confirm');
      toast.success('Pedido confirmado exitosamente');
      setShowCart(false);
      await Promise.all([loadCart(), load()]);
      setBadge(0);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al confirmar pedido');
    }
  }

  const calculatedPriceRange = useMemo(() => {
    if (items.length === 0) {
      return { min: 0, max: 2000 };
    }
    
    const allPrices = items.flatMap(item => {
      const prices = [];
      if (item.products && item.products.length > 0) {
        item.products.forEach(product => {
          const price = typeof product.price === 'number' ? product.price : Number(product.price);
          if (price && price > 0 && price < 2000000 && isFinite(price) && 
              product.availability && 
              product.availability !== 'Vendido' && 
              (product.availability === 'Deposito' || product.availability === 'Local')) {
            prices.push(price);
          }
        });
      }
      return prices;
    }).filter(price => price > 0 && price < 2000000 && isFinite(price));
    
    if (allPrices.length === 0) {
      return { min: 0, max: 2000 };
    }
    
    const minPrice = Math.min(...allPrices);
    const maxPrice = Math.max(...allPrices);
    
    return {
      min: Math.max(0, Math.floor(minPrice)),
      max: Math.ceil(maxPrice)
    };
  }, [items]);

  useEffect(() => {
    if (calculatedPriceRange.min !== priceRange.min || calculatedPriceRange.max !== priceRange.max) {
      setPriceRange(calculatedPriceRange);
      setCurrentPriceRange({
        min: calculatedPriceRange.min,
        max: calculatedPriceRange.max
      });
    }
  }, [calculatedPriceRange, priceRange]);

  useEffect(() => {
    const filtered = items.filter(item => {
      const productPrices = [];
      if (item.minPrice) productPrices.push(item.minPrice);
      if (item.maxPrice) productPrices.push(item.maxPrice);
      if (item.products && item.products.length > 0) {
        item.products.forEach(product => {
          if (product.price) productPrices.push(product.price);
        });
      }
      
      if (productPrices.length === 0) return false;
      
      return productPrices.some(price => 
        price >= currentPriceRange.min && price <= currentPriceRange.max
      );
    });
    
    let sortedFiltered = [...filtered];
    
    const getMinPrice = (item) => {
      if (item.minPrice && item.minPrice > 0) return item.minPrice;
      if (item.products && item.products.length > 0) {
        const prices = item.products
          .map(p => p.price)
          .filter(p => p != null && p > 0 && isFinite(p));
        if (prices.length > 0) return Math.min(...prices);
      }
      return Infinity;
    };
    
    const getMaxPrice = (item) => {
      if (item.products && item.products.length > 0) {
        const prices = item.products
          .map(p => {
            const price = typeof p.price === 'number' ? p.price : Number(p.price);
            return price;
          })
          .filter(p => p != null && p > 0 && isFinite(p) && p < 2000000);
        
        if (prices.length > 0) {
          return Math.max(...prices);
        }
      }
      
      if (item.maxPrice && item.maxPrice > 0 && item.maxPrice < 2000000) {
        return item.maxPrice;
      }
      
      if (item.minPrice && item.minPrice > 0 && item.minPrice < 2000000) {
        return item.minPrice;
      }
      
      return -Infinity;
    };
    
    switch (sortBy) {
      case 'newest':
        sortedFiltered.sort((a, b) => getModelReleaseOrder(b.baseModel) - getModelReleaseOrder(a.baseModel));
        break;
      case 'oldest':
        sortedFiltered.sort((a, b) => getModelReleaseOrder(a.baseModel) - getModelReleaseOrder(b.baseModel));
        break;
      case 'cheapest':
        sortedFiltered.sort((a, b) => {
          const priceA = getMinPrice(a);
          const priceB = getMinPrice(b);
          return priceA - priceB;
        });
        break;
      case 'expensive':
        // Calcular precios máximos para todos los items antes de ordenar
        const filteredWithMaxPrice = sortedFiltered.map(item => ({
          item,
          maxPrice: getMaxPrice(item)
        }));
        
        // Ordenar por precio máximo (de mayor a menor)
        filteredWithMaxPrice.sort((a, b) => {
          if (a.maxPrice === b.maxPrice) return 0;
          return b.maxPrice - a.maxPrice;
        });
        
        sortedFiltered = filteredWithMaxPrice.map(({ item }) => item);
        break;
    }
    
    setFilteredItems(sortedFiltered);
  }, [items, currentPriceRange, sortBy]);

  // Calcular posiciones de handles del slider
  const minHandlePosition = useMemo(() => {
    return ((currentPriceRange.min - priceRange.min) / (priceRange.max - priceRange.min)) * 100;
  }, [currentPriceRange.min, priceRange]);

  const maxHandlePosition = useMemo(() => {
    return ((currentPriceRange.max - priceRange.min) / (priceRange.max - priceRange.min)) * 100;
  }, [currentPriceRange.max, priceRange]);

  const activeBarLeft = useMemo(() => minHandlePosition, [minHandlePosition]);
  const activeBarWidth = useMemo(() => maxHandlePosition - minHandlePosition, [minHandlePosition, maxHandlePosition]);

  // Z-index dinámicos: cuando un slider está activo, tiene prioridad
  const minSliderZIndex = sliderActive === 'min' ? 10 : (sliderActive === 'max' ? 8 : 9);
  const maxSliderZIndex = sliderActive === 'max' ? 10 : (sliderActive === 'min' ? 8 : 9);

  // Funciones helper para manejar el arrastre de los handles
  const createHandleDragHandler = useCallback((type) => {
    return (e) => {
      e.preventDefault();
      e.stopPropagation();
      setSliderActive(type);
      
      const sliderContainer = e.currentTarget.parentElement;
      
      const handleMove = (moveEvent) => {
        const rect = sliderContainer.getBoundingClientRect();
        const clientX = moveEvent.touches ? moveEvent.touches[0].clientX : moveEvent.clientX;
        const percent = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
        const newValue = Math.round(priceRange.min + (percent / 100) * (priceRange.max - priceRange.min));
        
        if (type === 'min') {
          setCurrentPriceRange(prev => {
            const clampedValue = Math.max(priceRange.min, Math.min(newValue, prev.max - 1));
            return { ...prev, min: clampedValue };
          });
        } else {
          setCurrentPriceRange(prev => {
            const clampedValue = Math.max(prev.min + 1, Math.min(newValue, priceRange.max));
            return { ...prev, max: clampedValue };
          });
        }
      };
      
      const handleUp = () => {
        document.removeEventListener('mousemove', handleMove);
        document.removeEventListener('touchmove', handleMove);
        document.removeEventListener('mouseup', handleUp);
        document.removeEventListener('touchend', handleUp);
        setTimeout(() => setSliderActive(null), 150);
      };
      
      document.addEventListener('mousemove', handleMove);
      document.addEventListener('touchmove', handleMove);
      document.addEventListener('mouseup', handleUp);
      document.addEventListener('touchend', handleUp);
    };
  }, [priceRange]);

  const handleMinDrag = useMemo(() => createHandleDragHandler('min'), [createHandleDragHandler]);
  const handleMaxDrag = useMemo(() => createHandleDragHandler('max'), [createHandleDragHandler]);

  const filtersString = useMemo(() => JSON.stringify(filters), [filters]);

  useEffect(() => {
    load();
  }, [filtersString, sortBy]);

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (sliderActive) {
        setTimeout(() => {
          setSliderActive(null);
        }, 100);
      }
    };

    if (sliderActive) {
      document.addEventListener('mouseup', handleGlobalMouseUp);
      document.addEventListener('touchend', handleGlobalMouseUp);
      
      return () => {
        document.removeEventListener('mouseup', handleGlobalMouseUp);
        document.removeEventListener('touchend', handleGlobalMouseUp);
      };
    }
  }, [sliderActive]);

  useEffect(() => {
    if (isAuthenticated) {
      loadCart();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (showCart && isAuthenticated) {
      loadCart();
    }
  }, [showCart, isAuthenticated]);

  // ==================== Render ====================

  if (showLogin) {
    return <LoginForm 
      theme={theme} 
      colors={colors} 
      onLogin={(user, token) => { 
        login(user, token); 
        setShowLogin(false); 
      }} 
      onClose={() => setShowLogin(false)}
    />;
  }

  return (
    <div style={{ 
      background: colors.bg, 
      minHeight: '100vh',
      transition: 'background 0.4s cubic-bezier(0.28, 0.11, 0.32, 1)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif',
      position: 'relative',
      scrollBehavior: 'auto'
    }}>
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: colors.cardBg,
            color: colors.text,
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: `1px solid ${colors.border}`,
            borderRadius: '12px',
            padding: '16px 24px',
          },
        }}
      />
      
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: theme === 'dark' 
          ? 'linear-gradient(135deg, rgba(15, 25, 45, 0.5) 0%, rgba(10, 20, 35, 0.5) 100%)' 
          : 'linear-gradient(135deg, rgba(240, 248, 255, 0.5) 0%, rgba(230, 240, 255, 0.5) 100%)',
        backdropFilter: 'saturate(180%) blur(40px)',
        WebkitBackdropFilter: 'saturate(180%) blur(40px)',
        borderBottom: `1px solid ${colors.border}`,
        transition: 'all 0.4s cubic-bezier(0.28, 0.11, 0.32, 1)',
        boxShadow: theme === 'dark' 
          ? '0 4px 20px rgba(0, 0, 0, 0.3), inset 0 -1px 0 rgba(255, 255, 255, 0.05)' 
          : '0 2px 16px rgba(0, 0, 0, 0.08), inset 0 -1px 0 rgba(0, 0, 0, 0.04)'
      }}>
          <div style={{
            display: 'flex',
            gap: 28,
            alignItems: 'center',
            padding: '16px 40px',
            maxWidth: '1440px',
            margin: '0 auto'
          }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginRight: 16
          }}>
            <img 
              src="/logo-ipro.png" 
              alt="iPro Logo"
              style={{
                height: '52px',
                width: 'auto',
                objectFit: 'contain',
                filter: theme === 'dark' ? 'drop-shadow(0 2px 8px rgba(0, 113, 227, 0.3))' : 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))'
              }}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div style={{
              display: 'none',
              width: 44,
              height: 44,
              background: colors.accent,
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              fontWeight: '600',
              color: '#fff',
              letterSpacing: '-0.5px'
            }}>
              iP
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button 
              onClick={() => setFilters(f => ({ ...f, brand: 'Apple' }))} 
              style={{ 
                padding: '10px 22px', 
                borderRadius: 20, 
                background: filters.brand === 'Apple' 
                  ? theme === 'dark' 
                    ? 'linear-gradient(135deg, #ffffff 0%, #f5f5f7 100%)' 
                    : 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)'
                  : colors.inputBg, 
                color: filters.brand === 'Apple' 
                  ? theme === 'dark' ? '#000000' : '#ffffff'
                  : colors.text,
                border: filters.brand === 'Apple' ? 'none' : `1px solid ${colors.border}`,
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '14px',
                letterSpacing: '-0.01em',
                transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                boxShadow: filters.brand === 'Apple' 
                  ? theme === 'dark' 
                    ? '0 4px 12px rgba(255, 255, 255, 0.15)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.15)'
                  : 'none'
              }}
              onMouseEnter={(e) => {
                if (filters.brand !== 'Apple') {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = theme === 'dark' 
                    ? '0 4px 12px rgba(255, 255, 255, 0.05)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.06)';
                } else {
                  e.currentTarget.style.transform = 'translateY(-1px) scale(1.02)';
                }
              }}
              onMouseLeave={(e) => {
                if (filters.brand !== 'Apple') {
                  e.currentTarget.style.background = colors.inputBg;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                } else {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                }
              }}
            >
              Apple
            </button>
            
            <button 
              onClick={() => setFilters(f => ({ ...f, brand: 'Samsung' }))} 
              style={{ 
                padding: '10px 22px', 
                borderRadius: 20, 
                background: filters.brand === 'Samsung' 
                  ? theme === 'dark' 
                    ? 'linear-gradient(135deg, #ffffff 0%, #f5f5f7 100%)' 
                    : 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)'
                  : colors.inputBg, 
                color: filters.brand === 'Samsung' 
                  ? theme === 'dark' ? '#000000' : '#ffffff'
                  : colors.text,
                border: filters.brand === 'Samsung' ? 'none' : `1px solid ${colors.border}`,
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '14px',
                letterSpacing: '-0.01em',
                transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                boxShadow: filters.brand === 'Samsung' 
                  ? theme === 'dark' 
                    ? '0 4px 12px rgba(255, 255, 255, 0.15)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.15)'
                  : 'none'
              }}
              onMouseEnter={(e) => {
                if (filters.brand !== 'Samsung') {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = theme === 'dark' 
                    ? '0 4px 12px rgba(255, 255, 255, 0.05)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.06)';
                } else {
                  e.currentTarget.style.transform = 'translateY(-1px) scale(1.02)';
                }
              }}
              onMouseLeave={(e) => {
                if (filters.brand !== 'Samsung') {
                  e.currentTarget.style.background = colors.inputBg;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                } else {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                }
              }}
            >
              Samsung
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button 
              onClick={() => setFilters(f => {
                const newF = { ...f };
                delete newF.condition;
                return newF;
              })} 
              style={{ 
                padding: '10px 22px', 
                borderRadius: 20, 
                background: !filters.condition && Object.keys(filters).length === 0
                  ? theme === 'dark' 
                    ? 'linear-gradient(135deg, #ffffff 0%, #f5f5f7 100%)' 
                    : 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)'
                  : colors.inputBg, 
                color: !filters.condition && Object.keys(filters).length === 0
                  ? theme === 'dark' ? '#000000' : '#ffffff'
                  : colors.text,
                border: !filters.condition && Object.keys(filters).length === 0 ? 'none' : `1px solid ${colors.border}`,
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '14px',
                letterSpacing: '-0.01em',
                transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                boxShadow: !filters.condition && Object.keys(filters).length === 0
                  ? theme === 'dark' 
                    ? '0 4px 12px rgba(255, 255, 255, 0.15)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.15)'
                  : 'none'
              }}
              onMouseEnter={(e) => {
                if (filters.condition) {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = theme === 'dark' 
                    ? '0 4px 12px rgba(255, 255, 255, 0.05)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.06)';
                } else {
                  e.currentTarget.style.transform = 'translateY(-1px) scale(1.02)';
                }
              }}
              onMouseLeave={(e) => {
                if (filters.condition) {
                  e.currentTarget.style.background = colors.inputBg;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                } else {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                }
              }}
            >
              Todos
            </button>
            
            <button 
              onClick={() => setFilters(f => ({ ...f, condition: 'NUEVO' }))} 
              style={{ 
                padding: '10px 22px', 
                borderRadius: 20, 
                background: filters.condition === 'NUEVO'
                  ? theme === 'dark' 
                    ? 'linear-gradient(135deg, #ffffff 0%, #f5f5f7 100%)' 
                    : 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)'
                  : colors.inputBg, 
                color: filters.condition === 'NUEVO'
                  ? theme === 'dark' ? '#000000' : '#ffffff'
                  : colors.text,
                border: filters.condition === 'NUEVO' ? 'none' : `1px solid ${colors.border}`,
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '14px',
                letterSpacing: '-0.01em',
                transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                boxShadow: filters.condition === 'NUEVO' 
                  ? theme === 'dark' 
                    ? '0 4px 12px rgba(255, 255, 255, 0.15)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.15)'
                  : 'none'
              }}
              onMouseEnter={(e) => {
                if (filters.condition !== 'NUEVO') {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = theme === 'dark' 
                    ? '0 4px 12px rgba(255, 255, 255, 0.05)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.06)';
                } else {
                  e.currentTarget.style.transform = 'translateY(-1px) scale(1.02)';
                }
              }}
              onMouseLeave={(e) => {
                if (filters.condition !== 'NUEVO') {
                  e.currentTarget.style.background = colors.inputBg;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                } else {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                }
              }}
            >
              Nuevo
            </button>
            
            <button 
              onClick={() => setFilters(f => ({ ...f, condition: 'USADO' }))} 
              style={{ 
                padding: '10px 22px', 
                borderRadius: 20, 
                background: filters.condition === 'USADO'
                  ? theme === 'dark' 
                    ? 'linear-gradient(135deg, #ffffff 0%, #f5f5f7 100%)' 
                    : 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)'
                  : colors.inputBg, 
                color: filters.condition === 'USADO'
                  ? theme === 'dark' ? '#000000' : '#ffffff'
                  : colors.text,
                border: filters.condition === 'USADO' ? 'none' : `1px solid ${colors.border}`,
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '14px',
                letterSpacing: '-0.01em',
                transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                boxShadow: filters.condition === 'USADO' 
                  ? theme === 'dark' 
                    ? '0 4px 12px rgba(255, 255, 255, 0.15)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.15)'
                  : 'none'
              }}
              onMouseEnter={(e) => {
                if (filters.condition !== 'USADO') {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = theme === 'dark' 
                    ? '0 4px 12px rgba(255, 255, 255, 0.05)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.06)';
                } else {
                  e.currentTarget.style.transform = 'translateY(-1px) scale(1.02)';
                }
              }}
              onMouseLeave={(e) => {
                if (filters.condition !== 'USADO') {
                  e.currentTarget.style.background = colors.inputBg;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                } else {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                }
              }}
            >
              Usado
            </button>
          </div>
          
          <input 
            placeholder="Buscar productos..." 
            value={filters.q || ''} 
            onChange={e => setFilters(f => ({ ...f, q: e.target.value }))}
            style={{ 
              flex: 1, 
              padding: '12px 20px', 
              borderRadius: 22, 
              border: `1px solid ${colors.border}`,
              fontSize: '14px',
              outline: 'none',
              transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
              background: colors.inputBg,
              color: colors.text,
              fontWeight: '400',
              letterSpacing: '-0.01em',
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)';
              e.target.style.border = `1px solid ${colors.accent}`;
              e.target.style.boxShadow = colors.glow;
            }}
            onBlur={(e) => {
              e.target.style.background = colors.inputBg;
              e.target.style.border = `1px solid ${colors.border}`;
              e.target.style.boxShadow = 'none';
            }}
          />
          
          <div style={{ 
            color: colors.textMuted, 
            fontSize: '14px', 
            fontWeight: '400',
            padding: '10px 18px',
            whiteSpace: 'nowrap',
            letterSpacing: '-0.01em',
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
          }}>
            {filteredItems.length} {filteredItems.length === 1 ? 'resultado' : 'resultados'} {Object.keys(filters).length > 0 || currentPriceRange.min !== priceRange.min || currentPriceRange.max !== priceRange.max ? 'encontrados' : ''}
          </div>

          <button
            onClick={() => setShowCart(true)}
            title="Ver carrito"
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              border: 'none',
              background: colors.inputBg,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
              color: colors.text,
              position: 'relative'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = colors.inputBg;
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>
              <path d="M3 6h18"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            {totalItems > 0 && (
              <div style={{
                position: 'absolute',
                top: -4,
                right: -4,
                minWidth: 18,
                height: 18,
                borderRadius: 9,
                background: colors.accent,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: '600',
                padding: '0 4px',
                border: `2px solid ${theme === 'dark' ? colors.bgSolid : '#fff'}`,
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
              }}>
                {totalItems > 99 ? '99+' : totalItems}
              </div>
            )}
          </button>

          <button
            onClick={() => setShowSettings(true)}
            title="Configuración"
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              border: 'none',
              background: colors.inputBg,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
              color: colors.text
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
              e.currentTarget.style.transform = 'scale(1.05) rotate(90deg)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = colors.inputBg;
              e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z"/>
            </svg>
          </button>

          {!isAuthenticated && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 14px 6px 6px',
              background: colors.inputBg,
              borderRadius: 980,
              transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)'
            }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: colors.textMuted,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                fontWeight: '500',
                color: '#fff'
              }}>
                I
              </div>
              <div>
                <div style={{ 
                  fontSize: '13px', 
                  fontWeight: '500', 
                  color: colors.text,
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
                }}>
                  Invitado
                </div>
                <div style={{ 
                  fontSize: '11px', 
                  color: colors.textMuted,
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
                }}>
                  Sin sesión
                </div>
              </div>
            </div>
          )}

          {isAuthenticated && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '6px 16px',
              borderRadius: 20,
              background: colors.inputBg,
              border: `1px solid ${colors.border}`
            }}>
              <div style={{
                fontSize: '13px',
                color: colors.textMuted,
                fontWeight: '500'
              }}>
                {user?.nombre || user?.email || 'Usuario'}
              </div>
            </div>
          )}

          <button
            onClick={() => {
              logout();
              setCartItems([]);
              setCartSummary({ subtotal: 0, extras: 0, total: 0 });
              setBadge(0);
              setShowCart(false);
              toast.success('Sesión cerrada');
            }}
            title="Cerrar Sesión"
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              border: 'none',
              background: colors.inputBg,
              cursor: 'pointer',
              display: isAuthenticated ? 'flex' : 'none',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
              color: colors.text
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(255, 59, 48, 0.2)' : 'rgba(255, 59, 48, 0.1)';
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.color = '#ff3b30';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = colors.inputBg;
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.color = colors.text;
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
          
          {!isAuthenticated && (
            <button
              onClick={() => setShowLogin(true)}
              style={{
                padding: '10px 20px',
                borderRadius: 20,
                border: 'none',
                background: colors.accent,
                color: '#fff',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px',
                transition: 'all 0.3s ease',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = colors.accentHover;
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = colors.accent;
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                <polyline points="10 17 15 12 10 7"/>
                <line x1="15" y1="12" x2="3" y2="12"/>
              </svg>
              Iniciar Sesión
            </button>
          )}
          
          {isAuthenticated && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 14px 6px 6px',
              background: colors.inputBg,
              borderRadius: 980,
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = colors.inputBg;
            }}
            >
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: colors.accent,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                fontWeight: '500',
                color: '#fff'
              }}>
                {user?.nombre?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <div style={{ 
                  fontSize: '13px', 
                  fontWeight: '500', 
                  color: colors.text,
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
                }}>
                  {user?.nombre || 'Usuario Mayorista'}
                </div>
                <div style={{ 
                  fontSize: '11px', 
                  color: colors.textMuted,
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
                }}>
                  Activo
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <section style={{
        padding: '60px 16px 40px',
        maxWidth: '1600px',
        margin: '0 auto',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '280px',
        height: '280px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {/* Logo de Apple animado que cambia a ipro */}
        <div 
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '120px',
            height: '120px',
            zIndex: 0,
            pointerEvents: 'none',
            opacity: 0.15,
            animation: 'appleGoldGlow 8s ease-in-out infinite',
            transition: 'transform 0.3s ease, color 0.3s ease',
            willChange: 'transform, opacity, filter'
          }}
          className="apple-logo-container"
        >
          {/* Logo de Apple (inicial) */}
          <svg 
            viewBox="0 0 24 24" 
            fill="currentColor"
            style={{
              width: '100%',
              height: '100%',
              color: theme === 'dark' ? '#f5f5f7' : '#1d1d1f',
              transition: 'color 0.3s ease, opacity 0.3s ease',
              opacity: 1,
              position: 'absolute',
              top: 0,
              left: 0,
              animation: 'appleFadeOut 8s ease-in-out infinite',
              willChange: 'opacity, transform'
            }}
            className="apple-svg"
          >
            <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
          </svg>
          
          {/* Logo de ipro (aparece al agrandarse) */}
          <img
            src="/logo-ipro.png"
            alt="iPro Logo"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              opacity: 0,
              position: 'absolute',
              top: 0,
              left: 0,
              animation: 'iproFadeIn 8s ease-in-out infinite',
              willChange: 'opacity, transform, filter',
              imageRendering: 'auto'
            }}
            className="ipro-logo"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>

        <RevealOnScroll direction="up" delay={0.1}>
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
            zIndex: 2,
            width: '100%',
            height: 'clamp(56px, 8vw, 96px)'
          }}>
            {/* Texto IphoneCBA */}
            <h1 
              style={{
                fontSize: 'clamp(56px, 8vw, 96px)',
                fontWeight: '800',
                letterSpacing: '-0.04em',
                margin: '0',
                lineHeight: '1.05',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
                color: theme === 'dark' ? '#f5f5f7' : '#1d1d1f',
                position: 'relative',
                zIndex: 2,
                transition: 'all 0.4s cubic-bezier(0.28, 0.11, 0.32, 1)',
                cursor: 'default',
                WebkitTextStroke: '0.5px',
                WebkitTextStrokeColor: theme === 'dark' ? 'rgba(0, 122, 255, 0.2)' : 'rgba(0, 113, 227, 0.2)',
                WebkitTextFillColor: theme === 'dark' ? '#f5f5f7' : '#1d1d1f',
                textShadow: theme === 'dark' ? `
                  0 0 2px rgba(0, 122, 255, 0.15),
                  0 0 4px rgba(0, 122, 255, 0.1),
                  0 2px 4px rgba(0, 0, 0, 0.3)
                ` : `
                  0 0 2px rgba(0, 113, 227, 0.15),
                  0 0 4px rgba(0, 113, 227, 0.1),
                  0 2px 4px rgba(0, 0, 0, 0.04)
                `,
                filter: 'blur(0.1px)'
              }}
              className="gold-text-border"
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.textShadow = theme === 'dark' ? `
                  0 0 4px rgba(0, 122, 255, 0.25),
                  0 0 8px rgba(0, 122, 255, 0.15),
                  0 2px 4px rgba(0, 0, 0, 0.3)
                ` : `
                  0 0 4px rgba(0, 113, 227, 0.25),
                  0 0 8px rgba(0, 113, 227, 0.15),
                  0 2px 4px rgba(0, 0, 0, 0.04)
                `;
                e.currentTarget.style.WebkitTextStrokeColor = theme === 'dark' ? 'rgba(0, 122, 255, 0.35)' : 'rgba(0, 113, 227, 0.35)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.textShadow = theme === 'dark' ? `
                  0 0 2px rgba(0, 122, 255, 0.15),
                  0 0 4px rgba(0, 122, 255, 0.1),
                  0 2px 4px rgba(0, 0, 0, 0.3)
                ` : `
                  0 0 2px rgba(0, 113, 227, 0.15),
                  0 0 4px rgba(0, 113, 227, 0.1),
                  0 2px 4px rgba(0, 0, 0, 0.04)
                `;
                e.currentTarget.style.WebkitTextStrokeColor = theme === 'dark' ? 'rgba(0, 122, 255, 0.2)' : 'rgba(0, 113, 227, 0.2)';
              }}
            >
              IphoneCBA
            </h1>
          </div>
        </RevealOnScroll>
        
        <RevealOnScroll direction="up" delay={0.2}>
          <div style={{
            fontSize: '14px',
            color: colors.textMuted,
            fontWeight: '600',
            letterSpacing: '0.12em',
            marginTop: '12px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
            position: 'relative',
            zIndex: 2,
            textTransform: 'uppercase',
            opacity: 0.85,
            transition: 'opacity 0.3s ease'
          }}>
            MARKETPLACE DE CELULARES
          </div>
        </RevealOnScroll>
      </section>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '260px 1fr', 
        gap: 24, 
        padding: '0 16px 24px',
        maxWidth: '1600px',
        margin: '0 auto',
        minHeight: 'calc(100vh - 350px)',
        height: 'auto'
      }}>
        <aside style={{ 
          background: colors.sidebarBg, 
          padding: 16, 
          borderRadius: 12,
          height: 'fit-content',
          maxHeight: 'calc(100vh - 120px)',
          border: `1px solid ${colors.border}`,
          overflowY: 'auto',
          boxShadow: colors.shadow,
          position: 'sticky',
          top: 90,
          backdropFilter: 'saturate(180%) blur(40px)',
          WebkitBackdropFilter: 'saturate(180%) blur(40px)',
          transition: 'all 0.35s cubic-bezier(0.28, 0.11, 0.32, 1)'
        }}>
          <h3 style={{ 
            margin: '0 0 20px 0', 
            color: colors.text, 
            fontSize: '19px', 
            fontWeight: '600',
            letterSpacing: '-0.019em',
            transition: 'color 0.3s ease',
            paddingBottom: 16,
            borderBottom: `1px solid ${colors.border}`,
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif'
          }}>
            Filtros
          </h3>
          
          <div style={{ marginBottom: 20, position: 'relative' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: 8, 
              fontSize: '13px', 
              fontWeight: '600', 
              color: colors.text,
              letterSpacing: '-0.01em',
              transition: 'color 0.3s ease'
            }}>
              Ordenar por
            </label>
            <div style={{ position: 'relative' }}>
              <select 
                key={`sort-select-${theme}`}
                value={sortBy} 
                onChange={e => setSortBy(e.target.value)} 
                style={{ 
                  width: '100%', 
                  padding: '10px 36px 10px 14px', 
                  borderRadius: 10, 
                  border: `1px solid ${colors.border}`,
                  fontSize: '14px',
                  outline: 'none',
                  cursor: 'pointer',
                  background: colors.inputBg,
                  transition: 'all 0.25s cubic-bezier(0.28, 0.11, 0.32, 1)',
                  fontWeight: '400',
                  color: colors.text,
                  letterSpacing: '-0.01em',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                  WebkitAppearance: 'none',
                  MozAppearance: 'none',
                  appearance: 'none',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => {
                  e.target.style.border = `1px solid ${colors.accent}`;
                  e.target.style.boxShadow = colors.glow;
                }}
                onBlur={(e) => {
                  e.target.style.border = `1px solid ${colors.border}`;
                  e.target.style.boxShadow = 'none';
                }}
              >
                <option value="newest">Más nuevo</option>
                <option value="oldest">Más antiguo</option>
                <option value="cheapest">Más barato</option>
                <option value="expensive">Más caro</option>
              </select>
              <div 
                key={`sort-arrow-${theme}`}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  color: colors.textMuted,
                  fontSize: '12px'
                }}
              >
                ▼
              </div>
            </div>
          </div>
          
          <div style={{ marginBottom: 20, position: 'relative' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: 8, 
              fontSize: '13px', 
              fontWeight: '600', 
              color: colors.text,
              letterSpacing: '-0.01em',
              transition: 'color 0.3s ease'
            }}>
              Color
            </label>
            <div style={{ position: 'relative' }}>
              <select 
                key={`color-select-filter-${theme}`}
                value={filters.color || ''} 
                onChange={e => setFilters(f => ({ ...f, color: e.target.value || undefined }))} 
                style={{ 
                  width: '100%', 
                  padding: '10px 36px 10px 14px', 
                  borderRadius: 10, 
                  border: `1px solid ${colors.border}`,
                  fontSize: '14px',
                  outline: 'none',
                  cursor: 'pointer',
                  background: colors.inputBg,
                  transition: 'all 0.25s cubic-bezier(0.28, 0.11, 0.32, 1)',
                  fontWeight: '400',
                  color: colors.text,
                  letterSpacing: '-0.01em',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                  WebkitAppearance: 'none',
                  MozAppearance: 'none',
                  appearance: 'none',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => {
                  e.target.style.border = `1px solid ${colors.accent}`;
                  e.target.style.boxShadow = colors.glow;
                }}
                onBlur={(e) => {
                  e.target.style.border = `1px solid ${colors.border}`;
                  e.target.style.boxShadow = 'none';
                }}
              >
                <option value="">Todos los colores</option>
                <option value="morado">Morado</option>
                <option value="blanco">Blanco</option>
                <option value="grafito">Grafito</option>
                <option value="azul">Azul</option>
                <option value="negro">Negro</option>
                <option value="amarillo">Amarillo</option>
              </select>
              <div 
                key={`color-arrow-${theme}`}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  color: colors.textMuted,
                  fontSize: '12px'
                }}
              >
                ▼
              </div>
            </div>
          </div>
          
          <div style={{ marginBottom: 20 }}>
            <label style={{ 
              display: 'block', 
              marginBottom: 8, 
              fontSize: '13px', 
              fontWeight: '600', 
              color: colors.text,
              letterSpacing: '-0.01em',
              transition: 'color 0.3s ease'
            }}>
              Precio
            </label>
            <div style={{ padding: '8px 0' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: 16,
                fontSize: '13px',
                fontWeight: '500',
                color: colors.text
              }}>
                <span>${currentPriceRange.min.toLocaleString('es-AR')}</span>
                <span style={{ fontSize: '11px', color: colors.textMuted }}>—</span>
                <span>${currentPriceRange.max.toLocaleString('es-AR')}</span>
              </div>
              <div key={`slider-container-${theme}`} style={{ 
                position: 'relative', 
                padding: '20px 0', 
                marginBottom: 12,
                height: '60px',
                display: 'flex',
                alignItems: 'center'
              }}>
                {/* Barra de fondo */}
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: 0,
                  right: 0,
                  height: '4px',
                  background: theme === 'dark' 
                    ? 'rgba(255, 255, 255, 0.1)' 
                    : 'rgba(0, 0, 0, 0.1)',
                  borderRadius: '2px',
                  transform: 'translateY(-50%)',
                  zIndex: 1
                }}>
                  {/* Barra activa */}
                  <div style={{
                    position: 'absolute',
                    left: `${activeBarLeft}%`,
                    width: `${activeBarWidth}%`,
                    height: '100%',
                    background: colors.accent,
                    borderRadius: '2px',
                    transition: sliderActive ? 'none' : 'all 0.1s ease'
                  }} />
                </div>
                
                {/* Handle mínimo con logo - interactivo */}
                <div 
                  onMouseDown={handleMinDrag}
                  onTouchStart={handleMinDrag}
                  style={{
                    position: 'absolute',
                    left: `calc(${minHandlePosition}% - 12px)`,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 10,
                    pointerEvents: 'auto',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    background: theme === 'dark' ? 'rgba(255, 255, 255, 0.95)' : '#ffffff',
                    border: `2px solid ${colors.accent}`,
                    boxShadow: theme === 'dark' 
                      ? '0 2px 8px rgba(0, 0, 0, 0.4), 0 0 12px rgba(0, 122, 255, 0.2)' 
                      : '0 2px 8px rgba(0, 0, 0, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: sliderActive === 'min' ? 'none' : 'left 0.1s ease',
                    cursor: 'grab',
                    touchAction: 'none'
                  }}
                  onMouseDownCapture={(e) => {
                    e.currentTarget.style.cursor = 'grabbing';
                  }}
                  onMouseUpCapture={(e) => {
                    e.currentTarget.style.cursor = 'grab';
                  }}
                >
                  <img 
                    src="/logo-ipro.png" 
                    alt=""
                    style={{
                      width: '18px',
                      height: 'auto',
                      objectFit: 'contain',
                      pointerEvents: 'none',
                      userSelect: 'none'
                    }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.style.background = colors.accent;
                    }}
                  />
                </div>
                
                {/* Handle máximo con logo - interactivo */}
                <div 
                  onMouseDown={handleMaxDrag}
                  onTouchStart={handleMaxDrag}
                  style={{
                    position: 'absolute',
                    left: `calc(${maxHandlePosition}% - 12px)`,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 10,
                    pointerEvents: 'auto',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    background: theme === 'dark' ? 'rgba(255, 255, 255, 0.95)' : '#ffffff',
                    border: `2px solid ${colors.accent}`,
                    boxShadow: theme === 'dark' 
                      ? '0 2px 8px rgba(0, 0, 0, 0.4), 0 0 12px rgba(0, 122, 255, 0.2)' 
                      : '0 2px 8px rgba(0, 0, 0, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: sliderActive === 'max' ? 'none' : 'left 0.1s ease',
                    cursor: 'grab',
                    touchAction: 'none'
                  }}
                  onMouseDownCapture={(e) => {
                    e.currentTarget.style.cursor = 'grabbing';
                  }}
                  onMouseUpCapture={(e) => {
                    e.currentTarget.style.cursor = 'grab';
                  }}
                >
                  <img 
                    src="/logo-ipro.png" 
                    alt=""
                    style={{
                      width: '18px',
                      height: 'auto',
                      objectFit: 'contain',
                      pointerEvents: 'none',
                      userSelect: 'none'
                    }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.style.background = colors.accent;
                    }}
                  />
                </div>
                
                {/* Inputs range ocultos como respaldo - solo interactivos en áreas pequeñas alrededor de los handles */}
                <input
                  key={`min-slider-${theme}-${minSliderZIndex}`}
                  type="range"
                  min={priceRange.min}
                  max={priceRange.max}
                  value={currentPriceRange.min}
                  onChange={(e) => {
                    const newMin = parseInt(e.target.value);
                    if (newMin < currentPriceRange.max) {
                      setCurrentPriceRange({ ...currentPriceRange, min: newMin });
                    }
                  }}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: `calc(${minHandlePosition}% - 30px)`,
                    width: '60px',
                    height: '60px',
                    transform: 'translateY(-50%)',
                    margin: 0,
                    padding: 0,
                    outline: 'none',
                    WebkitAppearance: 'none',
                    appearance: 'none',
                    background: 'transparent',
                    zIndex: 5,
                    cursor: 'pointer',
                    opacity: 0,
                    pointerEvents: 'auto'
                  }}
                />
                
                <input
                  key={`max-slider-${theme}-${maxSliderZIndex}`}
                  type="range"
                  min={priceRange.min}
                  max={priceRange.max}
                  value={currentPriceRange.max}
                  onChange={(e) => {
                    const newMax = parseInt(e.target.value);
                    if (newMax > currentPriceRange.min) {
                      setCurrentPriceRange({ ...currentPriceRange, max: newMax });
                    }
                  }}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: `calc(${maxHandlePosition}% - 30px)`,
                    width: '60px',
                    height: '60px',
                    transform: 'translateY(-50%)',
                    margin: 0,
                    padding: 0,
                    outline: 'none',
                    WebkitAppearance: 'none',
                    appearance: 'none',
                    background: 'transparent',
                    zIndex: 5,
                    cursor: 'pointer',
                    opacity: 0,
                    pointerEvents: 'auto'
                  }}
                />
                
                {/* Estilos CSS para los sliders */}
                <style key={`slider-styles-${theme}`}>{`
                  input[type="range"] {
                    -webkit-appearance: none;
                    appearance: none;
                    margin: 0;
                    padding: 0;
                  }
                  input[type="range"]:focus {
                    outline: none;
                  }
                  input[type="range"]::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: transparent;
                    cursor: pointer;
                    border: none;
                    box-shadow: none;
                    margin-top: -28px;
                    position: relative;
                    z-index: 100;
                  }
                  input[type="range"]::-moz-range-thumb {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: transparent;
                    cursor: pointer;
                    border: none;
                    box-shadow: none;
                    position: relative;
                    z-index: 100;
                  }
                  input[type="range"]::-webkit-slider-runnable-track {
                    height: 4px;
                    background: transparent;
                    cursor: pointer;
                    width: 100%;
                  }
                  input[type="range"]::-moz-range-track {
                    height: 4px;
                    background: transparent;
                    cursor: pointer;
                    width: 100%;
                  }
                  input[type="range"]::-moz-range-progress {
                    background: transparent;
                  }
                  select option {
                    background: ${theme === 'dark' ? '#141416' : '#ffffff'};
                    color: ${theme === 'dark' ? '#f5f5f7' : '#1d1d1f'};
                  }
                `}</style>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginTop: 8
              }}>
                <div style={{ fontSize: '11px', color: colors.textMuted }}>
                  Rango: ${currentPriceRange.min} - ${currentPriceRange.max}
                </div>
                {(currentPriceRange.min !== priceRange.min || currentPriceRange.max !== priceRange.max) && (
                  <button
                    onClick={() => {
                      setCurrentPriceRange({ min: priceRange.min, max: priceRange.max });
                    }}
                    style={{
                      fontSize: '11px',
                      color: colors.accent,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '4px 8px',
                      borderRadius: 6,
                      fontWeight: '500',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = theme === 'dark' 
                        ? 'rgba(0, 122, 255, 0.1)' 
                        : 'rgba(0, 113, 227, 0.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'none';
                    }}
                  >
                    Resetear
                  </button>
                )}
              </div>
            </div>
          </div>
          
          <div style={{ marginBottom: 20 }}>
            <label style={{ 
              display: 'block', 
              marginBottom: 8, 
              fontSize: '13px', 
              fontWeight: '600',
              color: colors.text,
              letterSpacing: '-0.01em',
              transition: 'color 0.3s ease'
            }}>
              Estado
            </label>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}>
              <label style={{ 
                display: 'flex', 
                alignItems: 'center', 
                fontSize: '14px', 
                cursor: 'pointer',
                padding: '10px 14px',
                borderRadius: 10,
                background: filters.condition === 'NUEVO' 
                  ? theme === 'dark' ? 'rgba(10, 132, 255, 0.12)' : 'rgba(0, 113, 227, 0.08)'
                  : colors.inputBg,
                border: `1px solid ${filters.condition === 'NUEVO' ? colors.accent : colors.border}`,
                transition: 'all 0.25s cubic-bezier(0.28, 0.11, 0.32, 1)',
                fontWeight: '400',
                color: filters.condition === 'NUEVO' ? colors.accent : colors.text,
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
              }}>
                <input 
                  type="radio" 
                  name="cond" 
                  checked={filters.condition === 'NUEVO'}
                  onChange={() => setFilters(f => ({ ...f, condition: 'NUEVO' }))}
                  style={{ 
                    marginRight: 10,
                    accentColor: colors.accent
                  }}
                />
                Nuevo
              </label>
              <label style={{ 
                display: 'flex', 
                alignItems: 'center', 
                fontSize: '14px', 
                cursor: 'pointer',
                padding: '10px 14px',
                borderRadius: 10,
                background: filters.condition === 'USADO' 
                  ? theme === 'dark' ? 'rgba(10, 132, 255, 0.12)' : 'rgba(0, 113, 227, 0.08)'
                  : colors.inputBg,
                border: `1px solid ${filters.condition === 'USADO' ? colors.accent : colors.border}`,
                transition: 'all 0.25s cubic-bezier(0.28, 0.11, 0.32, 1)',
                fontWeight: '400',
                color: filters.condition === 'USADO' ? colors.accent : colors.text,
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
              }}>
                <input 
                  type="radio" 
                  name="cond" 
                  checked={filters.condition === 'USADO'}
                  onChange={() => setFilters(f => ({ ...f, condition: 'USADO' }))}
                  style={{ 
                    marginRight: 10,
                    accentColor: colors.accent
                  }}
                />
                Usado
              </label>
              {filters.condition && (
                <button 
                  onClick={() => setFilters(f => ({ ...f, condition: undefined }))} 
                  style={{ 
                    marginTop: 2, 
                    fontSize: 12, 
                    background: 'none',
                    border: 'none',
                    color: colors.textMuted,
                    cursor: 'pointer',
                    fontWeight: '500',
                    textAlign: 'left',
                    padding: '6px 0',
                    textDecoration: 'none',
                    letterSpacing: '-0.01em',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = colors.accent}
                  onMouseLeave={(e) => e.currentTarget.style.color = colors.textMuted}
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>
          
          <button 
            onClick={clear} 
            style={{ 
              marginTop: 20, 
              padding: '10px 16px', 
              borderRadius: 10, 
              border: `1px solid ${colors.border}`,
              background: colors.inputBg,
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '400',
              width: '100%',
              transition: 'all 0.25s cubic-bezier(0.28, 0.11, 0.32, 1)',
              color: colors.textMuted,
              letterSpacing: '-0.01em',
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = colors.accent;
              e.currentTarget.style.color = '#fff';
              e.currentTarget.style.borderColor = colors.accent;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = colors.inputBg;
              e.currentTarget.style.color = colors.textMuted;
              e.currentTarget.style.borderColor = colors.border;
            }}
          >
            Limpiar filtros
          </button>
        </aside>

        <main style={{ 
          display: 'grid', 
          gap: 20, 
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          alignItems: 'start',
          justifyContent: 'center',
          paddingBottom: 20,
          minHeight: '600px'
        }}>
          {loading ? (
            <div style={{ 
              gridColumn: '1 / -1', 
              textAlign: 'center', 
              padding: '80px 40px',
              color: colors.textMuted,
              fontSize: '17px',
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
            }}>
              Cargando productos...
            </div>
          ) : filteredItems.length === 0 ? (
            <div style={{ 
              gridColumn: '1 / -1', 
              textAlign: 'center', 
              padding: '80px 40px',
              color: colors.textMuted,
              fontSize: '17px',
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
            }}>
              0 resultados encontrados
            </div>
          ) : (
            filteredItems.map(p => (
              <GroupedProductCard
                key={p.baseModel}
                product={p}
                theme={theme}
                colors={colors}
                onAdd={add}
                isAuthenticated={isAuthenticated}
                getModel3DPath={getModel3DPath}
                cartItems={cartItems}
                sortBy={sortBy}
              />
            ))
          )}
        </main>
      </div>

      {/* Footer */}
      <footer style={{
        background: theme === 'dark' 
          ? 'linear-gradient(135deg, #0a0a0a 0%, #111111 100%)' 
          : 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
        borderTop: `1px solid ${colors.border}`,
        padding: '60px 20px 40px',
        marginTop: '80px'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 48,
          paddingBottom: 40,
          borderBottom: `1px solid ${colors.border}`,
          marginBottom: 40
        }}>
          {/* Columna 1: Información de la empresa */}
          <div style={{ gridColumn: 'span 2' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 20
            }}>
              <img 
                src="/logo-ipro.png" 
                alt="iPro Logo"
                style={{
                  width: 40,
                  height: 40,
                  objectFit: 'contain'
                }}
              />
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: colors.text,
                letterSpacing: '-0.02em'
              }}>
                iPro
              </div>
            </div>
            <p style={{
              fontSize: '14px',
              color: colors.textMuted,
              lineHeight: '1.6',
              marginBottom: 24,
              maxWidth: '280px'
            }}>
              iPro es sinónimo de tecnología y estilo. Un espacio diseñado para ofrecer productos premium con atención personalizada.
            </p>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}>
              <a 
                href="https://www.google.com/maps/search/?api=1&query=San+Luis+145,+X5000+Córdoba,+Argentina"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: '14px',
                  color: colors.textMuted,
                  textDecoration: 'none',
                  transition: 'color 0.2s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = colors.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = colors.textMuted;
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>San Luis 145, X5000 Córdoba</span>
              </a>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: '14px',
                color: colors.textMuted
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>9am a 13pm y 14pm a 19pm</span>
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: '14px',
                color: colors.textMuted
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <a 
                  href="mailto:ipro.info@gmail.com"
                  style={{
                    color: colors.textMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = colors.accent;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = colors.textMuted;
                  }}
                >
                  ipro.info@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Columna 2: Información */}
          <div>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '700',
              color: colors.text,
              marginBottom: 20,
              letterSpacing: '-0.01em'
            }}>
              Información
            </h3>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              marginBottom: 20
            }}>
              <a 
                href="#"
                style={{
                  fontSize: '14px',
                  color: colors.textMuted,
                  textDecoration: 'none',
                  transition: 'color 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = colors.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = colors.textMuted;
                }}
              >
                Home
              </a>
              <a 
                href="#"
                style={{
                  fontSize: '14px',
                  color: colors.textMuted,
                  textDecoration: 'none',
                  transition: 'color 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = colors.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = colors.textMuted;
                }}
              >
                Ayuda
              </a>
              <a 
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setShowCart(true);
                }}
                style={{
                  fontSize: '14px',
                  color: colors.textMuted,
                  textDecoration: 'none',
                  transition: 'color 0.2s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = colors.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = colors.textMuted;
                }}
              >
                Mis Pedidos
              </a>
            </div>
            
            {/* Mapa pequeño */}
            <div style={{
              borderRadius: 12,
              overflow: 'hidden',
              border: `1px solid ${colors.border}`,
              boxShadow: theme === 'dark' 
                ? '0 4px 12px rgba(0, 0, 0, 0.2)' 
                : '0 2px 8px rgba(0, 0, 0, 0.08)',
              marginTop: 8,
              marginBottom: 16
            }}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3404.6811152211367!2d-64.19159742362464!3d-31.42291079656814!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9432a38b41d1c3b1%3A0xfc30b9bb3c28033e!2siPhone%20Cordoba%20-%20Ventas%20y%20servicio%20tecnico!5e0!3m2!1ses!2sar!4v1764627056352!5m2!1ses!2sar"
                width="100%"
                height="200"
                style={{
                  border: 0,
                  display: 'block'
                }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Ubicación iPro - San Luis 145, X5000 Córdoba"
              ></iframe>
            </div>

            {/* Botón Ver nuestras oficinas */}
            <button
              onClick={() => setShowOffices(true)}
              style={{
                width: '100%',
                padding: '10px 16px',
                borderRadius: 10,
                border: `1px solid ${colors.border}`,
                background: colors.inputBg,
                color: colors.text,
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = colors.accent;
                e.currentTarget.style.color = '#fff';
                e.currentTarget.style.borderColor = colors.accent;
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = colors.inputBg;
                e.currentTarget.style.color = colors.text;
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              Ver nuestras oficinas
            </button>
          </div>

          {/* Columna 3: Seguinos! */}
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 24
            }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: '700',
                color: colors.text,
                letterSpacing: '-0.01em'
              }}>
                Seguinos!
              </h3>
              <div style={{
                display: 'flex',
                gap: 12
              }}>
                <a
                  href="https://www.instagram.com/iphonecordoba1/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none',
                    transition: 'transform 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </a>
                <a
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: theme === 'dark' ? '#4285F4' : '#4285F4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none',
                    transition: 'transform 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                </a>
              </div>
            </div>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 4
              }}>
                <span style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: colors.text
                }}>
                  Google
                </span>
                <span style={{
                  fontSize: '14px',
                  color: colors.textMuted
                }}>
                  Reviews
                </span>
              </div>
              <div style={{
                display: 'flex',
                gap: 2
              }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="#FFC107"
                    stroke="none"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>

      {showSettings && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: theme === 'dark' 
              ? 'rgba(0, 0, 0, 0.75)' 
              : 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            animation: 'fadeIn 0.2s ease'
          }}
          onClick={() => setShowSettings(false)}
        >
          <div 
            style={{
              background: colors.cardBg,
              borderRadius: 24,
              padding: 32,
              maxWidth: 500,
              width: '90%',
              boxShadow: theme === 'dark' 
                ? '0 24px 48px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.2)' 
                : '0 24px 48px rgba(0,0,0,0.2), 0 0 1px rgba(0,0,0,0.1)',
              backdropFilter: 'blur(20px)',
              border: `1px solid ${colors.border}`,
              animation: 'slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 32,
              paddingBottom: 24,
              borderBottom: `1px solid ${colors.border}`
            }}>
              <h2 style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 700,
                color: colors.text,
                letterSpacing: '-0.02em'
              }}>
                Preferencias
              </h2>
              <button
                onClick={() => setShowSettings(false)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  border: 'none',
                  background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                  color: colors.text
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)';
                  e.currentTarget.style.transform = 'scale(1.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            {/* Opciones de Configuración */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              
              {/* Opción: Tema */}
              <div>
                <div style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: colors.text,
                  marginBottom: 12,
                  letterSpacing: '-0.01em'
                }}>
                  Apariencia
                </div>
                
                {/* Toggle de Tema */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 12
                }}>
                  <button
                    onClick={() => setTheme('light')}
                    style={{
                      padding: '14px 20px',
                      borderRadius: 12,
                      border: `1px solid ${theme === 'light' ? '#3b82f6' : colors.border}`,
                      background: theme === 'light' 
                        ? theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.08)'
                        : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                      fontWeight: 600,
                      fontSize: 14,
                      color: theme === 'light' ? '#3b82f6' : colors.text
                    }}
                    onMouseEnter={(e) => {
                      if (theme !== 'light') {
                        e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (theme !== 'light') {
                        e.currentTarget.style.borderColor = colors.border;
                      }
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="5"/>
                      <line x1="12" y1="1" x2="12" y2="3"/>
                      <line x1="12" y1="21" x2="12" y2="23"/>
                      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                      <line x1="1" y1="12" x2="3" y2="12"/>
                      <line x1="21" y1="12" x2="23" y2="12"/>
                      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                    </svg>
                    Claro
                  </button>
                  <button
                    onClick={() => setTheme('dark')}
                    style={{
                      padding: '14px 20px',
                      borderRadius: 12,
                      border: `1px solid ${theme === 'dark' ? '#3b82f6' : colors.border}`,
                      background: theme === 'dark' 
                        ? 'rgba(59, 130, 246, 0.1)'
                        : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                      fontWeight: 600,
                      fontSize: 14,
                      color: theme === 'dark' ? '#3b82f6' : colors.text
                    }}
                    onMouseEnter={(e) => {
                      if (theme !== 'dark') {
                        e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (theme !== 'dark') {
                        e.currentTarget.style.borderColor = colors.border;
                      }
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                    </svg>
                    Oscuro
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {showCart && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: theme === 'dark' 
              ? 'rgba(0, 0, 0, 0.75)' 
              : 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            animation: 'fadeIn 0.2s ease',
            padding: '20px'
          }}
          onClick={() => setShowCart(false)}
        >
          <div 
            style={{
              background: colors.cardBg,
              borderRadius: 24,
              padding: 0,
              maxWidth: 800,
              width: '100%',
              maxHeight: '90vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: theme === 'dark' 
                ? '0 24px 48px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.2)' 
                : '0 24px 48px rgba(0,0,0,0.2), 0 0 1px rgba(0,0,0,0.1)',
              backdropFilter: 'blur(20px)',
              border: `1px solid ${colors.border}`,
              animation: 'slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '24px 32px',
              borderBottom: `1px solid ${colors.border}`
            }}>
              <h2 style={{
                margin: 0,
                fontSize: 28,
                fontWeight: 700,
                color: colors.text,
                letterSpacing: '-0.02em'
              }}>
                Pedido
              </h2>
              <button
                onClick={() => setShowCart(false)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  border: 'none',
                  background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                  color: colors.text
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)';
                  e.currentTarget.style.transform = 'scale(1.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            {/* Items List */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '24px 32px'
            }}>
              {cartLoading ? (
                <div style={{
                  textAlign: 'center',
                  padding: '60px 20px',
                  color: colors.textMuted,
                  fontSize: '16px'
                }}>
                  Cargando productos...
                </div>
              ) : cartItems.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '60px 20px',
                  color: colors.textMuted,
                  fontSize: '16px'
                }}>
                  El carrito está vacío
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {cartItems.map((item) => (
                    <div
                      key={item.imei}
                      style={{
                        display: 'flex',
                        gap: 16,
                        padding: 16,
                        borderRadius: 16,
                        background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                        border: `1px solid ${colors.border}`,
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)';
                      }}
                    >
                      <div style={{
                        width: 80,
                        height: 80,
                        borderRadius: 12,
                        background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        flexShrink: 0
                      }}>
                        {item.image ? (
                          <img 
                            src={item.image} 
                            alt={item.model}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'contain',
                              padding: '8px'
                            }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={colors.textMuted} strokeWidth="1.5">
                            <rect x="5" y="2" width="14" height="20" rx="2" stroke="currentColor"/>
                            <path d="M12 18h.01" stroke="currentColor" strokeLinecap="round"/>
                          </svg>
                        )}
                      </div>
                      
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: '16px',
                          fontWeight: 600,
                          color: colors.text,
                          marginBottom: 4,
                          letterSpacing: '-0.01em'
                        }}>
                          {item.model} {item.capacity}GB
                        </div>
                        <div style={{
                          fontSize: '13px',
                          color: colors.textMuted,
                          marginBottom: 8
                        }}>
                          Color: {item.color}
                        </div>
                        <div style={{
                          fontSize: '13px',
                          color: colors.textMuted,
                          marginBottom: 12
                        }}>
                          {item.quantity} x ${item.price}
                        </div>
                      </div>

                      <button
                        onClick={() => removeCartItem(item.imei)}
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          border: 'none',
                          background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s ease',
                          color: colors.text,
                          flexShrink: 0,
                          alignSelf: 'flex-start'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#ff3b30';
                          e.currentTarget.style.color = '#fff';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)';
                          e.currentTarget.style.color = colors.text;
                        }}
                        title="Eliminar"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Summary */}
            <div style={{
              padding: '24px 32px',
              borderTop: `1px solid ${colors.border}`,
              background: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 12,
                fontSize: '15px',
                color: colors.textMuted
              }}>
                <span>Subtotal:</span>
                <span>U$D {cartSummary.subtotal.toFixed(2)}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 12,
                fontSize: '15px',
                color: colors.textMuted
              }}>
                <span>Extras:</span>
                <span>U$D {cartSummary.extras.toFixed(2)}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 24,
                fontSize: '20px',
                fontWeight: 700,
                color: colors.text,
                paddingTop: 16,
                borderTop: `1px solid ${colors.border}`
              }}>
                <span>Total:</span>
                <span>USD {cartSummary.total.toFixed(2)}</span>
              </div>

              {/* Action Buttons */}
              <div style={{
                display: 'flex',
                gap: 12
              }}>
                <button
                  onClick={clearCart}
                  disabled={cartItems.length === 0}
                  style={{
                    flex: 1,
                    padding: '14px 20px',
                    borderRadius: 12,
                    border: 'none',
                    background: cartItems.length === 0 
                      ? colors.inputBg 
                      : theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                    color: cartItems.length === 0 ? colors.textMuted : colors.text,
                    fontWeight: 600,
                    cursor: cartItems.length === 0 ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    fontSize: '15px',
                    opacity: cartItems.length === 0 ? 0.5 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (cartItems.length > 0) {
                      e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (cartItems.length > 0) {
                      e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)';
                    }
                  }}
                >
                  Limpiar Lista
                </button>
                <button
                  onClick={confirmOrder}
                  disabled={cartItems.length === 0}
                  style={{
                    flex: 1,
                    padding: '14px 20px',
                    borderRadius: 12,
                    border: 'none',
                    background: cartItems.length === 0 
                      ? colors.inputBg 
                      : colors.accent,
                    color: cartItems.length === 0 ? colors.textMuted : '#fff',
                    fontWeight: 600,
                    cursor: cartItems.length === 0 ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    fontSize: '15px',
                    opacity: cartItems.length === 0 ? 0.5 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (cartItems.length > 0) {
                      e.currentTarget.style.background = colors.accentHover;
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (cartItems.length > 0) {
                      e.currentTarget.style.background = colors.accent;
                      e.currentTarget.style.transform = 'translateY(0)';
                    }
                  }}
                >
                  Realizar Encargo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Oficinas */}
      {showOffices && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: theme === 'dark' 
              ? 'rgba(0, 0, 0, 0.85)' 
              : 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            animation: 'modalBackdropFadeIn 0.4s cubic-bezier(0.28, 0.11, 0.32, 1) forwards',
            padding: '20px',
            overflow: 'hidden'
          }}
          onClick={() => setShowOffices(false)}
        >
          {/* Fondo animado */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: theme === 'dark'
              ? 'radial-gradient(circle at 20% 50%, rgba(0, 132, 255, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(88, 86, 214, 0.12) 0%, transparent 50%), radial-gradient(circle at 40% 20%, rgba(255, 59, 48, 0.08) 0%, transparent 50%)'
              : 'radial-gradient(circle at 20% 50%, rgba(0, 113, 227, 0.12) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(88, 86, 214, 0.1) 0%, transparent 50%), radial-gradient(circle at 40% 20%, rgba(255, 59, 48, 0.06) 0%, transparent 50%)',
            backgroundSize: '200% 200%',
            animation: 'gradientShift 15s ease infinite',
            pointerEvents: 'none'
          }} />
          
          {/* Partículas flotantes */}
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: theme === 'dark' ? `${20 + i * 15}px` : `${15 + i * 10}px`,
                height: theme === 'dark' ? `${20 + i * 15}px` : `${15 + i * 10}px`,
                borderRadius: '50%',
                background: theme === 'dark'
                  ? `rgba(${i % 2 === 0 ? '0, 132, 255' : '88, 86, 214'}, ${0.15 + i * 0.05})`
                  : `rgba(${i % 2 === 0 ? '0, 113, 227' : '88, 86, 214'}, ${0.1 + i * 0.03})`,
                filter: 'blur(8px)',
                top: `${15 + i * 12}%`,
                left: `${10 + i * 15}%`,
                animation: `particleFloat ${8 + i * 2}s ease-in-out infinite`,
                animationDelay: `${i * 0.5}s`,
                pointerEvents: 'none'
              }}
            />
          ))}

          {/* Ondas decorativas */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '200px',
            background: theme === 'dark'
              ? 'linear-gradient(180deg, transparent 0%, rgba(0, 132, 255, 0.05) 50%, rgba(0, 132, 255, 0.1) 100%)'
              : 'linear-gradient(180deg, transparent 0%, rgba(0, 113, 227, 0.03) 50%, rgba(0, 113, 227, 0.06) 100%)',
            clipPath: 'polygon(0 60%, 100% 40%, 100% 100%, 0% 100%)',
            animation: 'waveAnimation 20s ease-in-out infinite',
            pointerEvents: 'none'
          }} />
          
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '200px',
            background: theme === 'dark'
              ? 'linear-gradient(0deg, transparent 0%, rgba(88, 86, 214, 0.05) 50%, rgba(88, 86, 214, 0.1) 100%)'
              : 'linear-gradient(0deg, transparent 0%, rgba(88, 86, 214, 0.03) 50%, rgba(88, 86, 214, 0.06) 100%)',
            clipPath: 'polygon(0 0, 100% 0, 100% 40%, 0 60%)',
            animation: 'waveAnimation 25s ease-in-out infinite reverse',
            pointerEvents: 'none'
          }} />

          <div 
            style={{
              background: colors.cardBg,
              borderRadius: 24,
              padding: 32,
              maxWidth: '900px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: theme === 'dark' 
                ? '0 24px 48px rgba(0,0,0,0.6), 0 0 1px rgba(255,255,255,0.2), 0 0 0 rgba(0, 132, 255, 0.1)' 
                : '0 24px 48px rgba(0,0,0,0.3), 0 0 1px rgba(0,0,0,0.1), 0 0 0 rgba(0, 113, 227, 0.08)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: `1px solid ${colors.border}`,
              animation: 'modalContentSlideIn 0.5s cubic-bezier(0.28, 0.11, 0.32, 1) forwards',
              transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
              position: 'relative',
              zIndex: 1
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 32,
              paddingBottom: 24,
              borderBottom: `1px solid ${colors.border}`,
              animation: 'modalHeaderFadeIn 0.6s cubic-bezier(0.28, 0.11, 0.32, 1) forwards',
              animationDelay: '0.1s',
              opacity: 0
            }}>
              <h2 style={{
                margin: 0,
                fontSize: 28,
                fontWeight: 700,
                color: colors.text,
                letterSpacing: '-0.02em',
                background: theme === 'dark' 
                  ? 'linear-gradient(135deg, #f5f5f7 0%, #d1d1d6 100%)' 
                  : 'linear-gradient(135deg, #1d1d1f 0%, #3a3a3c 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Nuestras Oficinas
              </h2>
              <button
                onClick={() => setShowOffices(false)}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  border: 'none',
                  background: theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)',
                  color: colors.text,
                  boxShadow: theme === 'dark'
                    ? '0 2px 8px rgba(0,0,0,0.2)'
                    : '0 2px 8px rgba(0,0,0,0.1)',
                  position: 'relative',
                  zIndex: 10
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#ff3b30';
                  e.currentTarget.style.color = '#fff';
                  e.currentTarget.style.transform = 'scale(1.1) rotate(90deg)';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(255,59,48,0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)';
                  e.currentTarget.style.color = colors.text;
                  e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                  e.currentTarget.style.boxShadow = theme === 'dark'
                    ? '0 2px 8px rgba(0,0,0,0.2)'
                    : '0 2px 8px rgba(0,0,0,0.1)';
                }}
                title="Cerrar"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            {/* Galería de fotos */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: 20
            }}>
              {[
                '/Captura de pantalla 2025-11-04 204145.png',
                '/Captura de pantalla 2025-11-04 204205.png',
                '/Captura de pantalla 2025-11-04 204235.png',
                '/Captura de pantalla 2025-11-04 204259.png'
              ].map((imageUrl, index) => (
                <div
                  key={index}
                  style={{
                    borderRadius: 16,
                    overflow: 'hidden',
                    background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                    border: `1px solid ${colors.border}`,
                    transition: 'all 0.4s cubic-bezier(0.28, 0.11, 0.32, 1)',
                    cursor: 'pointer',
                    animation: 'galleryImageFadeIn 0.6s cubic-bezier(0.28, 0.11, 0.32, 1) forwards',
                    animationDelay: `${0.2 + index * 0.1}s`,
                    opacity: 0,
                    transform: 'translateY(15px) scale(0.98)',
                    display: 'flex',
                    alignItems: 'stretch',
                    minHeight: '250px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
                    e.currentTarget.style.boxShadow = theme === 'dark'
                      ? '0 12px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.1)'
                      : '0 12px 32px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)';
                    e.currentTarget.style.borderColor = colors.accent;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = colors.border;
                  }}
                >
                  <img
                    src={imageUrl}
                    alt={`Oficina iPro ${index + 1}`}
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'block',
                      objectFit: 'cover',
                      transition: 'transform 0.4s cubic-bezier(0.28, 0.11, 0.32, 1)',
                      minHeight: '250px'
                    }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const errorDiv = document.createElement('div');
                      errorDiv.style.cssText = `padding: 40px; text-align: center; color: ${colors.textMuted}; display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; min-height: 250px;`;
                      errorDiv.textContent = 'Imagen no disponible';
                      e.target.parentElement.appendChild(errorDiv);
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {confirmDialog && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            animation: 'fadeIn 0.2s ease',
            padding: '20px'
          }}
          onClick={() => {
            setConfirmDialog(null);
            if (confirmDialog.onCancel) confirmDialog.onCancel();
          }}
        >
          <div 
            style={{
              background: colors.cardBg,
              borderRadius: 20,
              padding: 32,
              maxWidth: 400,
              width: '100%',
              boxShadow: theme === 'dark' 
                ? '0 24px 48px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.2)' 
                : '0 24px 48px rgba(0,0,0,0.2), 0 0 1px rgba(0,0,0,0.1)',
              backdropFilter: 'blur(20px)',
              border: `1px solid ${colors.border}`,
              animation: 'slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              marginBottom: 24
            }}>
              <h3 style={{
                margin: '0 0 12px 0',
                fontSize: 20,
                fontWeight: 700,
                color: colors.text,
                letterSpacing: '-0.02em'
              }}>
                Confirmar acción
              </h3>
              <p style={{
                margin: 0,
                fontSize: 15,
                color: colors.textMuted,
                lineHeight: '1.5'
              }}>
                {confirmDialog.message}
              </p>
            </div>

            <div style={{
              display: 'flex',
              gap: 12,
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => {
                  setConfirmDialog(null);
                  if (confirmDialog.onCancel) confirmDialog.onCancel();
                }}
                style={{
                  padding: '10px 20px',
                  borderRadius: 12,
                  border: `1px solid ${colors.border}`,
                  background: colors.inputBg,
                  color: colors.text,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontSize: '15px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = colors.inputBg;
                }}
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  setConfirmDialog(null);
                  if (confirmDialog.onConfirm) confirmDialog.onConfirm();
                }}
                style={{
                  padding: '10px 20px',
                  borderRadius: 12,
                  border: 'none',
                  background: colors.accent,
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontSize: '15px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = colors.accentHover;
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = colors.accent;
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
