import { useCallback, useSyncExternalStore } from 'react';

import type { EmotionId } from '@/features/emotion/types';
import type { CheckInInputMode, SessionState, SessionStatus } from '@/features/session/types';

const initialState: SessionState = {
  emotionId: null,
  checkIn: null,
  status: 'idle',
  startedAt: null,
};

let state = initialState;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setState(nextState: SessionState) {
  state = nextState;
  emit();
}

export function useSessionStore() {
  const snapshot = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state,
  );

  const startSession = useCallback((
    emotionId: EmotionId,
    input: { note?: string; inputMode?: CheckInInputMode } = {},
  ) => {
    const now = new Date().toISOString();
    const note = input.note?.trim() || null;

    setState({
      emotionId,
      checkIn: {
        emotionId,
        note,
        inputMode: input.inputMode ?? (note ? 'text' : 'skipped'),
        createdAt: now,
      },
      status: 'preparing',
      startedAt: now,
    });
  }, []);

  const setStatus = useCallback((status: SessionStatus) => {
    setState({ ...state, status });
  }, []);

  const resetSession = useCallback(() => {
    setState(initialState);
  }, []);

  return {
    ...snapshot,
    startSession,
    setStatus,
    resetSession,
  };
}
