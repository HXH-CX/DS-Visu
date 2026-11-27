<script setup lang="ts">
/**
 * SortCanvas.vue — 排序算法的柱状图画布
 *
 * 柱子按下标水平排列，高度与值成正比；
 * 比较 / 交换 / 枢轴 / 已归位用不同颜色区分。
 */
import { computed } from 'vue';
import type { SortState, SortBarStatus } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: SortState }>();
const { theme } = useTheme();

// ========== 尺寸 ==========
const BAR_W = 40;
const GAP = 16;
const PAD_X = 40;
const BASELINE = 300;
const MAX_BAR_H = 200;
const SVG_H = 370;

const count = computed(() => props.state.bars.length);
const maxValue = computed(() => Math.max(1, ...props.state.bars.map((b) => b.value)));
const svgWidth = computed(() =>
  Math.max(560, PAD_X * 2 + Math.max(count.value, 1) * (BAR_W + GAP) - GAP)
);

function barHeight(value: number) {
  return Math.max(14, (value / maxValue.value) * MAX_BAR_H);
}
function barX(index: number) {
  return PAD_X + index * (BAR_W + GAP);
}
function barTop(value: number) {
  return BASELINE - barHeight(value);
}

// ========== 颜色 ==========
function barColors(s: SortBarStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'comparing':
      return d
        ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A' }
        : { f: '#FEF3C7', o: '#D97706', t: '#78350F' };
    case 'swapping':
      return d
        ? { f: '#7F1D1D', o: '#F87171', t: '#FCA5A5' }
        : { f: '#FEE2E2', o: '#DC2626', t: '#7F1D1D' };
    case 'pivot':
      return d
        ? { f: '#3B0764', o: '#C084FC', t: '#E9D5FF' }
        : { f: '#F3E8FF', o: '#9333EA', t: '#581C87' };
    case 'sorted':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#A7F3D0' }
        : { f: '#D1FAE5', o: '#059669', t: '#064E3B' };
    default:
      return d
        ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
        : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
  }
}

const algorithmLabel = computed(() => {
  const map: Record<string, string> = {
    bubble: '冒泡排序',
    selection: '选择排序',
    insertion: '插入排序',
    quick: '快速排序',
    heap: '堆排序',
  };
  return map[props.state.algorithm] ?? '排序';
});

const legend: { status: SortBarStatus; label: string }[] = [
  { status: 'normal', label: '未排序' },
  { status: 'comparing', label: '比较中' },
  { status: 'swapping', label: '交换' },
  { status: 'pivot', label: '枢轴/插入位' },
  { status: 'sorted', label: '已归位' },
];

const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const faintColor = computed(() => (theme.value === 'dark' ? '#475569' : '#94A3B8'));
const baselineColor = computed(() => (theme.value === 'dark' ? '#334155' : '#CBD5E1'));
const emptyColor = computed(() => (theme.value === 'dark' ? '#64748B' : '#94A3B8'));
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg
      :width="svgWidth"
      :height="SVG_H"
      class="block mx-auto"
      :style="{ maxWidth: '100%' }"
    >
      <!-- 顶部信息 -->
      <text
        x="18"
        y="20"
        font-size="12"
        font-weight="600"
        font-family="JetBrains Mono, monospace"
        :fill="infoColor"
      >
        {{ algorithmLabel }} · 数据 = {{ count }} · 比较 = {{ state.comparisons }} · 交换/移动 = {{ state.swaps }}
      </text>

      <!-- 图例 -->
      <g
        v-for="(item, i) in legend"
        :key="item.status"
        :transform="`translate(${18 + i * 92}, 34)`"
      >
        <rect
          width="10"
          height="10"
          rx="2"
          :fill="barColors(item.status).f"
          :stroke="barColors(item.status).o"
          stroke-width="1.5"
        />
        <text
          x="15"
          y="9"
          font-size="11"
          :fill="infoColor"
        >
          {{ item.label }}
        </text>
      </g>

      <!-- 空状态 -->
      <text
        v-if="count === 0"
        :x="svgWidth / 2"
        :y="BASELINE - 60"
        text-anchor="middle"
        font-size="15"
        :fill="emptyColor"
      >
        暂无数据 · 请在左侧选择示例或随机生成
      </text>

      <!-- 基线 -->
      <line
        :x1="PAD_X - 10"
        :y1="BASELINE"
        :x2="svgWidth - PAD_X + 10"
        :y2="BASELINE"
        :stroke="baselineColor"
        stroke-width="1.5"
      />

      <!-- 柱子 -->
      <g v-for="(bar, idx) in state.bars" :key="bar.id">
        <rect
          :x="barX(idx)"
          :y="barTop(bar.value)"
          :width="BAR_W"
          :height="barHeight(bar.value)"
          rx="5"
          :fill="barColors(bar.status).f"
          :stroke="barColors(bar.status).o"
          stroke-width="2"
          class="transition-all duration-300"
        />
        <text
          :x="barX(idx) + BAR_W / 2"
          :y="barTop(bar.value) - 8"
          text-anchor="middle"
          font-size="12"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="barColors(bar.status).t"
          class="transition-all duration-300 select-none"
        >
          {{ bar.value }}
        </text>
        <text
          :x="barX(idx) + BAR_W / 2"
          :y="BASELINE + 20"
          text-anchor="middle"
          font-size="11"
          font-family="JetBrains Mono, monospace"
          :fill="faintColor"
        >
          [{{ idx }}]
        </text>
      </g>
    </svg>
  </div>
</template>
