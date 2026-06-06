import React, { useState, useEffect, useMemo } from 'react';

const Cubes = ({ 
  gridSize = 8, 
  radius = 4, 
  borderStyle = 'none', 
  faceColor = 'rgba(255,255,255,0.05)', 
  rippleColor = '#fff', 
  rippleSpeed = 1.5,
  baseColor = null,
  isHovered = false,
  colorPalette = null,
  autoAnimate = false,
  sequenceMode = false,
  userName = null
}) => {
  const [hoveredCube, setHoveredCube] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);
  const [sequenceIndex, setSequenceIndex] = useState(0);
  const [showNameHover, setShowNameHover] = useState(false);
  
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 600);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const actualGridSize = isMobile ? Math.min(gridSize, 8) : gridSize;

  useEffect(() => {
    if (!sequenceMode) return;
    const interval = setInterval(() => {
      setSequenceIndex(prev => (prev + 1) % 5);
    }, 4000); // Sequence changes every 4 seconds
    return () => clearInterval(interval);
  }, [sequenceMode]);

  useEffect(() => {
    if (!isMobile || !autoAnimate || sequenceMode) return;
    
    const interval = setInterval(() => {
      // Pick a random cube to trigger a ripple automatically
      const rx = Math.floor(Math.random() * actualGridSize);
      const ry = Math.floor(Math.random() * actualGridSize);
      setHoveredCube({ x: rx, y: ry });
      
      // Clear ripple after animation duration
      setTimeout(() => setHoveredCube(null), 1000);
    }, 3000);
    
    return () => clearInterval(interval);
  }, [isMobile, actualGridSize, autoAnimate, sequenceMode]);

  // Handle showing the name briefly when hovered
  useEffect(() => {
    if (isHovered && userName) {
      setShowNameHover(true);
      const timer = setTimeout(() => {
        setShowNameHover(false);
      }, 2500); // Show name for 2.5s then back to animation
      return () => clearTimeout(timer);
    } else {
      setShowNameHover(false);
    }
  }, [isHovered, userName]);

  // Map the username to the grid
  const textMap = useMemo(() => {
    if (!userName) return null;
    const canvasSize = 200;
    const canvas = document.createElement('canvas');
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvasSize, canvasSize);
    
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const text = userName.toUpperCase().split(' ')[0].substring(0, 8);
    let fontSize = canvasSize * 0.4;
    if (text.length > 4) fontSize = canvasSize * 0.3;
    if (text.length > 6) fontSize = canvasSize * 0.22;
    
    ctx.font = `900 ${fontSize}px "Inter", "Arial", sans-serif`;
    ctx.fillText(text, canvasSize / 2, canvasSize / 2);
    
    const imgData = ctx.getImageData(0, 0, canvasSize, canvasSize).data;
    const map = new Float32Array(actualGridSize * actualGridSize);
    
    for (let x = 0; x < actualGridSize; x++) {
      for (let y = 0; y < actualGridSize; y++) {
        const px = Math.floor((x / actualGridSize) * canvasSize);
        const py = Math.floor((y / actualGridSize) * canvasSize);
        const dataIdx = (py * canvasSize + px) * 4;
        map[y * actualGridSize + x] = imgData[dataIdx] > 100 ? 1 : 0;
      }
    }
    return map;
  }, [userName, actualGridSize]);

  // Handle ripple effect animation state
  const handleMouseEnter = (x, y) => {
    setHoveredCube({ x, y });
  };
  
  const handleMouseLeave = () => {
    setHoveredCube(null);
  };

  const cubes = [];
  
  for (let y = 0; y < actualGridSize; y++) {
    for (let x = 0; x < actualGridSize; x++) {
      // Calculate distance for ripple effect
      let distance = 0;
      let isRippling = false;
      
      if (hoveredCube) {
        distance = Math.sqrt(Math.pow(hoveredCube.x - x, 2) + Math.pow(hoveredCube.y - y, 2));
        isRippling = distance <= radius;
      }
      
      const animationDelay = isRippling ? (distance * (0.5 / rippleSpeed)) : 0;
      const zIndex = x + y;

      // Create a deterministic pseudo-random variation for each cube's opacity to create a mosaic pattern
      const pseudoRandom = Math.abs(Math.sin(x * 12.9898 + y * 78.233)) * 100;
      
      // Use custom card palette if provided, otherwise default rainbow
      const defaultPalette = ['#ef4444', '#f97316', '#facc15', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef', '#f43f5e'];
      const palette = colorPalette || defaultPalette;
      const colorIndex = Math.floor(pseudoRandom) % palette.length;
      
      // Bright when hovered or in sequence, very dim when not
      const opacityLevel = (isHovered || sequenceMode)
        ? Math.floor(pseudoRandom % 50) + 20 
        : Math.floor(pseudoRandom % 10) + 2; 
      const hexOpacity = opacityLevel.toString(16).padStart(2, '0');
      
      // Use rainbow palette when hovered or in sequence, simple faint white when not
      const activeColor = (isHovered || sequenceMode) ? palette[colorIndex] : '#ffffff';
      const dynamicFaceColor = `${activeColor}${hexOpacity}`;

      let finalTransform = `rotateX(60deg) rotateZ(-45deg)`;
      let finalBackground = dynamicFaceColor;
      let finalBoxShadow = 'none';
      let finalDelay = isRippling ? `${animationDelay}s` : '0s';

      if (sequenceMode) {
        const waveDelay = (x + y) * 0.1;
        const centerDist = Math.sqrt(Math.pow(x - actualGridSize/2, 2) + Math.pow(y - actualGridSize/2, 2));
        const spiralDelay = centerDist * 0.15;
        const randomDelay = (pseudoRandom % 20) * 0.1;

        if (sequenceIndex === 0) { // Wave Up
          finalDelay = `${waveDelay}s`;
          finalTransform = `rotateX(60deg) rotateZ(-45deg) translateZ(15px)`;
          finalBackground = palette[colorIndex];
          finalBoxShadow = `0 0 15px ${palette[colorIndex]}80`;
        } else if (sequenceIndex === 1) { // Implosion
          finalDelay = `${spiralDelay}s`;
          finalTransform = `rotateX(60deg) rotateZ(-45deg) translateZ(-10px) scale(0.5)`;
          finalBackground = palette[(colorIndex + 2) % palette.length];
        } else if (sequenceIndex === 2) { // Random Pop
          finalDelay = `${randomDelay}s`;
          finalTransform = `rotateX(60deg) rotateZ(-45deg) translateZ(20px) scale(1.2)`;
          finalBackground = '#ffffff';
          finalBoxShadow = `0 0 20px #ffffff`;
        } else if (sequenceIndex === 3) { // Wave Flip
          finalDelay = `${waveDelay}s`;
          finalTransform = `rotateX(60deg) rotateZ(-45deg) rotateY(180deg)`;
          finalBackground = palette[(colorIndex + 4) % palette.length];
        } else if (sequenceIndex === 4) { // Checkerboard Elevation
          finalDelay = `0s`;
          if ((x + y) % 2 === 0) {
            finalTransform = `rotateX(60deg) rotateZ(-45deg) translateZ(20px)`;
            finalBackground = palette[colorIndex];
            finalBoxShadow = `0 0 15px ${palette[colorIndex]}80`;
          } else {
            finalTransform = `rotateX(60deg) rotateZ(-45deg) translateZ(0px)`;
            finalBackground = '#1a1a1a';
          }
        }
      } else if (showNameHover && textMap) {
        const isText = textMap[y * actualGridSize + x];
        if (isText) {
          finalTransform = `rotateX(60deg) rotateZ(-45deg) translateZ(25px) scale(1.1)`;
          finalBackground = palette[colorIndex];
          finalBoxShadow = `0 0 20px ${palette[colorIndex]}80`;
        } else {
          finalTransform = `rotateX(60deg) rotateZ(-45deg) translateZ(-10px)`;
          finalBackground = '#111'; // Dim the background
        }
      } else if (isRippling) {
        finalBackground = activeColor;
        finalTransform = `rotateX(60deg) rotateZ(-45deg) translateZ(12px)`;
        finalBoxShadow = `0 0 12px ${activeColor}80`;
      }

      cubes.push(
        <div 
          key={`${x}-${y}`}
          onMouseEnter={() => handleMouseEnter(x, y)}
          onMouseLeave={handleMouseLeave}
          style={{
            position: 'absolute',
            left: `${x * 40}px`,
            top: `${y * 20}px`,
            width: '40px',
            height: '40px',
            background: finalBackground,
            border: borderStyle,
            transform: finalTransform,
            boxShadow: finalBoxShadow,
            transformStyle: 'preserve-3d',
            transitionProperty: 'transform, background, box-shadow',
            transitionDuration: sequenceMode ? '1s' : '0.4s',
            transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
            transitionDelay: finalDelay,
            willChange: 'transform, background, box-shadow',
            zIndex: zIndex
          }}
        >
          {/* Pseudo-elements for 3D sides could go here for a true cube, 
              but a flat isometric diamond often looks like a cube top */}
        </div>
      );
    }
  }

  return (
    <div style={{ 
      position: 'relative', 
      width: '100%', 
      height: '100%', 
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        position: 'relative',
        width: `${actualGridSize * 40}px`,
        height: `${actualGridSize * 20}px`,
        // Center the isometric grid properly so it bleeds evenly
        transform: isMobile ? 'translate(-5%, 15%) scale(2.8)' : 'translate(-30%, -10%) scale(1.5)',
        willChange: 'transform'
      }}>
        {cubes}
      </div>
    </div>
  );
};

export default Cubes;
