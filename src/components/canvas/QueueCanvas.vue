<script setup lang="ts">
/**
 * QueueCanvas.vue — 队列的 SVG 画布
 *
 * 循环队列：水平排列的环形槽位，front 指队头（下），rear 指队尾下一空位（上）
 * 链队列：  水平排列的 data|next 节点，红色 front / 靛蓝 rear 指针
 */
import { computed } from 'vue';
import type { QueueState, QueueStatus, QueueElement } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: QueueState }>();
const { theme } = useTheme();

const isCircular = computed(() => props.state.kind === 'circular');

// ========== 循环队列尺寸 ==========
const PAD_L = 54;
const CELL_W = 54;
const CELL_H = 52;
const CELL_GAP = 8;
const CELL_Y = 96;

// ========== 链队列尺寸 ==========
const NODE_W = 88;
const NODE_H = 52;
const DATA_W = 56;
const PTR_W = NODE_W - DATA_W;
const NODE_GAP = 38;
const NODE_Y = 90;

const capacity = computed(() => props.state.capacity);

// ---------- 循环队列 ----------
function cellX(i: number) {
  return PAD_L + i * (CELL_W + CELL_GAP);
}
function cellCenter(i: number) {
  return cellX(i) + CELL_W / 2;
}

const cells = computed(() => {
  const arr: Array<{ index: number; el: QueueElement | null }> = [];
  for (let i = 0; i < capacity.value; i++) {
    arr.push({ index: i, el: props.state.elements.find((e) => e.index === i) ?? null });
  }
  return arr;
});

const circularWidth = computed(
  () => PAD_L * 2 + capacity.value * CELL_W + (capacity.value - 1) * CELL_GAP
);

// ---------- 链队列 ----------
interface RenderNode {
  id: string;
  value: number | string;
  nextId: string | null;
  status: QueueStatus;
  x: number;
  y: number;
  onMainChain: boolean;
}

const chainNodes = computed<RenderNode[]>(() => {
  const out: RenderNode[] = [];
  const seen = new Set<string>();
  let cur = props.state.frontId;
  let idx = 0;
  let guard = 0;
  while (cur && !seen.has(cur) && props.state.nodes[cur] && guard++ < 100) {
    seen.add(cur);
    const n = props.state.nodes[cur];
    out.push({
      id: n.id,
      value: n.value,
      nextId: n.nextId,
      status: n.status,
      x: PAD_L + idx * (NODE_W + NODE_GAP),
      y: NODE_Y,
      onMainChain: true,
    });
    idx++;
    cur = n.nextId;
  }
  return out;
});

/** 游离节点（刚 malloc 还没接入链）：紧贴队尾右侧 */
const strayNodes = computed<RenderNode[]>(() => {
  const ids = new Set(chainNodes.value.map((n) => n.id));
  const rightX =
    chainNodes.value.length > 0
      ? chainNodes.value[chainNodes.value.length - 1].x + NODE_W + NODE_GAP
      : PAD_L;
  const out: RenderNode[] = [];
  for (const id in props.state.nodes) {
    if (ids.has(id)) continue;
    const n = props.state.nodes[id];
    out.push({
      id: n.id,
      value: n.value,
      nextId: n.nextId,
      status: n.status,
      x: rightX,
      y: NODE_Y,
      onMainChain: false,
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

/** next 连接线（只连主链节点） */
const links = computed(() => {
  const out: Array<{ id: string; x1: number; y1: number; x2: number; y2: number; status: QueueStatus }> = [];
  for (const n of renderNodes.value) {
    // 只从主链节点出发画 next 连线，避免游离/待删除节点反向画出跨越箭头
    if (!n.onMainChain) continue;
    if (!n.nextId) continue;
    const t = nodeById.value[n.nextId];
    if (!t) continue;
    out.push({
      id: n.id,
      x1: n.x + NODE_W,
      y1: n.y + NODE_H / 2,
      x2: t.x - 4,
      y2: t.y + NODE_H / 2,
      status: n.status,
    });
  }
  return out;
});

/** 队尾 → NULL（有游离节点时不画，避免出现 NULL 与新节点并存） */
const nullTails = computed(() =>
  strayNodes.value.length > 0 ? [] : chainNodes.value.filter((n) => !n.nextId)
);

const linkedWidth = computed(() => {
  const n = Math.max(renderNodes.value.length, 1);
  return PAD_L + n * (NODE_W + NODE_GAP) + 120;
});

const frontNode = computed(() => chainNodes.value[0] ?? null);
const rearNode = computed(() => chainNodes.value[chainNodes.value.length - 1] ?? null);
const isEmptyLinked = computed(
  () => chainNodes.value.length === 0 && strayNodes.value.length === 0
);

const svgWidth = computed(() => (isCircular.value ? circularWidth.value : linkedWidth.value));
const svgHeight = computed(() => (isCircular.value ? 252 : 205));

// ========== 颜色 ==========
const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const faintColor = computed(() => (theme.value === 'dark' ? '#475569' : '#CBD5E1'));
const emptyStroke = computed(() => (theme.value === 'dark' ? '#334155' : '#E2E8F0'));
const ptrCellFill = computed(() =>
  theme.value === 'dark' ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.035)'
);

function statusColors(s: QueueStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'enqueuing':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#6EE7B7' }
        : { f: '#DCFCE7', o: '#16A34A', t: '#14532D' };
    case 'dequeuing':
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

function cellFill(el: QueueElement | null) {
  return el ? statusColors(el.status).f : 'none';
}
function cellStroke(el: QueueElement | null) {
  return el ? statusColors(el.status).o : emptyStroke.value;
}
function cellText(el: QueueElement | null) {
  return el ? statusColors(el.status).t : '';
}

function linkColor(s: QueueStatus) {
  if (s === 'enqueuing') return '#34D399';
  if (s === 'dequeuing' || s === 'disconnecting') return '#F87171';
  if (s === 'active') return '#FBBF24';
  return theme.value === 'dark' ? '#60A5FA' : '#3B82F6';
}
function linkMarker(s: QueueStatus) {
  if (s === 'enqueuing') return 'url(#que-green)';
  if (s === 'dequeuing' || s === 'disconnecting') return 'url(#que-red)';
  if (s === 'active') return 'url(#que-amber)';
  return theme.value === 'dark' ? 'url(#que-sky)' : 'url(#que-blue)';
}
function linkWidth(s: QueueStatus) {
  return s === 'normal' ? 2.2 : 3;
}
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg :width="svgWidth" :height="svgHeight" class="block mx-auto" :style="{ maxWidth: '100%' }">
      <defs>
        <marker id="que-blue" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <path d="M0,0 L9,3.5 L0,7 Z" fill="#3B82F6" />
        </marker>
        <marker id="que-sky" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <path d="M0,0 L9,3.5 L0,7 Z" fill="#60A5FA" />
        </marker>
        <marker id="que-green" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <path d="M0,0 L9,3.5 L0,7 Z" fill="#34D399" />
        </marker>
        <marker id="que-red" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <path d="M0,0 L9,3.5 L0,7 Z" fill="#F87171" />
        </marker>
        <marker id="que-amber" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <path d="M0,0 L9,3.5 L0,7 Z" fill="#FBBF24" />
        </marker>
        <marker id="que-front" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
          <path d="M0,0 L10,4 L0,8 Z" fill="#EF4444" />
        </marker>
        <marker id="que-rear" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
          <path d="M0,0 L10,4 L0,8 Z" fill="#6366F1" />
        </marker>
        <marker id="que-loop" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
          <path d="M0,0 L10,4 L0,8 Z" fill="#94A3B8" />
        </marker>
      </defs>

      <!-- ==================== 循环队列 ==================== -->
      <template v-if="isCircular">
        <g v-for="cell in cells" :key="'cell-' + cell.index">
          <rect
            :x="cellX(cell.index)"
            :y="CELL_Y"
            :width="CELL_W"
            :height="CELL_H"
            rx="8"
            :fill="cellFill(cell.el)"
            :stroke="cellStroke(cell.el)"
            :stroke-width="cell.el ? 2 : 1.5"
            :stroke-dasharray="cell.el ? undefined : '5 4'"
            class="transition-all duration-300"
          />
          <!-- 下标（左上角） -->
          <text
            :x="cellX(cell.index) + 6"
            :y="CELL_Y + 14"
            font-size="9"
            font-family="JetBrains Mono, monospace"
            font-weight="700"
            :fill="faintColor"
          >
            {{ cell.index }}
          </text>
          <!-- 值 -->
          <text
            v-if="cell.el"
            :x="cellCenter(cell.index)"
            :y="CELL_Y + CELL_H / 2 + 7"
            text-anchor="middle"
            font-size="17"
            font-weight="700"
            font-family="JetBrains Mono, monospace"
            :fill="cellText(cell.el)"
            class="transition-all duration-300 select-none"
          >
            {{ cell.el.value }}
          </text>
        </g>

        <!-- rear 指针（上方，指向队尾下一空位） -->
        <text
          :x="cellCenter(state.rear)"
          y="20"
          text-anchor="middle"
          fill="#6366F1"
          font-size="12"
          font-weight="800"
          font-family="JetBrains Mono, monospace"
        >
          rear
        </text>
        <line
          :x1="cellCenter(state.rear)"
          y1="26"
          :x2="cellCenter(state.rear)"
          y2="90"
          stroke="#6366F1"
          stroke-width="2"
          marker-end="url(#que-rear)"
          class="transition-all duration-300"
        />

        <!-- front 指针（下方，指向队头） -->
        <text
          :x="cellCenter(state.front)"
          y="192"
          text-anchor="middle"
          fill="#EF4444"
          font-size="12"
          font-weight="800"
          font-family="JetBrains Mono, monospace"
        >
          front
        </text>
        <line
          :x1="cellCenter(state.front)"
          y1="176"
          :x2="cellCenter(state.front)"
          y2="154"
          stroke="#EF4444"
          stroke-width="2"
          marker-end="url(#que-front)"
          class="transition-all duration-300"
        />

        <!-- 循环提示弧线 -->
        <path
          :d="`M ${cellX(capacity - 1) + CELL_W} 202 C ${cellX(capacity - 1) + CELL_W} 232, ${PAD_L} 232, ${PAD_L} 202`"
          stroke="#94A3B8"
          stroke-width="1.6"
          fill="none"
          stroke-dasharray="6 4"
          marker-end="url(#que-loop)"
          :opacity="theme === 'dark' ? 0.5 : 0.7"
        />
        <text
          :x="circularWidth / 2"
          y="246"
          text-anchor="middle"
          font-size="10"
          :fill="faintColor"
        >
          循环队列 · length = {{ state.length }} / {{ capacity - 1 }}
        </text>
      </template>

      <!-- ==================== 链队列 ==================== -->
      <template v-else>
        <!-- 空状态 -->
        <text
          v-if="isEmptyLinked"
          x="50%"
          y="45%"
          text-anchor="middle"
          :fill="theme === 'dark' ? '#64748B' : '#94A3B8'"
          font-size="14"
        >
          空队列 · 点击左侧预设场景开始
        </text>

        <!-- next 连接线 -->
        <line
          v-for="l in links"
          :key="'link-' + l.id"
          :x1="l.x1"
          :y1="l.y1"
          :x2="l.x2"
          :y2="l.y2"
          :stroke="linkColor(l.status)"
          :stroke-width="linkWidth(l.status)"
          :marker-end="linkMarker(l.status)"
          class="transition-all duration-300"
        />

        <!-- 队尾 → NULL -->
        <template v-for="n in nullTails" :key="'null-' + n.id">
          <line
            :x1="n.x + NODE_W"
            :y1="n.y + NODE_H / 2"
            :x2="n.x + NODE_W + 28"
            :y2="n.y + NODE_H / 2"
            :stroke="linkColor(n.status)"
            stroke-width="2"
            stroke-dasharray="4 3"
          />
          <text
            :x="n.x + NODE_W + 32"
            :y="n.y + NODE_H / 2 + 4"
            :fill="infoColor"
            font-size="10"
            font-family="JetBrains Mono, monospace"
            font-weight="700"
          >
            NULL
          </text>
        </template>

        <!-- 游离节点标记 -->
        <text
          v-for="node in strayNodes"
          :key="'st-' + node.id"
          :x="node.x + NODE_W / 2"
          :y="node.y - 10"
          text-anchor="middle"
          fill="#64748B"
          font-size="9"
          font-weight="600"
        >
          新节点
        </text>

        <!-- front 指针（上方，指向队头） -->
        <template v-if="frontNode">
          <text
            :x="frontNode.x + NODE_W / 2"
            y="26"
            text-anchor="middle"
            fill="#EF4444"
            font-size="12"
            font-weight="800"
            font-family="JetBrains Mono, monospace"
          >
            front
          </text>
          <line
            :x1="frontNode.x + NODE_W / 2"
            y1="32"
            :x2="frontNode.x + NODE_W / 2"
            y2="84"
            stroke="#EF4444"
            stroke-width="2"
            marker-end="url(#que-front)"
            class="transition-all duration-300"
          />
        </template>

        <!-- rear 指针（下方，指向队尾） -->
        <template v-if="rearNode">
          <text
            :x="rearNode.x + NODE_W / 2"
            y="196"
            text-anchor="middle"
            fill="#6366F1"
            font-size="12"
            font-weight="800"
            font-family="JetBrains Mono, monospace"
          >
            rear
          </text>
          <line
            :x1="rearNode.x + NODE_W / 2"
            y1="180"
            :x2="rearNode.x + NODE_W / 2"
            y2="148"
            stroke="#6366F1"
            stroke-width="2"
            marker-end="url(#que-rear)"
            class="transition-all duration-300"
          />
        </template>

        <!-- 节点 -->
        <g v-for="node in renderNodes" :key="node.id">
          <g :transform="`translate(${node.x}, ${node.y})`" class="transition-all duration-300">
            <!-- 值域 -->
            <rect
              x="0"
              y="0"
              :width="DATA_W"
              :height="NODE_H"
              rx="6"
              :fill="statusColors(node.status).f"
              :stroke="statusColors(node.status).o"
              stroke-width="2"
              class="transition-all duration-300"
            />
            <!-- 分隔线 -->
            <line
              :x1="DATA_W"
              y1="0"
              :x2="DATA_W"
              :y2="NODE_H"
              :stroke="statusColors(node.status).o"
              stroke-width="1"
              stroke-opacity="0.6"
            />
            <!-- 指针域 -->
            <rect
              :x="DATA_W"
              y="0"
              :width="PTR_W"
              :height="NODE_H"
              rx="0"
              :fill="ptrCellFill"
              :stroke="statusColors(node.status).o"
              stroke-width="2"
            />
            <!-- 值 -->
            <text
              :x="DATA_W / 2"
              :y="NODE_H / 2 + 5"
              text-anchor="middle"
              :fill="statusColors(node.status).t"
              font-size="14"
              font-weight="700"
              font-family="JetBrains Mono, monospace"
              class="transition-all duration-300 select-none"
            >
              {{ node.value }}
            </text>
            <!-- next 箭头图案 -->
            <g :transform="`translate(${DATA_W + 3}, ${NODE_H / 2})`">
              <line x1="0" y1="0" x2="12" y2="0" :stroke="statusColors(node.status).o" stroke-width="2" />
              <polygon points="12,-4 18,0 12,4" :fill="statusColors(node.status).o" />
              <!-- next 为空：× -->
              <template v-if="!node.nextId">
                <line x1="12" y1="-5" x2="20" y2="3" :stroke="statusColors(node.status).o" stroke-width="1.5" />
                <line x1="12" y1="3" x2="20" y2="-5" :stroke="statusColors(node.status).o" stroke-width="1.5" />
              </template>
            </g>
          </g>
        </g>
      </template>
    </svg>
  </div>
</template>
