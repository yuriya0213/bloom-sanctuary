import type { EmotionId } from '@/features/emotion/types';
import type { CheckInInputMode } from '@/features/session/types';

export type MoodHistoryEntry = {
  id: string;
  emotionId: EmotionId;
  note: string | null;
  inputMode: CheckInInputMode;
  createdAt: string;
};
