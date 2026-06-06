# Isometric Cube Animations

A pure CSS and React-based isometric 3D grid animation component. 
This repository contains the dynamic cube background animation used in the BIET Community Chat.

## Materials and Technologies Used
- **React**: Manages the component state, grid logic, and sequence timing.
- **Pure CSS**: Uses CSS transforms (`rotateX`, `rotateZ`, `translateZ`) and transitions for buttery smooth 3D isometric projections and depth without relying on WebGL or external 3D libraries.
- **No External Dependencies**: Unlike typical 3D components, this avoids heavy libraries like Three.js or GSAP, relying entirely on React state and CSS `transition` for performance.
- **Canvas API (2D)**: Used under the hood to map a text string (like a username) onto a 2D matrix, which is then projected onto the 3D grid to spell out words dynamically with colored cubes.

## Features
- **Ripple Effect**: Interactive ripples on mouse hover based on distance calculations.
- **Sequence Modes**: Includes various automated animation sequences:
  - Wave Up
  - Implosion
  - Random Pop
  - Wave Flip
  - Checkerboard Elevation
- **Text Mapping**: Dynamically spells out names using an underlying HTML5 Canvas pixel analysis.

## Usage
Simply drop `Cubes.jsx` into your React project and use it as a background component.

```jsx
import Cubes from './Cubes';

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <Cubes 
        gridSize={12} 
        autoAnimate={true} 
        sequenceMode={true} 
        userName="HELLO" 
      />
    </div>
  );
}
```
