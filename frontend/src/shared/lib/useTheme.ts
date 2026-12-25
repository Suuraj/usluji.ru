import { useState } from 'react';
import { flushSync } from 'react-dom';

export function useTheme() {
  const [isDarkMode, setIsDarkMode] = useState(() =>
    document.documentElement.classList.contains('dark'),
  );

  function toggleTheme() {
    const applyTheme = () => {
      const root = document.documentElement;
      const dark = root.classList.toggle('dark');
      const theme = dark ? 'dark' : 'light';
      root.style.colorScheme = theme;
      localStorage.setItem('theme', theme);
      setIsDarkMode(dark);
    };

    if (
      document.startViewTransition &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      document.startViewTransition(() => flushSync(applyTheme));
    } else {
      applyTheme();
    }
  }

  return { isDarkMode, toggleTheme };
}
