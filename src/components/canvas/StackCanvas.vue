<script setup lang="ts">
/**
 * StackCanvas.vue — 栈的 SVG 画布
 *
 * 顺序栈：竖直排列的格子，栈底在下、栈顶在上，top 指针指向栈顶
 * 链栈：  竖直排列的节点（data | next），top 指针指向栈顶节点
 *
 * 两种实现都按"栈底对齐"布局：入栈/出栈时已有元素位置不动。
 */
import { computed } from 'vue';
import type { StackState, StackStatus } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: StackState }>();
const { theme } = useTheme();

const isSeq = computed(() => props.state.kind === 'sequential');

// ========== 尺寸 ==========
const PAD_TOP = 46;
const PAD_BOTTOM = 34;

// 顺序栈
const CELL_X = 112;
const CELL_W = 188;
const CELL_H = 34;
const CELL_SLOT = 42;

// 链栈
const NODE_X = 112;
const NODE_W = 168;
const NODE_DATA_W = 106;
const NODE_H = 34;
const NODE_SLOT = 48;

const SVG_WIDTH = 400;

const capacity = computed(() => Math.max(props.state.capacity, 5));

/** 显示的槽位数：顺序栈按容量，链栈按元素数动态增加 */
const slots = computed(() =>
  isSeq.value ? capacity.value : Math.max(6, props.state.length + 2)
);
const slotH = computed(() => (isSeq.value ? CELL_SLOT : NODE_SLOT));

const canvasBottom = computed(() => PAD_TOP + slots.value * slotH.value);
const svgHeight = computed(() => canvasBottom.value + PAD_BOTTOM);

/** slot 0 = 栈底，向上递增 */
function slotY(slot: number) {
  return canvasBottom.value - (slot + 1) * slotH.value;
}
function cellY(i: number) {
  return slotY(i) + (CELL_SLOT - CELL_H) / 2;
}
function cellCenterY(i: number) {
  return slotY(i) + CELL_SLOT / 2;
}
function nodeTopY(slot: number) {
  return slotY(slot) + (NODE_SLOT - NODE_H) / 2;
}

// ========== 顺序栈数据 ==========
const seqCells = computed(() =>
  Array.from({ length: capacity.value }, (_, i) => ({
    index: i,
    el: props.state.elements.find((e) => e.index === i) ?? null,
  }))
);
const seqTop = computed(() => (props.state.top >= 0 ? props.state.top : null));

// ========== 链栈数据 ==========
interface RenderNode {
  id: string;
  value: number | string;
  nextId: string | null;
  status: StackStatus;
  slot: number;
}

const chainNodes = computed<RenderNode[]>(() => {
  const out: RenderNode[] = [];
  const seen = new Set<string>();
  let cur = props.state.topId;
  let guard = 0;
  while (cur && !seen.has(cur) && props.state.nodes[cur] && guard++ < 100) {
    seen.add(cur);
    const n = props.state.nodes[cur];
    out.push({ id: n.id, value: n.value, nextId: n.nextId, status: n.status, slot: 0 });
    cur = n.nextId;
  }
  // 栈顶在最上方：slot = 链长 - 1 - 序号
  out.forEach((n, idx) => {
    n.slot = out.length - 1 - idx;
  });
  return out;
});

/** 游离节点（刚 malloc 还没接入 / 刚摘下还没释放）：紧贴栈顶上方 */
const strayNodes = computed<RenderNode[]>(() => {
  const ids = new Set(chainNodes.value.map((n) => n.id));
  const out: RenderNode[] = [];
  for (const id in props.state.nodes) {
    if (ids.has(id)) continue;
    const n = props.state.nodes[id];
    out.push({
      id: n.id,
      value: n.value,
      nextId: n.nextId,
      status: n.status,
      slot: chainNodes.value.length,
    });
  }
  return out;
});

const renderNodes = computed(() => [...chainNodes.value, ...strayNodes.value]);

const nodeById = computed(() => {
  const m: Record<string, RenderNode> = {};
  for (const n of renderNodes.value) m[n.id] = n;
  return m;
});

/** 节点之间的 next 箭头 */
const arrows = computed(() => {
  const out: Array<{ id: string; status: StackStatus; x: number; y1: number; y2: number }> = [];
  for (const n of renderNodes.value) {
    const t = n.nextId ? nodeById.value[n.nextId] : null;
    if (!t) continue;
    out.push({
      id: n.id,
      status: n.status,
      x: NODE_X + NODE_W / 2,
      y1: nodeTopY(n.slot) + NODE_H + 2,
      y2: nodeTopY(t.slot) - 3,
    });
  }
  return out;
});

const topPointer = computed(() => {
  const slot = chainNodes.value.length - 1;
  return {
    visible: slot >= 0,
    x: NODE_X + NODE_W / 2,
    y: slot >= 0 ? nodeTopY(slot) : 0,
  };
});

// ========== 颜色 ==========
function nodeColors(s: StackStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'pushing':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#6EE7B7' }
        : { f: '#DCFCE7', o: '#16A34A', t: '#14532D' };
    case 'popping':
    case 'disconnecting':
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

function arrowColor(s: StackStatus) {
  if (s === 'pushing') return '#34D399';
  if (s === 'popping' || s === 'disconnecting') return '#F87171';
  if (s === 'active') return '#FBBF24';
  return theme.value === 'dark' ? '#60A5FA' : '#3B82F6';
}
function arrowMarker(s: StackStatus) {
  if (s === 'pushing') return 'stk-green';
  if (s === 'popping' || s === 'disconnecting') return 'stk-red';
  if (s === 'active') return 'stk-amber';
  return theme.value === 'dark' ? 'stk-sky' : 'stk-blue';
}

const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const faintColor = computed(() => (theme.value === 'dark' ? '#475569' : '#CBD5E1'));
const emptyStroke = computed(() => (theme.value === 'dark' ? '#334155' : '#E2E8F0'));
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg
      :width="SVG_WIDTH"
      :height="svgHeight"
      class="block mx-auto"
      :style="{ maxWidth: '100%' }"
    >
      <defs>
        <marker id="stk-blue" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <path d="M0,0 L9,3.5 L0,7 Z" fill="#3B82F6" />
        </marker>
        <marker id="stk-sky" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <path d="M0,0 L9,3.5 L0,7 Z" fill="#60A5FA" />
        </marker>
        <marker id="stk-green" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <path d="M0,0 L9,3.5 L0,7 Z" fill="#34D399" />
        </marker>
        <marker id="stk-red" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <path d="M0,0 L9,3.5 L0,7 Z" fill="#F87171" />
        </marker>
        <marker id="stk-amber" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <path d="M0,0 L9,3.5 L0,7 Z" fill="#FBBF24" />
        </marker>
      </defs>

      <!-- 左上角状态 -->
      <text
        x="18"
        y="20"
        font-size="12"
        font-weight="600"
        font-family="JetBrains Mono, monospace"
        :fill="infoColor"
      >
        {{ isSeq ? 'S.top = ' + state.top : 'top = ' + (state.topId ? '栈顶节点' : 'NULL') }}
      </text>
      <text
        x="18"
        y="36"
        font-size="12"
        font-weight="600"
        font-family="JetBrains Mono, monospace"
        :fill="infoColor"
      >
        length = {{ state.length }}
      </text>

      <!-- ==================== 顺序栈 ==================== -->
      <template v-if="isSeq">
        <g v-for="cell in seqCells" :key="'cell-' + cell.index">
          <!-- 下标 -->
          <text
            :x="CELL_X - 12"
            :y="cellCenterY(cell.index) + 4"
            text-anchor="end"
            font-size="11"
            font-family="JetBrains Mono, monospace"
            font-weight="600"
            :fill="faintColor"
          >
            [{{ cell.index }}]
          </text>

          <!-- 格子 -->
          <rect
            :x="CELL_X"
            :y="cellY(cell.index)"
            :width="CELL_W"
            :height="CELL_H"
            rx="6"
            :fill="cell.el ? nodeColors(cell.el.status).f : 'none'"
            :stroke="cell.el ? nodeColors(cell.el.status).o : emptyStroke"
            :stroke-width="cell.el ? 2 : 1.5"
            :stroke-dasharray="cell.el ? undefined : '5 4'"
            class="transition-all duration-300"
          />
          <text
            v-if="cell.el"
            :x="CELL_X + CELL_W / 2"
            :y="cellCenterY(cell.index) + 5"
            text-anchor="middle"
            font-size="15"
            font-weight="700"
            font-family="JetBrains Mono, monospace"
            :fill="nodeColors(cell.el.status).t"
            class="transition-all duration-300 select-none"
          >
            {{ cell.el.value }}
          </text>
        </g>

        <!-- 栈底基线 -->
        <line
          :x1="CELL_X - 14"
          :y1="canvasBottom"
          :x2="CELL_X + CELL_W + 12"
          :y2="canvasBottom"
          :stroke="faintColor"
          stroke-width="1.5"
          stroke-dasharray="4 3"
        />
        <text
          :x="CELL_X + CELL_W / 2"
          :y="canvasBottom + 18"
          text-anchor="middle"
          font-size="11"
          :fill="infoColor"
        >
          栈底
        </text>

        <!-- top 指针 -->
        <g v-if="seqTop !== null">
          <line
            :x1="CELL_X + CELL_W + 54"
            :y1="cellCenterY(seqTop)"
            :x2="CELL_X + CELL_W + 8"
            :y2="cellCenterY(seqTop)"
            stroke="#F59E0B"
            stroke-width="2"
            marker-end="url(#stk-amber)"
          />
          <text
            :x="CELL_X + CELL_W + 32"
            :y="cellCenterY(seqTop) - 8"
            text-anchor="middle"
            font-size="12"
            font-weight="700"
            fill="#D97706"
          >
            top
          </text>
        </g>
        <text
          v-else
          :x="CELL_X + CELL_W + 16"
          :y="canvasBottom - 12"
          font-size="11"
          :fill="infoColor"
        >
          空栈
        </text>
      </template>

      <!-- ==================== 链栈 ==================== -->
      <template v-else>
        <!-- 节点 -->
        <g
          v-for="node in renderNodes"
          :key="node.id"
          :transform="`translate(${NODE_X}, ${nodeTopY(node.slot)})`"
          class="transition-all duration-300"
        >
          <rect
            :width="NODE_W"
            :height="NODE_H"
            rx="6"
            :fill="nodeColors(node.status).f"
            :stroke="nodeColors(node.status).o"
            stroke-width="2"
            class="transition-all duration-300"
          />
          <line
            :x1="NODE_DATA_W"
            y1="0"
            :x2="NODE_DATA_W"
            :y2="NODE_H"
            :stroke="faintColor"
            stroke-width="1.2"
          />
          <text
            :x="NODE_DATA_W / 2"
            :y="NODE_H / 2 + 5"
            text-anchor="middle"
            font-size="15"
            font-weight="700"
            font-family="JetBrains Mono, monospace"
            :fill="nodeColors(node.status).t"
            class="transition-all duration-300 select-none"
          >
            {{ node.value }}
          </text>
          <text
            v-if="!node.nextId"
            :x="NODE_DATA_W + (NODE_W - NODE_DATA_W) / 2"
            :y="NODE_H / 2 + 4"
            text-anchor="middle"
            font-size="9"
            font-family="JetBrains Mono, monospace"
            :fill="faintColor"
          >
            NULL
          </text>
        </g>

        <!-- 节点间箭头 -->
        <line
          v-for="a in arrows"
          :key="'arrow-' + a.id"
          :x1="a.x"
          :y1="a.y1"
          :x2="a.x"
          :y2="a.y2"
          :stroke="arrowColor(a.status)"
          stroke-width="2.4"
          :marker-end="`url(#${arrowMarker(a.status)})`"
          class="transition-all duration-300"
        />

        <!-- 栈底基线 -->
        <line
          :x1="NODE_X - 14"
          :y1="canvasBottom"
          :x2="NODE_X + NODE_W + 12"
          :y2="canvasBottom"
          :stroke="faintColor"
          stroke-width="1.5"
          stroke-dasharray="4 3"
        />
        <text
          :x="NODE_X + NODE_W / 2"
          :y="canvasBottom + 18"
          text-anchor="middle"
          font-size="11"
          :fill="infoColor"
        >
          栈底
        </text>

        <!-- top 指针 -->
        <g v-if="topPointer.visible">
          <line
            :x1="topPointer.x"
            :y1="topPointer.y - 24"
            :x2="topPointer.x"
            :y2="topPointer.y - 4"
            stroke="#EF4444"
            stroke-width="2"
            marker-end="url(#stk-red)"
          />
          <text
            :x="topPointer.x + 30"
            :y="topPointer.y - 22"
            text-anchor="middle"
            font-size="12"
            font-weight="700"
            fill="#EF4444"
          >
            top
          </text>
        </g>
        <text
          v-else
          :x="NODE_X + NODE_W / 2"
          :y="canvasBottom - 12"
          text-anchor="middle"
          font-size="11"
          :fill="infoColor"
        >
          空栈 · top = NULL
        </text>
      </template>
    </svg>
  </div>
</template>
