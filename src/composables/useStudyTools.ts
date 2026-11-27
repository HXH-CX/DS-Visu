/**
 * useStudyTools.ts — 学习书签与笔记（localStorage 持久化）
 *
 * 书签：按模块（Tab）收藏，首页展示快捷入口
 * 笔记：每个模块一份纯文本笔记，输入即保存
 * 使用模块级单例，首页与工作台共享同一份状态。
 */
import { reactive, ref, watch } from 'vue';

export type StudyTabKey =
  | 'sequence'
  | 'linked'
  | 'stack'
  | 'queue'
  | 'app'
  | 'tree'
  | 'sort'
  | 'graph'
  | 'search';

export const STUDY_TAB_LABELS: Record<StudyTabKey, string> = {
  sequence: '顺序表',
  linked: '单链表',
  stack: '栈',
  queue: '队列',
  app: '栈的应用',
  tree: '二叉树',
  sort: '排序',
  graph: '图',
  search: '查找',
};

const TAB_KEYS = Object.keys(STUDY_TAB_LABELS) as StudyTabKey[];
const BOOKMARK_KEY = 'ds-visu-bookmarks';
const NOTES_KEY = 'ds-visu-notes';

function isTabKey(value: unknown): value is StudyTabKey {
  return typeof value === 'string' && (TAB_KEYS as string[]).includes(value);
}

function loadBookmarks(): StudyTabKey[] {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    if (!raw) return [];
    const arr: unknown = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(isTabKey);
  } catch {
    return [];
  }
}

function loadNotes(): Record<StudyTabKey, string> {
  const notes = {} as Record<StudyTabKey, string>;
  for (const key of TAB_KEYS) notes[key] = '';
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) return notes;
    const obj: unknown = JSON.parse(raw);
    if (!obj || typeof obj !== 'object') return notes;
    for (const key of TAB_KEYS) {
      const value = (obj as Record<string, unknown>)[key];
      if (typeof value === 'string') notes[key] = value;
    }
  } catch {
    // 本地存储不可用时静默降级为内存状态
  }
  return notes;
}

const bookmarks = ref<StudyTabKey[]>(loadBookmarks());
const notes = reactive<Record<StudyTabKey, string>>(loadNotes());

// 模块级 watch：不随组件卸载而销毁，首页 / 工作台共享同一份持久化状态
watch(
  bookmarks,
  (value) => {
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  },
  { deep: true }
);
watch(
  notes,
  (value) => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  },
  { deep: true }
);

export function useStudyTools() {
  function isBookmarked(tab: string): boolean {
    return isTabKey(tab) && bookmarks.value.includes(tab);
  }

  function toggleBookmark(tab: string) {
    if (!isTabKey(tab)) return;
    const index = bookmarks.value.indexOf(tab);
    if (index >= 0) bookmarks.value.splice(index, 1);
    else bookmarks.value.push(tab);
  }

  return { bookmarks, notes, isBookmarked, toggleBookmark };
}
