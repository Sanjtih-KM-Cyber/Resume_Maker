import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { ResumeData } from '../../shared/resume';

/**
 * Undo/redo state machine for the resume editor.
 *
 * - `edit`  : live typing. Consecutive edits with the same coalesce key share
 *             one history entry (the snapshot from before the group started).
 * - `commit`: discrete action (add/remove company, apply AI proposal, ...).
 * - `checkpoint`: closes the current coalescing group (blur / idle).
 */

const HISTORY_LIMIT = 50;

export interface EditorState {
  present: ResumeData;
  past: ResumeData[];
  future: ResumeData[];
  coalesceKey: string | null;
}

export type EditorAction =
  | { type: 'edit'; data: ResumeData; coalesceKey: string }
  | { type: 'commit'; data: ResumeData }
  | { type: 'checkpoint' }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset'; data: ResumeData };

const pushPast = (past: ResumeData[], entry: ResumeData): ResumeData[] => {
  const next = [...past, entry];
  return next.length > HISTORY_LIMIT ? next.slice(next.length - HISTORY_LIMIT) : next;
};

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'edit': {
      const startsNewGroup = state.coalesceKey !== action.coalesceKey;
      return {
        present: action.data,
        past: startsNewGroup ? pushPast(state.past, state.present) : state.past,
        future: [],
        coalesceKey: action.coalesceKey,
      };
    }

    case 'commit':
      return {
        present: action.data,
        past: pushPast(state.past, state.present),
        future: [],
        coalesceKey: null,
      };

    case 'checkpoint':
      return state.coalesceKey === null ? state : { ...state, coalesceKey: null };

    case 'undo': {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        present: previous,
        past: state.past.slice(0, -1),
        future: [state.present, ...state.future],
        coalesceKey: null,
      };
    }

    case 'redo': {
      if (state.future.length === 0) return state;
      const [next, ...rest] = state.future;
      return {
        present: next,
        past: pushPast(state.past, state.present),
        future: rest,
        coalesceKey: null,
      };
    }

    case 'reset':
      return { present: action.data, past: [], future: [], coalesceKey: null };
  }
}

export interface ResumeEditor {
  data: ResumeData;
  canUndo: boolean;
  canRedo: boolean;
  edit: (data: ResumeData, coalesceKey: string) => void;
  commit: (data: ResumeData) => void;
  checkpoint: () => void;
  undo: () => void;
  redo: () => void;
  reset: (data: ResumeData) => void;
}

const IDLE_CHECKPOINT_MS = 1200;

export function useResumeEditor(initialData: ResumeData): ResumeEditor {
  const [state, dispatch] = useReducer(
    editorReducer,
    initialData,
    (data): EditorState => ({ present: data, past: [], future: [], coalesceKey: null })
  );

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Never fire a checkpoint after unmount.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const edit = useCallback((data: ResumeData, coalesceKey: string) => {
    dispatch({ type: 'edit', data, coalesceKey });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      dispatch({ type: 'checkpoint' });
      timer.current = null;
    }, IDLE_CHECKPOINT_MS);
  }, []);

  const commit = useCallback((data: ResumeData) => {
    if (timer.current) clearTimeout(timer.current);
    dispatch({ type: 'commit', data });
  }, []);

  const checkpoint = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    dispatch({ type: 'checkpoint' });
  }, []);

  const undo = useCallback(() => dispatch({ type: 'undo' }), []);
  const redo = useCallback(() => dispatch({ type: 'redo' }), []);
  const reset = useCallback((data: ResumeData) => dispatch({ type: 'reset', data }), []);

  return {
    data: state.present,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    edit,
    commit,
    checkpoint,
    undo,
    redo,
    reset,
  };
}
