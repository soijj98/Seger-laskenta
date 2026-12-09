/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    primary: '#2A7A55',
    secondary: '#C47B55',
    text: '#252525',
    textSecondary: '#777777',
    background: '#ffffff',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E8E0D3',
    border: '#DDDDDD',
    success: '#4CAF50',
    error: '#D9534F',
    warning: '#E5A93D',
  },
  dark: {
    primary: '#69B58C',
    secondary: '#D69A78',
    text: '#FFFFFF',
    textSecondary: '#e3ece1',
    background: '#171A18',
    backgroundElement: '#292e2a',
    backgroundSelected: '#59614d',
    border: '#ffffff',
    success: '#75C995',
    error: '#F07878',
    warning: '#E5B65C',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
