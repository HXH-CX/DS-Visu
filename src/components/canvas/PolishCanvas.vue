<script setup lang="ts">
/**
 * PolishCanvas.vue — 后缀 / 前缀转中缀的 SVG 画布
 *
 * 左侧：表达式栈 S
 * 右侧：运算区 —— 逐步展示“取出左操作数 / 取出右操作数 / 连接 / 压回栈”
 * 上方：波兰表达式，逐字符高亮扫描位置
 */
import { computed } from 'vue';
import type { PolishInfixState, ConvertTokenStatus } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: PolishInfixState }>();
const { theme } = useTheme();

// ========== 字符条尺寸 ==========
const TK_W = 30;
const TK_H = 38;
const TK_GAP = 6;
const TK_X0 = 28;
const TK_Y = 44;

// ========== 表达式栈尺寸 ==========
const STACK_X = 28;
const STACK_W = 220;
const CELL_H = 38;
const SLOT = 46;
const STACK_TOP_Y = 150;

// ========== 运算区尺寸 ==========
const WORK_X = 292;
const W_CELL = 120;
const W_CELL_H = 44;
const GAP = 16;
const opTextX = WORK_X + W_CELL + GAP;
const rightX = opTextX + 26;
const eqTextX = rightX + W_CELL + GAP;
const combX = eqTextX + 26;
const combW = 170;
const WORK_Y = 150;

const isPrefix = computed(() => props.state.target === 'prefixToInfix');
const tokenCount = computed(() => props.state.tokens.length);

const operandCount = computed(
  () => props.state.tokens.filter((t) => /[A-Za-z0-9]/.test(t.char)).length
);

const slots = computed(() => Math.max(4, operandCount.value + 1));
const stackBaseY = computed(() => STACK_TOP_Y + slots.value * SLOT);
const svgWidth = computed(() =>
  Math.max(
    850,
    TK_X0 * 2 + Math.max(tokenCount.value, 1) * (TK_W + TK_GAP),
    combX + combW + 40
  )
);
const svgHeight = computed(() => stackBaseY.value + 66);

function tokenX(i: number) {
  return TK_X0 + i * (TK_W + TK_GAP);
}
function slotTopY(i: number) {
  return stackBaseY.value - (i + 1) * SLOT + (SLOT - CELL_H) / 2;
}

// ========== 颜色 ==========
const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const emptyStroke = computed(() => (theme.value === 'dark' ? '#334155' : '#E2E8F0'));
const placeholderText = computed(() => (theme.value === 'dark' ? '#475569' : '#94A3B8'));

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

function stackColors(s: 'normal' | 'pushing' | 'popping' | 'active') {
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

const operandColors = computed(() =>
  theme.value === 'dark'
    ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
    : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' }
);
const combinedColors = computed(() =>
  theme.value === 'dark'
    ? { f: '#064E3B', o: '#34D399', t: '#6EE7B7' }
    : { f: '#DCFCE7', o: '#16A34A', t: '#14532D' }
);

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
        {{ isPrefix ? '前缀表达式 · 从右向左扫描' : '后缀表达式 · 从左向右扫描' }}
      </text>
      <text
        :x="svgWidth - 18"
        y="24"
        text-anchor="end"
        font-size="12"
        font-weight="700"
        :fill="theme === 'dark' ? '#F9A8D4' : '#DB2777'"
      >
        → 中缀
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

      <!-- 表达式栈标签 -->
      <text :x="STACK_X" :y="STACK_TOP_Y - 18" font-size="12" font-weight="600" :fill="infoColor">
        表达式栈 S（栈顶在上）
      </text>

      <!-- 栈槽位 -->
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
      <!-- 栈元素 -->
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
          :x="STACK_X + 12"
          :y="slotTopY(idx) + CELL_H / 2 + 5"
          font-size="13"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="stackColors(item.status).t"
          class="transition-all duration-300 select-none"
        >
          {{ item.expr }}
        </text>
      </g>

      <!-- 运算区 -->
      <text :x="WORK_X" :y="WORK_Y - 18" font-size="12" font-weight="600" :fill="infoColor">
        运算区
      </text>

      <!-- 左操作数 -->
      <rect
        :x="WORK_X"
        :y="WORK_Y"
        :width="W_CELL"
        :height="W_CELL_H"
        rx="6"
        :fill="state.work.left ? operandColors.f : 'none'"
        :stroke="state.work.left ? operandColors.o : emptyStroke"
        :stroke-width="state.work.left ? 2 : 1.4"
        :stroke-dasharray="state.work.left ? undefined : '5 4'"
        class="transition-all duration-300"
      />
      <text
        :x="WORK_X + W_CELL / 2"
        :y="WORK_Y + W_CELL_H / 2 + 6"
        text-anchor="middle"
        font-size="15"
        font-weight="700"
        font-family="JetBrains Mono, monospace"
        :fill="state.work.left ? operandColors.t : placeholderText"
        class="transition-all duration-300 select-none"
      >
        {{ state.work.left ?? '?' }}
      </text>
      <text
        :x="WORK_X + W_CELL / 2"
        :y="WORK_Y + W_CELL_H + 16"
        text-anchor="middle"
        font-size="10"
        :fill="infoColor"
      >
        左操作数
      </text>

      <!-- 运算符 -->
      <text
        :x="opTextX + 6"
        :y="WORK_Y + W_CELL_H / 2 + 7"
        text-anchor="middle"
        font-size="20"
        font-weight="800"
        font-family="JetBrains Mono, monospace"
        :fill="state.work.op ? (theme === 'dark' ? '#FBBF24' : '#D97706') : placeholderText"
        class="transition-all duration-300 select-none"
      >
        {{ state.work.op ?? '?' }}
      </text>

      <!-- 右操作数 -->
      <rect
        :x="rightX"
        :y="WORK_Y"
        :width="W_CELL"
        :height="W_CELL_H"
        rx="6"
        :fill="state.work.right ? operandColors.f : 'none'"
        :stroke="state.work.right ? operandColors.o : emptyStroke"
        :stroke-width="state.work.right ? 2 : 1.4"
        :stroke-dasharray="state.work.right ? undefined : '5 4'"
        class="transition-all duration-300"
      />
      <text
        :x="rightX + W_CELL / 2"
        :y="WORK_Y + W_CELL_H / 2 + 6"
        text-anchor="middle"
        font-size="15"
        font-weight="700"
        font-family="JetBrains Mono, monospace"
        :fill="state.work.right ? operandColors.t : placeholderText"
        class="transition-all duration-300 select-none"
      >
        {{ state.work.right ?? '?' }}
      </text>
      <text
        :x="rightX + W_CELL / 2"
        :y="WORK_Y + W_CELL_H + 16"
        text-anchor="middle"
        font-size="10"
        :fill="infoColor"
      >
        右操作数
      </text>

      <!-- 等号 -->
      <text
        :x="eqTextX + 4"
        :y="WORK_Y + W_CELL_H / 2 + 7"
        text-anchor="middle"
        font-size="20"
        font-weight="800"
        :fill="infoColor"
      >
        =
      </text>

      <!-- 组合结果 -->
      <rect
        :x="combX"
        :y="WORK_Y"
        :width="combW"
        :height="W_CELL_H"
        rx="6"
        :fill="state.work.combined ? combinedColors.f : 'none'"
        :stroke="state.work.combined ? combinedColors.o : emptyStroke"
        :stroke-width="state.work.combined ? 2 : 1.4"
        :stroke-dasharray="state.work.combined ? undefined : '5 4'"
        class="transition-all duration-300"
      />
      <text
        :x="combX + combW / 2"
        :y="WORK_Y + W_CELL_H / 2 + 6"
        text-anchor="middle"
        font-size="13"
        font-weight="700"
        font-family="JetBrains Mono, monospace"
        :fill="state.work.combined ? combinedColors.t : placeholderText"
        class="transition-all duration-300 select-none"
      >
        {{ state.work.combined ?? '?' }}
      </text>
      <text
        :x="combX + combW / 2"
        :y="WORK_Y + W_CELL_H + 16"
        text-anchor="middle"
        font-size="10"
        :fill="infoColor"
      >
        组合结果
      </text>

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
