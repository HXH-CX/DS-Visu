<script setup lang="ts">
/**
 * ExpressionCanvas.vue — 中缀转后缀 / 前缀的 SVG 画布
 *
 * 上方：中缀表达式，逐字符高亮扫描位置
 * 左侧：运算符栈 S
 * 右侧：输出序列（按生成顺序追加，前缀最后一步反转）
 */
import { computed } from 'vue';
import type {
  ExprConvertState,
  ConvertTokenStatus,
  ConvertStackStatus,
} from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: ExprConvertState }>();
const { theme } = useTheme();

// ========== 字符条尺寸 ==========
const TK_W = 30;
const TK_H = 38;
const TK_GAP = 6;
const TK_X0 = 28;
const TK_Y = 44;

// ========== 运算符栈尺寸 ==========
const STACK_X = 28;
const STACK_W = 96;
const CELL_H = 34;
const SLOT = 40;
const STACK_TOP_Y = 152;

// ========== 输出序列尺寸 ==========
const OUT_X = 180;
const OUT_Y = 152;
const OUT_W = 30;
const OUT_GAP = 5;

const isPrefix = computed(() => props.state.target === 'prefix');
const tokenCount = computed(() => props.state.tokens.length);

const opAndParenCount = computed(
  () => props.state.tokens.filter((t) => !/[A-Za-z0-9]/.test(t.char)).length
);
const slots = computed(() => Math.max(4, opAndParenCount.value + 1));

const stackBaseY = computed(() => STACK_TOP_Y + slots.value * SLOT);
const svgWidth = computed(() =>
  Math.max(
    560,
    OUT_X + Math.max(tokenCount.value, 1) * (OUT_W + OUT_GAP) + 40,
    TK_X0 * 2 + Math.max(tokenCount.value, 1) * (TK_W + TK_GAP)
  )
);
const svgHeight = computed(() => stackBaseY.value + 66);

function tokenX(i: number) {
  return TK_X0 + i * (TK_W + TK_GAP);
}
function slotTopY(i: number) {
  return stackBaseY.value - (i + 1) * SLOT + (SLOT - CELL_H) / 2;
}
function outX(k: number) {
  return OUT_X + k * (OUT_W + OUT_GAP);
}

// ========== 颜色 ==========
const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const emptyStroke = computed(() => (theme.value === 'dark' ? '#334155' : '#E2E8F0'));

function tokenColors(s: ConvertTokenStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'current':
      return d
        ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A' }
        : { f: '#FEF3C7', o: '#D97706', t: '#78350F' };
    case 'done':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#6EE7B7' }
        : { f: '#DCFCE7', o: '#16A34A', t: '#14532D' };
    default:
      return d
        ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
        : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
  }
}

function stackColors(s: ConvertStackStatus) {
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

function outputColors(status: 'normal' | 'active') {
  const d = theme.value === 'dark';
  if (status === 'active') {
    return d
      ? { f: '#064E3B', o: '#34D399', t: '#6EE7B7' }
      : { f: '#DCFCE7', o: '#16A34A', t: '#14532D' };
  }
  return d
    ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
    : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
}

const resultColor = computed(() => {
  if (props.state.result) return theme.value === 'dark' ? '#34D399' : '#16A34A';
  if (props.state.resultText) return theme.value === 'dark' ? '#F87171' : '#DC2626';
  return theme.value === 'dark' ? '#94A3B8' : '#64748B';
});
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg :width="svgWidth" :height="svgHeight" class="block mx-auto" :style="{ maxWidth: '100%' }">
      <!-- 顶部标签 -->
      <text x="18" y="24" font-size="12" font-weight="600" :fill="infoColor">
        中缀表达式{{ isPrefix ? ' · 从右向左扫描' : ' · 从左向右扫描' }}
      </text>
      <text
        :x="svgWidth - 18"
        y="24"
        text-anchor="end"
        font-size="12"
        font-weight="700"
        :fill="theme === 'dark' ? '#F9A8D4' : '#DB2777'"
      >
        → {{ isPrefix ? '前缀' : '后缀' }}
      </text>

      <!-- 字符条 -->
      <g v-for="t in state.tokens" :key="t.id">
        <rect
          :x="tokenX(t.index)"
          :y="TK_Y"
          :width="TK_W"
          :height="TK_H"
          rx="6"
          :fill="tokenColors(t.status).f"
          :stroke="tokenColors(t.status).o"
          :stroke-width="t.status === 'normal' ? 1.5 : 2"
          class="transition-all duration-300"
        />
        <text
          :x="tokenX(t.index) + TK_W / 2"
          :y="TK_Y + TK_H / 2 + 6"
          text-anchor="middle"
          font-size="17"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="tokenColors(t.status).t"
          class="transition-all duration-300 select-none"
        >
          {{ t.char }}
        </text>
      </g>

      <!-- 当前扫描指针 -->
      <g v-if="state.currentIndex >= 0 && state.currentIndex < state.tokens.length">
        <polygon
          :points="`${tokenX(state.currentIndex) + TK_W / 2 - 6},${TK_Y - 4} ${tokenX(state.currentIndex) + TK_W / 2 + 6},${TK_Y - 4} ${tokenX(state.currentIndex) + TK_W / 2},${TK_Y + 6}`"
          fill="#F59E0B"
          class="transition-all duration-300"
        />
      </g>

      <!-- 运算符栈标签 -->
      <text :x="STACK_X" :y="STACK_TOP_Y - 18" font-size="12" font-weight="600" :fill="infoColor">
        运算符栈 S
      </text>

      <!-- 运算符栈槽位 -->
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
      <!-- 运算符栈元素 -->
      <g v-for="(item, idx) in state.opStack" :key="item.id">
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
          {{ item.op }}
        </text>
      </g>

      <!-- 输出序列标签 -->
      <text :x="OUT_X" :y="OUT_Y - 18" font-size="12" font-weight="600" :fill="infoColor">
        输出序列{{ isPrefix ? '（最后反转）' : '' }}
      </text>

      <!-- 输出占位 -->
      <rect
        v-for="n in Math.max(tokenCount, 1)"
        :key="'outslot-' + n"
        :x="outX(n - 1)"
        :y="OUT_Y"
        :width="OUT_W"
        :height="CELL_H"
        rx="5"
        fill="none"
        :stroke="emptyStroke"
        stroke-width="1.2"
        stroke-dasharray="4 3"
        :opacity="0.6"
      />

      <!-- 输出元素 -->
      <g v-for="(item, idx) in state.output" :key="item.id">
        <rect
          :x="outX(idx)"
          :y="OUT_Y"
          :width="OUT_W"
          :height="CELL_H"
          rx="5"
          :fill="outputColors(item.status).f"
          :stroke="outputColors(item.status).o"
          stroke-width="2"
          class="transition-all duration-300"
        />
        <text
          :x="outX(idx) + OUT_W / 2"
          :y="OUT_Y + CELL_H / 2 + 6"
          text-anchor="middle"
          font-size="16"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="outputColors(item.status).t"
          class="transition-all duration-300 select-none"
        >
          {{ item.char }}
        </text>
      </g>

      <!-- 结果 -->
      <text
        v-if="state.resultText || state.error"
        :x="svgWidth / 2"
        :y="svgHeight - 16"
        text-anchor="middle"
        font-size="14"
        font-weight="700"
        :fill="resultColor"
      >
        {{ state.resultText || state.error }}
      </text>
    </svg>
  </div>
</template>
