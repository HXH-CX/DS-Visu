<script setup lang="ts">
/**
 * CodePanel.vue — C 语言伪代码面板
 *
 * 显示当前操作的 C 伪代码，高亮 currentLine。
 * 同时显示中文注释 currentNote。
 */
import { computed, watch, nextTick, ref } from 'vue';
import type { Step, StackKind, QueueKind, AppKind } from '@/types';
import { SEQ_INIT, SEQ_INSERT, SEQ_REMOVE, SEQ_FIND, SEQ_UPDATE } from '@/data/code-snippets';
import { LL_INIT, LL_INSERT, LL_REMOVE, LL_FIND } from '@/data/code-snippets-linked-list';
import {
  STACK_SEQ_INIT,
  STACK_SEQ_PUSH,
  STACK_SEQ_POP,
  STACK_SEQ_PEEK,
  STACK_LINK_INIT,
  STACK_LINK_PUSH,
  STACK_LINK_POP,
  STACK_LINK_PEEK,
} from '@/data/code-snippets-stack';
import {
  QUEUE_SEQ_INIT,
  QUEUE_SEQ_ENQUEUE,
  QUEUE_SEQ_DEQUEUE,
  QUEUE_SEQ_GETFRONT,
  QUEUE_LINK_INIT,
  QUEUE_LINK_ENQUEUE,
  QUEUE_LINK_DEQUEUE,
  QUEUE_LINK_GETFRONT,
} from '@/data/code-snippets-queue';
import { useTheme } from '@/composables/useTheme';
import { useCodeLanguage } from '@/composables/useCodeLanguage';
import {
  BRACKET_MATCH,
  INFIX_TO_POSTFIX,
  INFIX_TO_PREFIX,
  POSTFIX_TO_INFIX,
  PREFIX_TO_INFIX,
} from '@/data/code-snippets-app';
import {
  TREE_PREORDER,
  TREE_INORDER,
  TREE_POSTORDER,
  TREE_LEVELORDER,
} from '@/data/code-snippets-tree';
import {
  SORT_BUBBLE,
  SORT_SELECTION,
  SORT_INSERTION,
  SORT_QUICK,
  SORT_HEAP,
} from '@/data/code-snippets-sort';
import {
  GRAPH_DFS,
  GRAPH_BFS,
  GRAPH_PRIM,
  GRAPH_KRUSKAL,
  GRAPH_DIJKSTRA,
} from '@/data/code-snippets-graph';
import {
  SEARCH_SEQUENTIAL,
  SEARCH_BINARY,
  BST_SEARCH,
  HASH_SEARCH,
} from '@/data/code-snippets-search';

const props = defineProps<{
  listType: 'sequence' | 'linked' | 'stack' | 'queue' | 'app' | 'tree' | 'sort' | 'graph' | 'search';
  stackType?: StackKind;
  queueType?: QueueKind;
  appType?: AppKind;
  currentCode:
    | 'init' | 'insert' | 'remove' | 'find' | 'update'
    | 'push' | 'pop' | 'peek'
    | 'enqueue' | 'dequeue' | 'getFront'
    | 'bracket' | 'postfix' | 'prefix'
    | 'postfixToInfix' | 'prefixToInfix'
    | 'preorder' | 'inorder' | 'postorder' | 'levelorder'
    | 'bubble' | 'selection' | 'insertion' | 'quick' | 'heap'
    | 'dfs' | 'bfs' | 'prim' | 'kruskal' | 'dijkstra'
    | 'sequential' | 'binary' | 'bst' | 'hash';
  currentStepIndex: number;
  steps: Step[];
  currentNote: string;
}>();

const { theme } = useTheme();
const { language, setLanguage } = useCodeLanguage();

const languageOptions = [
  { value: 'c', label: 'C' },
  { value: 'python', label: 'Python' },
] as const;

const scrollContainer = ref<HTMLDivElement | null>(null);

const codeData = computed(() => {
  if (props.listType === 'app') {
    switch (props.appType) {
      case 'bracket': return BRACKET_MATCH;
      case 'prefix': return INFIX_TO_PREFIX;
      case 'postfixToInfix': return POSTFIX_TO_INFIX;
      case 'prefixToInfix': return PREFIX_TO_INFIX;
      default: return INFIX_TO_POSTFIX;
    }
  }
  if (props.listType === 'stack') {
    const seq = props.stackType !== 'linked';
    switch (props.currentCode) {
      case 'push': return seq ? STACK_SEQ_PUSH : STACK_LINK_PUSH;
      case 'pop':  return seq ? STACK_SEQ_POP : STACK_LINK_POP;
      case 'peek': return seq ? STACK_SEQ_PEEK : STACK_LINK_PEEK;
      default:     return seq ? STACK_SEQ_INIT : STACK_LINK_INIT;
    }
  }
  if (props.listType === 'queue') {
    const circ = props.queueType !== 'linked';
    switch (props.currentCode) {
      case 'enqueue':  return circ ? QUEUE_SEQ_ENQUEUE : QUEUE_LINK_ENQUEUE;
      case 'dequeue':  return circ ? QUEUE_SEQ_DEQUEUE : QUEUE_LINK_DEQUEUE;
      case 'getFront': return circ ? QUEUE_SEQ_GETFRONT : QUEUE_LINK_GETFRONT;
      default:         return circ ? QUEUE_SEQ_INIT : QUEUE_LINK_INIT;
    }
  }
  if (props.listType === 'tree') {
    switch (props.currentCode) {
      case 'inorder':   return TREE_INORDER;
      case 'postorder': return TREE_POSTORDER;
      case 'levelorder': return TREE_LEVELORDER;
      default:          return TREE_PREORDER;
    }
  }
  if (props.listType === 'sort') {
    switch (props.currentCode) {
      case 'selection': return SORT_SELECTION;
      case 'insertion': return SORT_INSERTION;
      case 'quick':     return SORT_QUICK;
      case 'heap':      return SORT_HEAP;
      default:          return SORT_BUBBLE;
    }
  }
  if (props.listType === 'graph') {
    switch (props.currentCode) {
      case 'bfs': return GRAPH_BFS;
      case 'prim': return GRAPH_PRIM;
      case 'kruskal': return GRAPH_KRUSKAL;
      case 'dijkstra': return GRAPH_DIJKSTRA;
      default: return GRAPH_DFS;
    }
  }
  if (props.listType === 'search') {
    switch (props.currentCode) {
      case 'binary': return SEARCH_BINARY;
      case 'bst': return BST_SEARCH;
      case 'hash': return HASH_SEARCH;
      default: return SEARCH_SEQUENTIAL;
    }
  }
  const linked = props.listType === 'linked';
  switch (props.currentCode) {
    case 'insert': return linked ? LL_INSERT : SEQ_INSERT;
    case 'remove': return linked ? LL_REMOVE : SEQ_REMOVE;
    case 'find':   return linked ? LL_FIND : SEQ_FIND;
    case 'update': return SEQ_UPDATE;
    default:       return linked ? LL_INIT : SEQ_INIT;
  }
});

const displayLines = computed(() => {
  if (language.value === 'python' && codeData.value.python) {
    return codeData.value.python;
  }
  return codeData.value.lines;
});

const title = computed(() => {
  if (props.listType === 'app') {
    switch (props.appType) {
      case 'bracket': return 'BracketMatch — 括号匹配';
      case 'prefix': return 'InfixToPrefix — 中缀转前缀';
      case 'postfixToInfix': return 'PostfixToInfix — 后缀转中缀';
      case 'prefixToInfix': return 'PrefixToInfix — 前缀转中缀';
      default: return 'InfixToPostfix — 中缀转后缀';
    }
  }
  if (props.listType === 'stack') {
    const map: Record<string, string> = {
      init: 'InitStack — 初始化',
      push: 'Push — 入栈',
      pop: 'Pop — 出栈',
      peek: 'GetTop — 取栈顶',
    };
    return map[props.currentCode] ?? 'Stack';
  }
  if (props.listType === 'queue') {
    const map: Record<string, string> = {
      init: 'InitQueue — 初始化',
      enqueue: 'EnQueue — 入队',
      dequeue: 'DeQueue — 出队',
      getFront: 'GetHead — 取队头',
    };
    return map[props.currentCode] ?? 'Queue';
  }
  if (props.listType === 'tree') {
    const map: Record<string, string> = {
      init: 'BiTree — 二叉树',
      preorder: 'PreOrder — 前序遍历',
      inorder: 'InOrder — 中序遍历',
      postorder: 'PostOrder — 后序遍历',
      levelorder: 'LevelOrder — 层次遍历',
    };
    return map[props.currentCode] ?? 'BiTree';
  }
  if (props.listType === 'sort') {
    const map: Record<string, string> = {
      init: 'Sorting — 排序',
      bubble: 'BubbleSort — 冒泡排序',
      selection: 'SelectionSort — 选择排序',
      insertion: 'InsertionSort — 插入排序',
      quick: 'QuickSort — 快速排序',
      heap: 'HeapSort — 堆排序',
    };
    return map[props.currentCode] ?? 'Sorting';
  }
  if (props.listType === 'graph') {
    const map: Record<string, string> = {
      init: 'Graph — 无向图',
      dfs: 'DFS — 深度优先遍历',
      bfs: 'BFS — 广度优先遍历',
      prim: 'Prim — 最小生成树',
      kruskal: 'Kruskal — 最小生成树',
      dijkstra: 'Dijkstra — 最短路径',
    };
    return map[props.currentCode] ?? 'Graph';
  }
  if (props.listType === 'search') {
    const map: Record<string, string> = {
      init: 'Search — 查找',
      sequential: 'SeqSearch — 顺序查找',
      binary: 'BinarySearch — 二分查找',
      bst: 'BSTSearch — 二叉搜索树',
      hash: 'HashSearch — 哈希表',
    };
    return map[props.currentCode] ?? 'Search';
  }
  const map: Record<string, string> = {
    init: 'InitList — 初始化',
    insert: 'ListInsert — 插入',
    remove: 'ListDelete — 删除',
    find: 'LocateElem — 查找',
    update: 'ListUpdate — 修改',
  };
  return map[props.currentCode] ?? '';
});

const highlightLine = computed(() => {
  if (props.currentStepIndex >= 0 && props.currentStepIndex < props.steps.length) {
    return props.steps[props.currentStepIndex].codeLine;
  }
  return -1;
});

// 自动滚动到高亮行
watch(highlightLine, async () => {
  await nextTick();
  const container = scrollContainer.value;
  if (!container) return;
  const active = container.querySelector('[data-line-active="true"]');
  if (active) {
    const containerHeight = container.clientHeight;
    const top = (active as HTMLElement).offsetTop;
    container.scrollTo({
      top: top - containerHeight / 2 + 16,
      behavior: 'smooth',
    });
  }
});
</script>

<template>
  <div
    class="h-full flex flex-col rounded-xl overflow-hidden border transition-colors"
    :class="theme === 'dark'
      ? 'bg-slate-900/80 border-slate-700'
      : 'bg-white border-slate-200 shadow-sm'"
  >
    <!-- 头部：操作名 -->
    <div
      class="px-4 py-2.5 flex items-center justify-between border-b"
      :class="theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'"
    >
      <div class="flex items-center gap-2">
        <div class="w-2 h-2 rounded-full bg-blue-400" />
        <span
          class="text-sm font-mono font-semibold"
          :class="theme === 'dark' ? 'text-slate-200' : 'text-slate-700'"
        >
          {{ title }}
        </span>
      </div>
      <div
        class="flex items-center gap-1 rounded-md p-0.5"
        :class="theme === 'dark' ? 'bg-slate-700/60' : 'bg-slate-200/70'"
      >
        <button
          v-for="opt in languageOptions"
          :key="opt.value"
          class="px-2 py-0.5 text-xs font-mono rounded transition-colors"
          :class="language === opt.value
            ? (theme === 'dark' ? 'bg-blue-500/80 text-white' : 'bg-blue-500 text-white')
            : (theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')"
          @click="setLanguage(opt.value)"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <!-- 代码区 -->
    <div ref="scrollContainer" class="flex-1 overflow-auto font-mono text-sm leading-7 p-3">
      <div
        v-for="(line, idx) in displayLines"
        :key="idx"
        :data-line-active="highlightLine === idx + 1"
        class="relative flex items-start rounded transition-all duration-200"
        :class="highlightLine === idx + 1
          ? (theme === 'dark' ? 'bg-blue-500/20 -mx-3 px-3 border-l-2 border-blue-400' : 'bg-blue-50 -mx-3 px-3 border-l-2 border-blue-500')
          : 'px-3'"
      >
        <!-- 行号 -->
        <span
          class="select-none w-6 shrink-0 text-right mr-3"
          :class="highlightLine === idx + 1
            ? (theme === 'dark' ? 'text-blue-400 font-bold' : 'text-blue-500 font-bold')
            : (theme === 'dark' ? 'text-slate-600' : 'text-slate-400')"
        >
          {{ idx + 1 }}
        </span>

        <!-- 代码行 -->
        <code
          class="whitespace-pre flex-1"
          :class="highlightLine === idx + 1
            ? (theme === 'dark' ? 'text-blue-200' : 'text-slate-900 font-semibold')
            : (theme === 'dark' ? 'text-slate-300' : 'text-slate-700')"
        >{{ line }}</code>
      </div>
    </div>

    <!-- 注释条 -->
    <div
      v-if="currentNote"
      class="px-4 py-2.5 border-t text-sm"
      :class="theme === 'dark'
        ? 'bg-slate-800/60 border-slate-700 text-amber-300'
        : 'bg-amber-50 border-amber-200 text-amber-700'"
    >
      <span class="font-semibold mr-1">💡</span>
      {{ currentNote }}
    </div>
  </div>
</template>
