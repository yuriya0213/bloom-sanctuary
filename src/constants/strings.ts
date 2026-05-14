export const strings = {
  en: {
    appName: 'Bloom',
    navigation: {
      checkIn: 'Check in',
      session: 'Session',
      insights: 'Insights',
    },
    cat: {
      meow: 'Meow',
      speaker: 'Bloom',
      greetings: [
        'Hey, I missed you.',
        'You found me at the perfect time.',
        'Tiny meow, big feelings.',
        'I saved this cozy spot for you.',
        'Tell me what your heart is carrying.',
        'You are safe with me right now.',
        'Let us take one soft breath together.',
        'I am here, paws and all.',
        'Today can be gentle from here.',
        'You showed up. That counts.',
      ],
    },
    checkIn: {
      title: 'Bloom',
      subtitle: 'What feels closest right now?',
      inputLabel: 'Add a little context',
      inputPlaceholder: 'A few words, only if you want.',
      voiceInput: 'Voice note',
      voiceInputReady: 'Voice note ready',
      voiceInputDenied: 'Microphone permission is needed for voice notes.',
      skipInputHint: 'Tap any emotion to continue. Context is optional.',
      viewInsights: 'View insights',
    },
    session: {
      title: 'Session',
      body: 'Your support session is being prepared.',
      checkInLabel: 'Checked in as:',
      noteLabel: 'Context:',
      noNote: 'No extra context added.',
      backHome: 'Back to check in',
    },
    insights: {
      title: 'Insights',
      body: 'Mood history foundation is ready.',
      backHome: 'Back to check in',
    },
    emotions: {
      sad: 'Sad',
      anxious: 'Anxious',
      angry: 'Angry',
      empty: 'Empty',
      calm: 'Calm',
      lonely: 'Lonely',
      tired: 'Tired',
      overwhelmed: 'Overwhelmed',
    },
  },
} as const;

export type Locale = keyof typeof strings;

export const defaultLocale: Locale = 'en';

export const copy = strings[defaultLocale];
