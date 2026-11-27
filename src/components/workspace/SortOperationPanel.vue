<script setup lang="ts">
/**
 * SortOperationPanel.vue — 排序操作面板
 *
 * 示例数据 / 随机数据 / 5 种排序 / 清空
 */
import { computed } from 'vue';
import { Play, Shuffle, Trash2 } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import type { SortState, SortAlgorithm } from '@/types';
import { SORT_PRESETS } from '@/data/code-snippets-sort';

interface Props {
  state: SortState;
  disabled?: boolean;
}
const props = defineProps<Props>();

const emit = defineEmits<{
  sort: [algorithm: SortAlgorithm];
  preset: [presetId: string];
  random: [];
  clear: [];
}>();

const { theme } = useTheme();

const canOperate = computed(() => !props.disabled);
const count = computed(() => props.state.bars.length);

const algorithms: { key: SortAlgorithm; label: string; hint: string }[] = [
  { key: 'bubble', label: '冒泡排序', hint: 'O(n²) · 相邻比较，大的后移' },
  { key: 'selection', label: '选择排序', hint: 'O(n²) · 每轮选出最小值' },
  { key: 'insertion', label: '插入排序', hint: 'O(n²) · 插入前面有序区间' },
  { key: 'quick', label: '快速排序', hint: 'O(n log n) · 枢轴划分' },
  { key: 'heap', label: '堆排序', hint: 'O(n log n) · 大根堆 + 下沉' },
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
        class="font-bold text-base"
        :class="theme === 'dark' ? 'text-white' : 'text-slate-800'"
      >
        排序算法
      </h3>
      <div
        class="mt-1 text-xs font-mono"
        :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
      >
        数据 = {{ count }} · 比较 = {{ state.comparisons }} · 交换/移动 = {{ state.swaps }}
      </div>
    </div>

    <div class="flex-1 overflow-auto p-4 space-y-4">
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
            v-for="preset in SORT_PRESETS"
            :key="preset.id"
            class="w-full text-left p-2.5 rounded-lg border transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            :class="theme === 'dark'
              ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-700 hover:border-lime-500 text-slate-200'
              : 'bg-slate-50 border-slate-200 hover:bg-lime-50 hover:border-lime-300 text-slate-700'"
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

      <!-- 随机数据 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          建数据
        </div>
        <button
          class="w-full py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-lime-600 hover:bg-lime-500' : 'bg-lime-500 hover:bg-lime-600'"
          :disabled="!canOperate"
          @click="emit('random')"
        >
          <Shuffle class="w-4 h-4" />
          随机生成 8 个数据
        </button>
      </div>

      <!-- 排序算法 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          开始排序
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="algo in algorithms"
            :key="algo.key"
            class="py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50 transition-colors"
            :class="theme === 'dark' ? 'bg-blue-600 hover:bg-blue-500' : 'bg-blue-500 hover:bg-blue-600'"
            :disabled="!canOperate"
            :title="algo.hint"
            @click="emit('sort', algo.key)"
          >
            {{ algo.label }}
          </button>
        </div>
        <p
          class="mt-2 text-xs leading-relaxed"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          点击算法立即开始动画，可随时暂停、单步或调速观察每一次比较与交换。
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
        清空数据
      </button>
    </div>
  </div>
</template>
