import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';

import { theme } from '@/constants/theme';

type AppTextVariant = 'title' | 'heading' | 'body' | 'caption';

type AppTextProps = PropsWithChildren<
  TextProps & {
    variant?: AppTextVariant;
    muted?: boolean;
  }
>;

export function AppText({ variant = 'body', muted = false, style, children, ...props }: AppTextProps) {
  return (
    <Text
      {...props}
      style={[styles.base, styles[variant], muted && styles.muted, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: theme.colors.text,
    fontFamily: theme.fonts?.sans,
  },
  title: {
    fontFamily: theme.fonts?.rounded,
    fontSize: theme.typography.title,
    fontWeight: '700',
    lineHeight: 34,
  },
  heading: {
    fontSize: theme.typography.heading,
    fontWeight: '600',
    lineHeight: 26,
  },
  body: {
    fontSize: theme.typography.body,
    lineHeight: 24,
  },
  caption: {
    fontSize: theme.typography.caption,
    lineHeight: 18,
  },
  muted: {
    color: theme.colors.textMuted,
  },
});
