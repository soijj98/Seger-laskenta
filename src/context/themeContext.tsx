import React, { createContext, useContext } from 'react';
import { MD3Theme } from 'react-native-paper';

export type AppColorScheme = 'light' | 'dark';

type ThemeContextType = {
  colorScheme: AppColorScheme;
  toggleTheme: () => void;
};

export const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

export function useAppTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useAppTheme must be used inside ThemeContext.Provider');
  }

  return context;
}
