<script setup lang="ts">
/**
 * ArraySearchCanvas.vue — 顺序查找 / 二分查找的数组画布
 *
 * 单元格横向排列：比较中黄、命中绿、已排除灰；
 * 二分查找额外显示 [low, high] 区间与 mid 指针。
 */
import { computed } from 'vue';
import type { SearchState, SearchCellStatus } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: SearchState }>();
const { theme } = useTheme();

// ========== 尺寸 ==========
const CELL_W = 54;
const CELL_H = 50;
const GAP = 10;
const PAD_X = 40;
const ROW_Y = 118;
const POINTER_Y = ROW_Y + CELL_H + 8;
const RESULT_Y = ROW_Y + CELL_H + 74;

const count = computed(() => props.state.cells.length);
const svgWidth = computed(() =>
  Math.max(620, PAD_X * 2 + count.value * CELL_W + Math.max(count.value - 1, 0) * GAP)
);
const svgHeight = 270;

function cellX(index: number) {
  return PAD_X + index * (CELL_W + GAP);
}

const isBinary = computed(() => props.state.kind === 'binary');
const algorithmLabel = computed(() => (isBinary.value ? '二分查找' : '顺序查找'));

/** 顺序查找当前扫描位置 */
const scanIndex = computed(() =>
  props.state.cells.findIndex((c) => c.status === 'comparing')
);

const bracketVisible = computed(
  () => isBinary.value && props.state.low >= 0 && props.state.high >= props.state.low
);

const result = computed(() => {
  const d = theme.value === 'dark';
  const failColor = d ? '#F87171' : '#DC2626';
  const okColor = d ? '#34D399' : '#059669';
  const neutral = d ? '#64748B' : '#94A3B8';
  if (props.state.foundIndex === null) {
    return { text: '尚未开始查找', color: neutral };
  }
  if (props.state.foundIndex < 0) {
    return { text: `查找失败：未找到 ${props.state.target ?? ''}`, color: failColor };
  }
  const cell = props.state.cells[props.state.foundIndex];
  return {
    text: `查找成功：a[${props.state.foundIndex}] = ${cell?.value ?? ''}`,
    color: okColor,
  };
});

// ========== 颜色 ==========
function cellColors(s: SearchCellStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'comparing':
      return d
        ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A' }
        : { f: '#FEF3C7', o: '#D97706', t: '#78350F' };
    case 'found':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#A7F3D0' }
        : { f: '#D1FAE5', o: '#059669', t: '#064E3B' };
    case 'excluded':
      return d
        ? { f: '#1E293B', o: '#334155', t: '#475569' }
        : { f: '#F1F5F9', o: '#E2E8F0', t: '#CBD5E1' };
    default:
      return d
        ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
        : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
  }
}

const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const faintColor = computed(() => (theme.value === 'dark' ? '#64748B' : '#94A3B8'));
const targetColor = computed(() => (theme.value === 'dark' ? '#FBBF24' : '#B45309'));
const pointerColor = computed(() => (theme.value === 'dark' ? '#FBBF24' : '#D97706'));
const bracketColor = computed(() => (theme.value === 'dark' ? '#38BDF8' : '#0284C7'));
const emptyColor = computed(() => (theme.value === 'dark' ? '#64748B' : '#94A3B8'));
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg
      :width="svgWidth"
      :height="svgHeight"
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
        {{ algorithmLabel }} · 数据 = {{ count }} · 比较 = {{ state.comparisons }}
      </text>
      <text
        x="18"
        y="42"
        font-size="13"
        font-weight="700"
        font-family="JetBrains Mono, monospace"
        :fill="targetColor"
      >
        查找目标 key = {{ state.target ?? '—' }}
      </text>

      <!-- 空状态 -->
      <text
        v-if="count === 0"
        :x="svgWidth / 2"
        :y="ROW_Y + 20"
        text-anchor="middle"
        font-size="15"
        :fill="emptyColor"
      >
        暂无数据 · 请在左侧选择示例或随机生成
      </text>

      <!-- 二分查找区间括号 -->
      <g v-if="bracketVisible">
        <line
          :x1="cellX(state.low)"
          y1="76"
          :x2="cellX(state.high) + CELL_W"
          y2="76"
          :stroke="bracketColor"
          stroke-width="1.6"
        />
        <line :x1="cellX(state.low)" y1="76" :x2="cellX(state.low)" y2="84" :stroke="bracketColor" stroke-width="1.6" />
        <line
          :x1="cellX(state.high) + CELL_W"
          y1="76"
          :x2="cellX(state.high) + CELL_W"
          y2="84"
          :stroke="bracketColor"
          stroke-width="1.6"
        />
        <text
          :x="(cellX(state.low) + cellX(state.high) + CELL_W) / 2"
          y="68"
          text-anchor="middle"
          font-size="11"
          font-family="JetBrains Mono, monospace"
          :fill="bracketColor"
        >
          当前区间 [{{ state.low }}, {{ state.high }}]
        </text>
      </g>

      <!-- 单元格 -->
      <g v-for="(cell, i) in state.cells" :key="cell.id">
        <text
          :x="cellX(i) + CELL_W / 2"
          :y="ROW_Y - 8"
          text-anchor="middle"
          font-size="11"
          font-family="JetBrains Mono, monospace"
          :fill="faintColor"
        >
          [{{ i }}]
        </text>
        <rect
          :x="cellX(i)"
          :y="ROW_Y"
          :width="CELL_W"
          :height="CELL_H"
          rx="8"
          :fill="cellColors(cell.status).f"
          :stroke="cellColors(cell.status).o"
          stroke-width="2"
          class="transition-all duration-300"
        />
        <text
          :x="cellX(i) + CELL_W / 2"
          :y="ROW_Y + CELL_H / 2 + 6"
          text-anchor="middle"
          font-size="16"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="cellColors(cell.status).t"
          class="transition-all duration-300 select-none"
        >
          {{ cell.value }}
        </text>
      </g>

      <!-- 指针：二分 mid / 顺序扫描 i -->
      <g v-if="isBinary && state.mid >= 0 && state.mid < count">
        <path
          :d="`M ${cellX(state.mid) + CELL_W / 2 - 5} ${POINTER_Y} L ${cellX(state.mid) + CELL_W / 2 + 5} ${POINTER_Y} L ${cellX(state.mid) + CELL_W / 2} ${POINTER_Y + 7} Z`"
          :fill="pointerColor"
        />
        <text
          :x="cellX(state.mid) + CELL_W / 2"
          :y="POINTER_Y + 24"
          text-anchor="middle"
          font-size="11"
          font-weight="600"
          font-family="JetBrains Mono, monospace"
          :fill="pointerColor"
        >
          mid = {{ state.mid }}
        </text>
      </g>
      <g v-else-if="!isBinary && scanIndex >= 0">
        <path
          :d="`M ${cellX(scanIndex) + CELL_W / 2 - 5} ${POINTER_Y} L ${cellX(scanIndex) + CELL_W / 2 + 5} ${POINTER_Y} L ${cellX(scanIndex) + CELL_W / 2} ${POINTER_Y + 7} Z`"
          :fill="pointerColor"
        />
        <text
          :x="cellX(scanIndex) + CELL_W / 2"
          :y="POINTER_Y + 24"
          text-anchor="middle"
          font-size="11"
          font-weight="600"
          font-family="JetBrains Mono, monospace"
          :fill="pointerColor"
        >
          i = {{ scanIndex }}
        </text>
      </g>

      <!-- 结果 -->
      <text
        x="18"
        :y="RESULT_Y"
        font-size="13"
        font-family="JetBrains Mono, monospace"
        :fill="result.color"
      >
        {{ result.text }}
      </text>
    </svg>
  </div>
</template>
