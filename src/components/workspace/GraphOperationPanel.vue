<script setup lang="ts">
/**
 * GraphOperationPanel.vue — 图操作面板
 *
 * 示例图 / 存储结构切换 / 起点选择 / DFS·BFS / 清空
 */
import { computed, type Component } from 'vue';
import { Play, Trash2, LayoutGrid, List, GitBranch, Layers } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import type { GraphState, GraphAlgorithm, GraphKind } from '@/types';
import { GRAPH_PRESETS } from '@/data/code-snippets-graph';

interface Props {
  state: GraphState;
  disabled?: boolean;
}
const props = defineProps<Props>();

const emit = defineEmits<{
  run: [algorithm: GraphAlgorithm];
  preset: [presetId: string];
  start: [nodeId: string];
  kind: [kind: GraphKind];
  clear: [];
}>();

const { theme } = useTheme();

const canOperate = computed(() => !props.disabled);
const nodeCount = computed(() => props.state.nodes.length);
const edgeCount = computed(() => props.state.edges.length);

const kinds: { key: GraphKind; label: string; icon: Component }[] = [
  { key: 'matrix', label: '邻接矩阵', icon: LayoutGrid },
  { key: 'list', label: '邻接表', icon: List },
];

function onStartChange(e: Event) {
  const target = e.target as HTMLSelectElement;
  if (target.value) emit('start', target.value);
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
        图的遍历
      </h3>
      <div
        class="mt-1 text-xs font-mono"
        :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
      >
        顶点 = {{ nodeCount }} · 边 = {{ edgeCount }}
      </div>
    </div>

    <div class="flex-1 overflow-auto p-4 space-y-4">
      <!-- 示例图 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          示例图
        </div>
        <div class="space-y-2">
          <button
            v-for="preset in GRAPH_PRESETS"
            :key="preset.id"
            class="w-full text-left p-2.5 rounded-lg border transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            :class="theme === 'dark'
              ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-700 hover:border-teal-500 text-slate-200'
              : 'bg-slate-50 border-slate-200 hover:bg-teal-50 hover:border-teal-300 text-slate-700'"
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

      <!-- 存储结构 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          存储结构
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="k in kinds"
            :key="k.key"
            class="py-2 rounded-lg text-sm font-semibold border flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
            :class="state.kind === k.key
              ? 'bg-teal-500 border-teal-500 text-white'
              : (theme === 'dark'
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50')"
            :disabled="!canOperate"
            @click="emit('kind', k.key)"
          >
            <component :is="k.icon" class="w-4 h-4" />
            {{ k.label }}
          </button>
        </div>
      </div>

      <!-- 起点 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          起点（遍历 / 生成树 / 最短路）
        </div>
        <select
          class="w-full px-3 py-2 rounded-lg text-sm border outline-none transition-colors disabled:opacity-50"
          :class="theme === 'dark'
            ? 'bg-slate-800 border-slate-700 text-slate-200'
            : 'bg-white border-slate-300 text-slate-700'"
          :value="state.startId ?? ''"
          :disabled="!canOperate || nodeCount === 0"
          @change="onStartChange"
        >
          <option v-if="nodeCount === 0" value="">暂无顶点</option>
          <option v-for="node in state.nodes" :key="node.id" :value="node.id">
            顶点 {{ node.label }}
          </option>
        </select>
      </div>

      <!-- 遍历 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          运行算法
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button
            class="py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
            :class="theme === 'dark' ? 'bg-teal-600 hover:bg-teal-500' : 'bg-teal-500 hover:bg-teal-600'"
            :disabled="!canOperate || nodeCount === 0"
            title="深度优先：递归深入，走不通再回溯"
            @click="emit('run', 'dfs')"
          >
            <GitBranch class="w-4 h-4" />
            DFS
          </button>
          <button
            class="py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
            :class="theme === 'dark' ? 'bg-cyan-600 hover:bg-cyan-500' : 'bg-cyan-500 hover:bg-cyan-600'"
            :disabled="!canOperate || nodeCount === 0"
            title="广度优先：借助队列逐层扩展"
            @click="emit('run', 'bfs')"
          >
            <Layers class="w-4 h-4" />
            BFS
          </button>
        </div>
        <div class="grid grid-cols-3 gap-2 mt-2">
          <button
            class="py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-50 transition-colors"
            :class="theme === 'dark' ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-indigo-500 hover:bg-indigo-600'"
            :disabled="!canOperate || nodeCount === 0"
            title="Prim：每次选择连接生成树内外的最小权值边"
            @click="emit('run', 'prim')"
          >
            Prim
          </button>
          <button
            class="py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-50 transition-colors"
            :class="theme === 'dark' ? 'bg-violet-600 hover:bg-violet-500' : 'bg-violet-500 hover:bg-violet-600'"
            :disabled="!canOperate || nodeCount === 0"
            title="Kruskal：边按权值升序，用并查集避免成环"
            @click="emit('run', 'kruskal')"
          >
            Kruskal
          </button>
          <button
            class="py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-50 transition-colors"
            :class="theme === 'dark' ? 'bg-amber-600 hover:bg-amber-500' : 'bg-amber-500 hover:bg-amber-600'"
            :disabled="!canOperate || nodeCount === 0"
            title="Dijkstra：求起点到各顶点的最短距离"
            @click="emit('run', 'dijkstra')"
          >
            Dijkstra
          </button>
        </div>
        <p
          class="mt-2 text-xs leading-relaxed"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          DFS 用递归栈深入，BFS 用队列逐层扩展；Prim / Kruskal 求最小生成树，Dijkstra 求起点到各点的最短距离。画布下方同步显示辅助结构与结果。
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
        清空图
      </button>
    </div>
  </div>
</template>
