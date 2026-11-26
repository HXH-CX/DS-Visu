/**
 * useTheme.ts — 主题切换 composable
 * 管理浅色 / 深色主题切换，使用 localStorage 持久化
 */
import { ref, watchEffect } from 'vue';

export type Theme = 'light' | 'dark';

const THEME_KEY = 'ds-visu-theme';

// 默认深色（炫酷版），兼容用户偏好
function getInitialTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY) as Theme | null;
  if (saved === 'light' || saved === 'dark') return saved;
  // 如果没有存过，跟随系统
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light';
  }
  return 'dark';
}

const theme = ref<Theme>(getInitialTheme());

// 自动同步到 <html class="dark"> 和 localStorage
watchEffect(() => {
  const root = document.documentElement;
  if (theme.value === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  localStorage.setItem(THEME_KEY, theme.value);
});

export function useTheme() {
  function toggle() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark';
  }

  function setTheme(t: Theme) {
    theme.value = t;
  }

  return {
    theme,
    isDark: () => theme.value === 'dark',
    toggle,
    setTheme,
  };
}
