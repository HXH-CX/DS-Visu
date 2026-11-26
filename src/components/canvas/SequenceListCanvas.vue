<script setup lang="ts">
/**
 * SequenceListCanvas.vue — 顺序表 SVG 画布
 *
 * 元素状态驱动颜色：
 *   normal   : 默认蓝背景 + 蓝色边框
 *   active   : 高亮黄色（正在检查/比较的元素）
 *   inserting: 新插入的元素（绿色闪一下）
 *   deleting : 待删除元素（红色）
 *   moving   : 正在移动的元素（偏移过渡）
 *
 * 利用 CSS transition 实现平滑动画。
 */
import { computed } from 'vue';
import type { SequenceListState, SeqElement } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{
  state: SequenceListState;
}>();

const { theme } = useTheme();

// 尺寸常量
const CELL_WIDTH = 72;
const CELL_HEIGHT = 56;
const CELL_GAP = 4;
const PADDING_LEFT = 24;
const LABEL_TOP = 24;
const CELL_START_Y = LABEL_TOP + 20;

// 动态计算画布宽高
const svgWidth = computed(() => PADDING_LEFT + props.state.capacity * CELL_WIDTH + (props.state.capacity - 1) * CELL_GAP + PADDING_LEFT);
const svgHeight = computed(() => CELL_START_Y + CELL_HEIGHT + 40);

// 获取元素颜色（根据 status）
function getElementColors(el: SeqElement, isDark: boolean) {
  switch (el.status) {
    case 'active':
      return isDark
        ? { fill: '#FEF3C7', stroke: '#F59E0B', text: '#78350F' }
        : { fill: '#FEF3C7', stroke: '#F59E0B', text: '#78350F' };
    case 'inserting':
      return isDark
        ? { fill: '#BBF7D0', stroke: '#10B981', text: '#064E3B' }
        : { fill: '#DCFCE7', stroke: '#22C55E', text: '#14532D' };
    case 'deleting':
      return isDark
        ? { fill: '#FECACA', stroke: '#EF4444', text: '#7F1D1D' }
        : { fill: '#FEE2E2', stroke: '#EF4444', text: '#7F1D1D' };
    case 'moving':
      return isDark
        ? { fill: '#C7D2FE', stroke: '#6366F1', text: '#1E1B4B' }
        : { fill: '#E0E7FF', stroke: '#6366F1', text: '#312E81' };
    default:
      return isDark
        ? { fill: '#3B82F6', stroke: '#60A5FA', text: '#FFFFFF' }
        : { fill: '#DBEAFE', stroke: '#3B82F6', text: '#1E40AF' };
  }
}

function getX(index: number) {
  return PADDING_LEFT + index * (CELL_WIDTH + CELL_GAP);
}

function getY() {
  return CELL_START_Y;
}
</script>

<template>
  <div class="w-full h-full overflow-auto">
    <svg
      :width="svgWidth"
      :height="svgHeight"
      class="block mx-auto"
      :style="{ maxWidth: '100%' }"
    >
      <!-- ========== 下标标注 ========== -->
      <g>
        <text
          v-for="i in state.capacity"
          :key="'idx-' + i"
          :x="getX(i - 1) + CELL_WIDTH / 2"
          :y="LABEL_TOP"
          text-anchor="middle"
          :class="theme === 'dark' ? 'fill-slate-500' : 'fill-slate-400'"
          font-size="12"
          font-family="JetBrains Mono, monospace"
          font-weight="600"
        >
          [{{ i - 1 }}]
        </text>
      </g>

      <!-- ========== 数组外框 ========== -->
      <rect
        :x="getX(0) - 6"
        :y="getY() - 6"
        :width="state.capacity * CELL_WIDTH + (state.capacity - 1) * CELL_GAP + 12"
        :height="CELL_HEIGHT + 12"
        rx="8"
        fill="none"
        :stroke="theme === 'dark' ? '#475569' : '#CBD5E1'"
        stroke-width="1.5"
        stroke-dasharray="4 3"
        class="opacity-60"
      />

      <!-- ========== 元素格子 ========== -->
      <g>
        <!-- 有元素的位置 -->
        <template v-for="el in state.elements" :key="el.id">
          <rect
            :x="getX(el.index)"
            :y="getY()"
            :width="CELL_WIDTH"
            :height="CELL_HEIGHT"
            rx="6"
            :fill="getElementColors(el, theme === 'dark').fill"
            :stroke="getElementColors(el, theme === 'dark').stroke"
            stroke-width="2"
            class="transition-all duration-300"
          />
          <text
            :x="getX(el.index) + CELL_WIDTH / 2"
            :y="getY() + CELL_HEIGHT / 2 + 6"
            text-anchor="middle"
            :fill="getElementColors(el, theme === 'dark').text"
            font-size="16"
            font-weight="700"
            font-family="JetBrains Mono, monospace"
            class="transition-all duration-300 select-none"
          >
            {{ el.value }}
          </text>

          <!-- 活跃态光晕 -->
          <circle
            v-if="el.status === 'active'"
            :cx="getX(el.index) + CELL_WIDTH / 2"
            :cy="getY() + CELL_HEIGHT / 2"
            r="40"
            fill="none"
            stroke="#F59E0B"
            stroke-width="2"
            opacity="0.5"
          >
            <animate attributeName="r" from="28" to="44" dur="0.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.6" to="0" dur="0.8s" repeatCount="indefinite" />
          </circle>
        </template>

        <!-- 空槽位（length 到 capacity - 1） -->
        <template v-for="i in (state.capacity - state.length)" :key="'empty-' + i">
          <rect
            :x="getX(state.length + i - 1)"
            :y="getY()"
            :width="CELL_WIDTH"
            :height="CELL_HEIGHT"
            rx="6"
            fill="none"
            :stroke="theme === 'dark' ? '#334155' : '#E2E8F0'"
            stroke-width="1.5"
            stroke-dasharray="3 3"
            class="opacity-70"
          />
        </template>
      </g>

      <!-- ========== 容量 / 长度标注 ========== -->
      <g>
        <!-- capacity 标注 -->
        <line
          :x1="getX(0)"
          :y1="getY() + CELL_HEIGHT + 16"
          :x2="getX(state.capacity - 1) + CELL_WIDTH"
          :y2="getY() + CELL_HEIGHT + 16"
          :stroke="theme === 'dark' ? '#64748B' : '#94A3B8'"
          stroke-width="1"
        />
        <text
          :x="(getX(0) + getX(state.capacity - 1) + CELL_WIDTH) / 2"
          :y="getY() + CELL_HEIGHT + 32"
          text-anchor="middle"
          :class="theme === 'dark' ? 'fill-slate-400' : 'fill-slate-500'"
          font-size="12"
          font-weight="600"
        >
          capacity = {{ state.capacity }}
        </text>

        <!-- length 标注 -->
        <line
          v-if="state.length > 0"
          :x1="getX(0)"
          :y1="getY() - 14"
          :x2="getX(state.length - 1) + CELL_WIDTH"
          :y2="getY() - 14"
          stroke="#3B82F6"
          stroke-width="1.5"
          marker-start="url(#len-arrow-l)"
          marker-end="url(#len-arrow-r)"
        />
        <text
          :x="state.length > 0
            ? (getX(0) + getX(state.length - 1) + CELL_WIDTH) / 2
            : getX(0)"
          :y="getY() - 20"
          text-anchor="middle"
          fill="#3B82F6"
          font-size="12"
          font-weight="700"
        >
          length = {{ state.length }}
        </text>

        <!-- 箭头标记 -->
        <defs>
          <marker id="len-arrow-l" markerWidth="6" markerHeight="5" refX="0" refY="2.5" orient="auto">
            <path d="M6,0 L0,2.5 L6,5 Z" fill="#3B82F6" />
          </marker>
          <marker id="len-arrow-r" markerWidth="6" markerHeight="5" refX="6" refY="2.5" orient="auto">
            <path d="M0,0 L6,2.5 L0,5 Z" fill="#3B82F6" />
          </marker>
        </defs>
      </g>
    </svg>
  </div>
</template>
