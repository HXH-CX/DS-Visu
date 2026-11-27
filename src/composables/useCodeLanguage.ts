/**
 * useCodeLanguage.ts — 伪代码语言切换 composable
 * 当前支持 C / Python，使用 localStorage 持久化
 */
import { ref, watch } from 'vue';

export type CodeLanguage = 'c' | 'python';

const LANG_KEY = 'ds-visu-code-lang';

function getInitialLanguage(): CodeLanguage {
  const saved = localStorage.getItem(LANG_KEY);
  return saved === 'python' ? 'python' : 'c';
}

const language = ref<CodeLanguage>(getInitialLanguage());

watch(language, (val) => {
  localStorage.setItem(LANG_KEY, val);
});

export function useCodeLanguage() {
  function setLanguage(lang: CodeLanguage) {
    language.value = lang;
  }

  function toggle() {
    language.value = language.value === 'c' ? 'python' : 'c';
  }

  return {
    language,
    setLanguage,
    toggle,
  };
}
