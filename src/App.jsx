import { useState, useEffect } from 'react';
import { useHistory } from './useHistory';

const GRID_SIZE = 10;
const DEFAULT_COLOR = '#ffffff';
const PALETTE = [
  '#111827', // Charcoal
  '#ef4444', // Red
  '#f97316', // Orange
  '#eab308', // Yellow
  '#22c55e', // Green
  '#3b82f6', // Blue
  '#a855f7', // Purple
];

const INITIAL_GRID = Array(GRID_SIZE * GRID_SIZE).fill(DEFAULT_COLOR);

export default function App() {
  const [selectedColor, setSelectedColor] = useState(PALETTE[0]);
  const {
    state: grid,
    set: setGrid,
    undo,
    redo,
    reset,
    canUndo,
    canRedo,
    pastCount,
    futureCount,
  } = useHistory(INITIAL_GRID, 100);

  const handleCellClick = (index) => {
    // Skip state updates if the cell already matches the active brush color
    if (grid[index] === selectedColor) return;

    // Create a shallow copy with the updated pixel so past history snapshots aren't mutated
    const nextGrid = grid.map((cellColor, i) =>
      i === index ? selectedColor : cellColor
    );
    setGrid(nextGrid);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isMod = e.metaKey || e.ctrlKey;
      if (!isMod) return;

      const key = e.key.toLowerCase();

      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    // Remove the listener on unmount or re-bind to prevent duplicate triggers and memory leaks
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>10×10 Pixel Grid</h2>

      {/* Color Palette */}
      <div style={styles.toolbar}>
        {PALETTE.map((color) => (
          <button
            key={color}
            onClick={() => setSelectedColor(color)}
            aria-label={`Select color ${color}`}
            style={{
              ...styles.swatch,
              backgroundColor: color,
              outline: selectedColor === color ? '3px solid #111827' : '1px solid #d1d5db',
              outlineOffset: '2px',
            }}
          />
        ))}
      </div>

      {/* History & Canvas Controls */}
      <div style={styles.toolbar}>
        <button onClick={undo} disabled={!canUndo} style={styles.btn}>
          Undo ({pastCount})
        </button>
        <button onClick={redo} disabled={!canRedo} style={styles.btn}>
          Redo ({futureCount})
        </button>
        <button onClick={() => reset(INITIAL_GRID)} style={styles.btn}>
          Clear
        </button>
      </div>

      {/* 10x10 Pixel Canvas */}
      <div style={styles.grid}>
        {grid.map((color, index) => (
          <div
            key={index}
            onClick={() => handleCellClick(index)}
            style={{ ...styles.cell, backgroundColor: color }}
          />
        ))}
      </div>

      <p style={styles.hint}>
        Shortcuts: <strong>Ctrl/Cmd + Z</strong> to Undo •{' '}
        <strong>Ctrl/Cmd + Y</strong> or <strong>Ctrl/Cmd + Shift + Z</strong> to Redo
      </p>
    </div>
  );
}

const styles = {
  container: {
    fontFamily: 'system-ui, sans-serif',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '2rem',
    gap: '1rem',
  },
  title: { margin: 0 },
  toolbar: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
  swatch: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    border: 'none',
    cursor: 'pointer',
  },
  btn: {
    padding: '0.45rem 0.9rem',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    backgroundColor: '#f9fafb',
    cursor: 'pointer',
    fontWeight: 500,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: `repeat(${GRID_SIZE}, 32px)`,
    gridTemplateRows: `repeat(${GRID_SIZE}, 32px)`,
    border: '2px solid #374151',
    userSelect: 'none',
  },
  cell: {
    width: '32px',
    height: '32px',
    border: '1px solid #e5e7eb',
    boxSizing: 'border-box',
    cursor: 'pointer',
  },
  hint: { fontSize: '0.85rem', color: '#6b7280', marginTop: '0.5rem' },
};