export type EmotionId =
  | 'sad'
  | 'anxious'
  | 'angry'
  | 'empty'
  | 'calm'
  | 'lonely'
  | 'tired'
  | 'overwhelmed';

export type Emotion = {
  id: EmotionId;
  labelKey: EmotionId;
};
