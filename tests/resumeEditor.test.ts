import { describe, expect, it } from 'vitest';
import { editorReducer, type EditorState } from '../src/state/resumeEditor';
import type { ResumeData } from '../shared/resume';

const doc = (name: string): ResumeData => ({
  contactInfo: { fullName: name, email: '', phone: '', location: '', targetTitle: '' },
  professionalSummary: '',
  skills: { coreExpertise: [], technicalTools: [], methodologies: [] },
  workExperience: [],
  education: [],
});

const initial: EditorState = { present: doc('A'), past: [], future: [], coalesceKey: null };

describe('editorReducer', () => {
  it('coalesces consecutive edits that share a key into one history entry', () => {
    let state = editorReducer(initial, { type: 'edit', data: doc('A1'), coalesceKey: 'name' });
    state = editorReducer(state, { type: 'edit', data: doc('A2'), coalesceKey: 'name' });
    state = editorReducer(state, { type: 'edit', data: doc('A3'), coalesceKey: 'name' });

    expect(state.past).toHaveLength(1);
    expect(state.present.contactInfo.fullName).toBe('A3');
  });

  it('starts a new entry when the key changes', () => {
    let state = editorReducer(initial, { type: 'edit', data: doc('A1'), coalesceKey: 'name' });
    state = editorReducer(state, { type: 'edit', data: doc('B1'), coalesceKey: 'email' });
    expect(state.past).toHaveLength(2);
  });

  it('starts a new entry after a checkpoint', () => {
    let state = editorReducer(initial, { type: 'edit', data: doc('A1'), coalesceKey: 'name' });
    state = editorReducer(state, { type: 'checkpoint' });
    state = editorReducer(state, { type: 'edit', data: doc('A2'), coalesceKey: 'name' });
    expect(state.past).toHaveLength(2);
  });

  it('always pushes on commit', () => {
    let state = editorReducer(initial, { type: 'commit', data: doc('E1') });
    state = editorReducer(state, { type: 'commit', data: doc('E2') });
    expect(state.past).toHaveLength(2);
  });

  it('undoes and redoes', () => {
    let state = editorReducer(initial, { type: 'commit', data: doc('B') });
    state = editorReducer(state, { type: 'undo' });
    expect(state.present.contactInfo.fullName).toBe('A');
    expect(state.future).toHaveLength(1);

    state = editorReducer(state, { type: 'redo' });
    expect(state.present.contactInfo.fullName).toBe('B');
  });

  it('clears the redo stack on a new edit', () => {
    let state = editorReducer(initial, { type: 'commit', data: doc('B') });
    state = editorReducer(state, { type: 'undo' });
    state = editorReducer(state, { type: 'edit', data: doc('C'), coalesceKey: 'name' });
    expect(state.future).toHaveLength(0);
  });

  it('is a no-op when there is nothing to undo', () => {
    expect(editorReducer(initial, { type: 'undo' })).toBe(initial);
  });

  it('caps history at 50 entries', () => {
    let state: EditorState = initial;
    for (let i = 0; i < 80; i++) {
      state = editorReducer(state, { type: 'commit', data: doc(`N${i}`) });
    }
    expect(state.past).toHaveLength(50);
  });

  it('resets history', () => {
    const state = editorReducer(
      { present: doc('X'), past: [doc('A')], future: [doc('B')], coalesceKey: 'k' },
      { type: 'reset', data: doc('Z') }
    );
    expect(state).toEqual({ present: doc('Z'), past: [], future: [], coalesceKey: null });
  });
});
