import type { EmotionId } from '@/features/emotion/types';

export type SessionStatus = 'idle' | 'preparing' | 'playing' | 'paused' | 'completed';
export type CheckInInputMode = 'skipped' | 'text' | 'voice';

export type CheckInEntry = {
  emotionId: EmotionId;
  note: string | null;
  inputMode: CheckInInputMode;
  createdAt: string;
};

export type SessionState = {
  emotionId: EmotionId | null;
  checkIn: CheckInEntry | null;
  status: SessionStatus;
  startedAt: string | null;
};
