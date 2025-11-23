import createContextHook from '@nkzw/create-context-hook';
import { colors } from '@/constants/theme';

export const [ThemeProvider, useTheme] = createContextHook(() => {
  return {
    colors: {
      ...colors.light,
      textSecondary: colors.light.secondaryText,
    },
    activeTheme: 'light' as 'light' | 'dark',
    isLoading: false,
  };
});
