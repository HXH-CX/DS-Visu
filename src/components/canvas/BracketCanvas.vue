<script setup lang="ts">
/**
 * BracketCanvas.vue — 括号匹配的 SVG 画布
 *
 * 上方：待匹配的字符串，逐字符高亮扫描位置
 * 下方：辅助栈，左括号入栈、右括号弹栈比对
 */
import { computed } from 'vue';
import type { BracketMatchState, BracketCharStatus, BracketStackStatus } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: BracketMatchState }>();
const { theme } = useTheme();

// ========== 字符条尺寸 ==========
const CH_W = 30;
const CH_H = 38;
const CH_GAP = 6;
const CH_X0 = 28;
const CH_Y = 44;

// ========== 栈尺寸 ==========
const STACK_X = 28;
const STACK_W = 130;
const CELL_H = 34;
const STACK_SLOT = 40;
const STACK_TOP_Y = 122;

const charCount = computed(() => props.state.chars.length);

/** 可能出现的最深栈深 = 左括号个数 */
const maxOpen = computed(() => {
  let n = 0;
  for (const c of props.state.chars) {
    if (c.char === '(' || c.char === '[' || c.char === '{') n++;
  }
  return n;
});
const slots = computed(() => Math.max(5, maxOpen.value + 1));

const stackBaseY = computed(() => STACK_TOP_Y + slots.value * STACK_SLOT);
const svgWidth = computed(() =>
  Math.max(520, CH_X0 * 2 + Math.max(charCount.value, 1) * (CH_W + CH_GAP))
);
const svgHeight = computed(() => stackBaseY.value + 60);

function charX(i: number) {
  return CH_X0 + i * (CH_W + CH_GAP);
}
function slotTopY(i: number) {
  return stackBaseY.value - (i + 1) * STACK_SLOT + (STACK_SLOT - CELL_H) / 2;
}

const topIndex = computed(() => props.state.stack.length - 1);

// ========== 颜色 ==========
const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const emptyStroke = computed(() => (theme.value === 'dark' ? '#334155' : '#E2E8F0'));

function charColors(s: BracketCharStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'current':
      return d
        ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A' }
        : { f: '#FEF3C7', o: '#D97706', t: '#78350F' };
    case 'matched':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#6EE7B7' }
        : { f: '#DCFCE7', o: '#16A34A', t: '#14532D' };
    case 'error':
      return d
        ? { f: '#7F1D1D', o: '#F87171', t: '#FCA5A5' }
        : { f: '#FEE2E2', o: '#DC2626', t: '#7F1D1D' };
    case 'skipped':
      return d
        ? { f: '#1E293B', o: '#334155', t: '#64748B' }
        : { f: '#F1F5F9', o: '#CBD5E1', t: '#94A3B8' };
    default:
      return d
        ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
        : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
  }
}

function stackColors(s: BracketStackStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'pushing':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#6EE7B7' }
        : { f: '#DCFCE7', o: '#16A34A', t: '#14532D' };
    case 'popping':
      return d
        ? { f: '#7F1D1D', o: '#F87171', t: '#FCA5A5' }
        : { f: '#FEE2E2', o: '#DC2626', t: '#7F1D1D' };
    case 'active':
      return d
        ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A' }
        : { f: '#FEF3C7', o: '#D97706', t: '#78350F' };
    default:
      return d
        ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
        : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
  }
}

const resultColor = computed(() => {
  if (props.state.result === 'matched') return theme.value === 'dark' ? '#34D399' : '#16A34A';
  if (props.state.result === 'mismatch' || props.state.result === 'unclosed')
    return theme.value === 'dark' ? '#F87171' : '#DC2626';
  return theme.value === 'dark' ? '#94A3B8' : '#64748B';
});
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg :width="svgWidth" :height="svgHeight" class="block mx-auto" :style="{ maxWidth: '100%' }">
      <!-- 输入串标签 -->
      <text x="18" y="24" font-size="12" font-weight="600" :fill="infoColor">输入串</text>

      <!-- 字符条 -->
      <g v-for="c in state.chars" :key="c.id">
        <rect
          :x="charX(c.index)"
          :y="CH_Y"
          :width="CH_W"
          :height="CH_H"
          rx="6"
          :fill="charColors(c.status).f"
          :stroke="charColors(c.status).o"
          :stroke-width="c.status === 'normal' ? 1.5 : 2"
          class="transition-all duration-300"
        />
        <text
          :x="charX(c.index) + CH_W / 2"
          :y="CH_Y + CH_H / 2 + 6"
          text-anchor="middle"
          font-size="17"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="charColors(c.status).t"
          class="transition-all duration-300 select-none"
        >
          {{ c.char }}
        </text>
      </g>

      <!-- 当前扫描指针 -->
      <g v-if="state.currentIndex >= 0 && state.currentIndex < state.chars.length">
        <polygon
          :points="`${charX(state.currentIndex) + CH_W / 2 - 6},${CH_Y - 4} ${charX(state.currentIndex) + CH_W / 2 + 6},${CH_Y - 4} ${charX(state.currentIndex) + CH_W / 2},${CH_Y + 6}`"
          fill="#F59E0B"
          class="transition-all duration-300"
        />
      </g>

      <!-- 栈标签 -->
      <text :x="STACK_X" :y="STACK_TOP_Y - 14" font-size="12" font-weight="600" :fill="infoColor">
        辅助栈 S {{ state.stack.length > 0 ? '(栈顶在上)' : '(空)' }}
      </text>

      <!-- 栈槽位占位 -->
      <rect
        v-for="n in slots"
        :key="'slot-' + n"
        :x="STACK_X"
        :y="slotTopY(n - 1)"
        :width="STACK_W"
        :height="CELL_H"
        rx="6"
        fill="none"
        :stroke="emptyStroke"
        stroke-width="1.5"
        stroke-dasharray="5 4"
      />

      <!-- 栈中元素（0 在最底） -->
      <g v-for="(item, idx) in state.stack" :key="item.id">
        <rect
          :x="STACK_X"
          :y="slotTopY(idx)"
          :width="STACK_W"
          :height="CELL_H"
          rx="6"
          :fill="stackColors(item.status).f"
          :stroke="stackColors(item.status).o"
          stroke-width="2"
          class="transition-all duration-300"
        />
        <text
          :x="STACK_X + STACK_W / 2"
          :y="slotTopY(idx) + CELL_H / 2 + 6"
          text-anchor="middle"
          font-size="17"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="stackColors(item.status).t"
          class="transition-all duration-300 select-none"
        >
          {{ item.char }}
        </text>
        <!-- 栈顶标记 -->
        <text
          v-if="idx === topIndex"
          :x="STACK_X + STACK_W + 8"
          :y="slotTopY(idx) + CELL_H / 2 + 4"
          font-size="11"
          font-weight="700"
          fill="#F59E0B"
        >
          ← 栈顶
        </text>
      </g>

      <!-- 结果 -->
      <text
        v-if="state.resultText"
        :x="svgWidth / 2"
        :y="svgHeight - 18"
        text-anchor="middle"
        font-size="14"
        font-weight="700"
        :fill="resultColor"
      >
        {{ state.resultText }}
      </text>
    </svg>
  </div>
</template>
