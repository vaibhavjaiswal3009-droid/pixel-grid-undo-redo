import { useReducer, useCallback } from 'react';

function historyReducer(state, action) {
  const { past, present, future } = state;

  switch (action.type) {
    case 'SET': {
      const nextValue = action.payload;
      // Avoid polluting history when clicking a cell with the color it already has
      if (Object.is(nextValue, present)) return state;

      // Enforce the history cap by dropping the oldest entry when full
      const nextPast = [...past, present];
      if (nextPast.length > action.limit) {
        nextPast.shift();
      }

      return {
        past: nextPast,
        present: nextValue,
        // Branching onto a new timeline invalidates the old redo stack
        future: [],
      };
    }

    case 'UNDO': {
      // Guard against keyboard shortcuts firing when there is nothing to undo
      if (past.length === 0) return state;

      const previous = past[past.length - 1];
      const newPast = past.slice(0, past.length - 1);

      return {
        past: newPast,
        present: previous,
        // Preserve the undone state at the front of future so Redo can restore it
        future: [present, ...future],
      };
    }

    case 'REDO': {
      // Guard against keyboard shortcuts firing when there is nothing to redo
      if (future.length === 0) return state;

      const next = future[0];
      const newFuture = future.slice(1);

      return {
        past: [...past, present],
        present: next,
        future: newFuture,
      };
    }

    case 'RESET': {
      // Treat Clear/Reset as a fresh baseline so the user starts clean
      return {
        past: [],
        present: action.payload,
        future: [],
      };
    }

    default:
      return state;
  }
}

export function useHistory(initialValue, limit = 100) {
  const [state, dispatch] = useReducer(historyReducer, {
    past: [],
    present: initialValue,
    future: [],
  });

  // Memoize actions so consumers can safely include them in useEffect dependency arrays
  const set = useCallback(
    (newValue) => dispatch({ type: 'SET', payload: newValue, limit }),
    [limit]
  );

  const undo = useCallback(() => dispatch({ type: 'UNDO' }), []);
  const redo = useCallback(() => dispatch({ type: 'REDO' }), []);

  const reset = useCallback(
    (newInitialValue = initialValue) =>
      dispatch({ type: 'RESET', payload: newInitialValue }),
    [initialValue]
  );

  return {
    state: state.present,
    set,
    undo,
    redo,
    reset,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    pastCount: state.past.length,
    futureCount: state.future.length,
  };
}