<script setup lang="ts">
/**
 * TreeOperationPanel.vue — 二叉树操作面板
 *
 * 预设树 / 随机生成 / 四种遍历 / 清空
 */
import { computed } from 'vue';
import { GitBranch, Play, Shuffle, Trash2 } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import type { TreeState, TreeTraversal } from '@/types';
import { TREE_PRESETS } from '@/data/code-snippets-tree';

interface Props {
  state: TreeState;
  disabled?: boolean;
}
const props = defineProps<Props>();

const emit = defineEmits<{
  traverse: [type: TreeTraversal];
  preset: [presetId: string];
  random: [];
  clear: [];
}>();

const { theme } = useTheme();

const canOperate = computed(() => !props.disabled);
const nodeCount = computed(() => Object.keys(props.state.nodes).length);

const traversals: { key: TreeTraversal; label: string; hint: string }[] = [
  { key: 'preorder', label: '前序遍历', hint: 'PreOrder：根 → 左 → 右' },
  { key: 'inorder', label: '中序遍历', hint: 'InOrder：左 → 根 → 右' },
  { key: 'postorder', label: '后序遍历', hint: 'PostOrder：左 → 右 → 根' },
  { key: 'levelorder', label: '层次遍历', hint: 'LevelOrder：借助队列逐层访问' },
];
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
        class="font-bold text-base flex items-center gap-2"
        :class="theme === 'dark' ? 'text-white' : 'text-slate-800'"
      >
        <GitBranch class="w-4 h-4" />
        二叉树遍历
      </h3>
      <div
        class="mt-1 text-xs font-mono"
        :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
      >
        链式存储 · 结点数 = {{ nodeCount }}
      </div>
    </div>

    <div class="flex-1 overflow-auto p-4 space-y-4">
      <!-- 预设树 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          预设树
        </div>
        <div class="space-y-2">
          <button
            v-for="preset in TREE_PRESETS"
            :key="preset.id"
            class="w-full text-left p-2.5 rounded-lg border transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            :class="theme === 'dark'
              ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-700 hover:border-cyan-500 text-slate-200'
              : 'bg-slate-50 border-slate-200 hover:bg-cyan-50 hover:border-cyan-300 text-slate-700'"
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

      <!-- 随机生成 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          建树
        </div>
        <button
          class="w-full py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-cyan-600 hover:bg-cyan-500' : 'bg-cyan-500 hover:bg-cyan-600'"
          :disabled="!canOperate"
          @click="emit('random')"
        >
          <Shuffle class="w-4 h-4" />
          随机生成二叉树
        </button>
      </div>

      <!-- 四种遍历 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          遍历
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="t in traversals"
            :key="t.key"
            class="py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
            :class="theme === 'dark' ? 'bg-blue-600 hover:bg-blue-500' : 'bg-blue-500 hover:bg-blue-600'"
            :disabled="!canOperate"
            :title="t.hint"
            @click="emit('traverse', t.key)"
          >
            {{ t.label }}
          </button>
        </div>
        <p
          class="mt-2 text-xs leading-relaxed"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          前序：根 → 左 → 右；中序：左 → 根 → 右；后序：左 → 右 → 根；层次：逐层从左到右。
        </p>
      </div>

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
        清空树
      </button>
    </div>
  </div>
</template>
