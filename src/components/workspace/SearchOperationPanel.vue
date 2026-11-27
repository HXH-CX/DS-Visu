<script setup lang="ts">
/**
 * SearchOperationPanel.vue — 查找模块操作面板
 *
 * 查找方法 / 示例数据 / 目标值 / 开始查找 / 随机数据 / 清空
 */
import { computed, ref, watch } from 'vue';
import { Play, Shuffle, Trash2, Search } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import type { SearchState, SearchKind } from '@/types';
import {
  SEARCH_PRESETS,
  BST_PRESETS,
  HASH_PRESETS,
} from '@/data/code-snippets-search';

interface Props {
  state: SearchState;
  disabled?: boolean;
}
const props = defineProps<Props>();

const emit = defineEmits<{
  kind: [kind: SearchKind];
  preset: [presetId: string];
  run: [target: number];
  random: [];
  clear: [];
}>();

const { theme } = useTheme();
const canOperate = computed(() => !props.disabled);

const kinds: { key: SearchKind; label: string; hint: string }[] = [
  { key: 'sequential', label: '顺序查找', hint: 'O(n) · 从头逐个比较' },
  { key: 'binary', label: '二分查找', hint: 'O(log n) · 要求数组有序' },
  { key: 'bst', label: '二叉搜索树', hint: '左小右大，沿路径查找' },
  { key: 'hash', label: '哈希表', hint: 'h(key) = key % 7 · 链地址法' },
];

const presets = computed(() => {
  if (props.state.kind === 'sequential' || props.state.kind === 'binary') return SEARCH_PRESETS;
  if (props.state.kind === 'bst') return BST_PRESETS;
  return HASH_PRESETS;
});

const countText = computed(() => {
  if (props.state.kind === 'sequential' || props.state.kind === 'binary') {
    return `元素 = ${props.state.cells.length} · 比较 = ${props.state.comparisons}`;
  }
  if (props.state.kind === 'bst') {
    return `结点 = ${Object.keys(props.state.bst.nodes).length} · 比较 = ${props.state.comparisons}`;
  }
  return `桶 = ${props.state.hash.buckets.length} · 比较 = ${props.state.comparisons}`;
});

const hintText = computed(() => {
  const map: Record<SearchKind, string> = {
    sequential: '从头到尾逐个比较，命中即返回下标；适用于任意数组。',
    binary: '每轮取中间元素比较，舍弃一半区间；请确保数组升序，切换时会自动排序。',
    bst: '从根结点出发，key 更小走左子树，更大走右子树，直到命中或走到空。',
    hash: '先由哈希函数算出桶下标，再沿该桶的单链逐个比较，冲突用链地址法解决。',
  };
  return map[props.state.kind];
});

const input = ref('');
watch(
  () => props.state.target,
  (v) => {
    input.value = v === null ? '' : String(v);
  },
  { immediate: true }
);

function onRun() {
  const raw = input.value.trim();
  if (raw === '' || !canOperate.value) return;
  const val = Number(raw);
  if (!Number.isFinite(val)) return;
  emit('run', Math.trunc(val));
}
</script>

<template>
  <div
    class="h-full flex flex-col rounded-xl overflow-hidden border transition-colors"
    :class="theme === 'dark'
      ? 'bg-slate-900/80 border-slate-700'
      : 'bg-white border-slate-200 shadow-sm'"
  >
    <!-- 头部 -->
    <div
      class="px-4 py-3 border-b"
      :class="theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'"
    >
      <h3
        class="font-bold text-base"
        :class="theme === 'dark' ? 'text-white' : 'text-slate-800'"
      >
        查找算法
      </h3>
      <div
        class="mt-1 text-xs font-mono"
        :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
      >
        {{ countText }}
      </div>
    </div>

    <div class="flex-1 overflow-auto p-4 space-y-4">
      <!-- 查找方法 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          查找方法
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="k in kinds"
            :key="k.key"
            class="py-2 rounded-lg text-sm font-semibold border transition-colors disabled:opacity-50"
            :class="state.kind === k.key
              ? 'bg-sky-500 border-sky-500 text-white'
              : (theme === 'dark'
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50')"
            :title="k.hint"
            :disabled="!canOperate"
            @click="emit('kind', k.key)"
          >
            {{ k.label }}
          </button>
        </div>
      </div>

      <!-- 示例数据 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          示例数据
        </div>
        <div class="space-y-2">
          <button
            v-for="preset in presets"
            :key="preset.id"
            class="w-full text-left p-2.5 rounded-lg border transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            :class="theme === 'dark'
              ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-700 hover:border-sky-500 text-slate-200'
              : 'bg-slate-50 border-slate-200 hover:bg-sky-50 hover:border-sky-300 text-slate-700'"
            :disabled="!canOperate"
            @click="emit('preset', preset.id)"
          >
            <div class="font-semibold flex items-center gap-1.5">
              <Play class="w-3.5 h-3.5" />
              {{ preset.name }}
            </div>
            <div
              class="text-xs mt-1"
              :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
            >
              {{ preset.description }}
            </div>
          </button>
        </div>
      </div>

      <!-- 查找目标 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          查找目标
        </div>
        <div class="flex gap-2">
          <input
            v-model="input"
            type="number"
            class="flex-1 min-w-0 px-3 py-2 rounded-lg text-sm border outline-none transition-colors disabled:opacity-50"
            :class="theme === 'dark'
              ? 'bg-slate-800 border-slate-700 text-slate-200 placeholder-slate-500'
              : 'bg-white border-slate-300 text-slate-700 placeholder-slate-400'"
            placeholder="输入目标值"
            :disabled="!canOperate"
            @keyup.enter="onRun"
          />
          <button
            class="px-3 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5 disabled:opacity-50 transition-colors shrink-0"
            :class="theme === 'dark' ? 'bg-sky-600 hover:bg-sky-500' : 'bg-sky-500 hover:bg-sky-600'"
            :disabled="!canOperate"
            @click="onRun"
          >
            <Search class="w-4 h-4" />
            查找
          </button>
        </div>
        <p
          class="mt-2 text-xs leading-relaxed"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          {{ hintText }}
        </p>
      </div>

      <!-- 随机数据 -->
      <button
        class="w-full py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
        :class="theme === 'dark' ? 'bg-sky-600 hover:bg-sky-500' : 'bg-sky-500 hover:bg-sky-600'"
        :disabled="!canOperate"
        @click="emit('random')"
      >
        <Shuffle class="w-4 h-4" />
        随机生成数据
      </button>

      <!-- 清空 -->
      <button
        class="w-full py-2 rounded-lg text-sm font-semibold border flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
        :class="theme === 'dark'
          ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
          : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'"
        :disabled="!canOperate"
        @click="emit('clear')"
      >
        <Trash2 class="w-4 h-4" />
        清空数据
      </button>
    </div>
  </div>
</template>
