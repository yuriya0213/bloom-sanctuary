import { Platform } from 'react-native';

export const palette = {
  cream: '#FFF8F0',
  cloud: '#F5F7FA',
  sage: '#A8B8A0',
  sageDark: '#52624F',
  rose: '#D9AAA5',
  ink: '#24302F',
  muted: '#6D7774',
  line: '#E2E7E3',
  white: '#FFFFFF',
};

export const theme = {
  colors: {
    background: palette.cream,
    surface: palette.white,
    text: palette.ink,
    textMuted: palette.muted,
    primary: palette.sageDark,
    primarySoft: palette.sage,
    accent: palette.rose,
    border: palette.line,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  radii: {
    sm: 6,
    md: 8,
    lg: 16,
  },
  typography: {
    title: 28,
    heading: 20,
    body: 16,
    caption: 13,
  },
  fonts: Platform.select({
    ios: {
      sans: 'system-ui',
      rounded: 'ui-rounded',
      mono: 'ui-monospace',
    },
    web: {
      sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, sans-serif",
      mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace",
    },
    default: {
      sans: 'normal',
      rounded: 'normal',
      mono: 'monospace',
    },
  }),
};

export type AppTheme = typeof theme;
