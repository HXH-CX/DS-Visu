<script setup lang="ts">
/**
 * GraphCanvas.vue — 无向图画布
 *
 * 上方按预设坐标渲染顶点与边；下方展示访问序列、DFS 递归栈 / BFS 队列，
 * 以及当前选择的存储结构（邻接矩阵或邻接表）。
 */
import { computed } from 'vue';
import type { GraphState, GraphNodeStatus, GraphEdge } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: GraphState }>();
const { theme } = useTheme();

// ========== 尺寸 ==========
const W = 680;
const NODE_R = 22;
const GRAPH_OFFSET_Y = 24;
const GRAPH_H = 330;
const INFO_Y = 356;
const STACK_Y = 392;
const QUEUE_Y = 422;
const STORAGE_TITLE_Y = 458;
const STORAGE_TOP = 474;
const CELL_W = 32;
const CELL_H = 28;
const HEADER_W = 44;

const nodeCount = computed(() => props.state.nodes.length);
const edgeCount = computed(() => props.state.edges.length);

/** 存储结构区域高度 */
const storageHeight = computed(() => {
  const n = nodeCount.value;
  if (n === 0) return 30;
  return props.state.kind === 'matrix' ? (n + 1) * CELL_H : n * 24;
});
const svgHeight = computed(() => STORAGE_TOP + storageHeight.value + 18);

const nodeMap = computed(() => {
  const map: Record<string, { x: number; y: number }> = {};
  for (const n of props.state.nodes) map[n.id] = { x: n.x, y: n.y };
  return map;
});

const startLabel = computed(() => {
  const n = props.state.nodes.find((x) => x.id === props.state.startId);
  return n?.label ?? '—';
});

// ========== 颜色 ==========
function nodeColors(s: GraphNodeStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'visiting':
      return d
        ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A' }
        : { f: '#FEF3C7', o: '#D97706', t: '#78350F' };
    case 'queued':
      return d
        ? { f: '#3B0764', o: '#C084FC', t: '#E9D5FF' }
        : { f: '#F3E8FF', o: '#9333EA', t: '#581C87' };
    case 'visited':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#A7F3D0' }
        : { f: '#D1FAE5', o: '#059669', t: '#064E3B' };
    default:
      return d
        ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
        : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
  }
}

function edgeColor(e: GraphEdge) {
  const d = theme.value === 'dark';
  const a = props.state.nodes.find((n) => n.id === e.from)?.status ?? 'normal';
  const b = props.state.nodes.find((n) => n.id === e.to)?.status ?? 'normal';
  const bothVisited = a === 'visited' && b === 'visited';
  const anyVisiting = a === 'visiting' || b === 'visiting';
  const anyQueued = a === 'queued' || b === 'queued';
  if (bothVisited) return d ? '#34D399' : '#059669';
  if (anyVisiting) return d ? '#FBBF24' : '#D97706';
  if (anyQueued) return d ? '#C084FC' : '#9333EA';
  return d ? '#475569' : '#CBD5E1';
}

const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const faintColor = computed(() => (theme.value === 'dark' ? '#64748B' : '#94A3B8'));
const startRingColor = computed(() => (theme.value === 'dark' ? '#F59E0B' : '#D97706'));
const emptyColor = computed(() => (theme.value === 'dark' ? '#64748B' : '#94A3B8'));

const chipFill = computed(() => (theme.value === 'dark' ? '#1E293B' : '#F1F5F9'));
const chipStroke = computed(() => (theme.value === 'dark' ? '#475569' : '#CBD5E1'));
const chipText = computed(() => (theme.value === 'dark' ? '#E2E8F0' : '#334155'));

const cellStroke = computed(() => (theme.value === 'dark' ? '#334155' : '#E2E8F0'));
const cellOnFill = computed(() => (theme.value === 'dark' ? '#1E3A5F' : '#DBEAFE'));
const cellOnText = computed(() => (theme.value === 'dark' ? '#93C5FD' : '#1D4ED8'));
const cellOffFill = computed(() => (theme.value === 'dark' ? '#0F172A' : '#FFFFFF'));

const legend: { status: GraphNodeStatus; label: string }[] = [
  { status: 'normal', label: '未访问' },
  { status: 'visiting', label: '正在访问' },
  { status: 'queued', label: '在队列中' },
  { status: 'visited', label: '已完成' },
];

// ========== 存储结构 ==========
const matrix = computed(() => {
  const ids = props.state.nodes.map((n) => n.id);
  const index = new Map(ids.map((id, i) => [id, i]));
  const m = ids.map(() => ids.map(() => 0));
  for (const e of props.state.edges) {
    const i = index.get(e.from);
    const j = index.get(e.to);
    if (i === undefined || j === undefined) continue;
    m[i][j] = 1;
    m[j][i] = 1;
  }
  return m;
});

const adjacencyRows = computed(() => {
  const map = new Map<string, string[]>();
  for (const n of props.state.nodes) map.set(n.id, []);
  for (const e of props.state.edges) {
    const a = props.state.nodes.find((n) => n.id === e.from)?.label;
    const b = props.state.nodes.find((n) => n.id === e.to)?.label;
    if (a && b) {
      map.get(e.from)?.push(b);
      map.get(e.to)?.push(a);
    }
  }
  return props.state.nodes.map((n) => ({
    label: n.label,
    neighbors: map.get(n.id) ?? [],
  }));
});
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg
      :width="W"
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
        无向图 · 顶点 = {{ nodeCount }} · 边 = {{ edgeCount }} · 起点 = {{ startLabel }}
      </text>

      <!-- 图例 -->
      <g
        v-for="(item, i) in legend"
        :key="item.status"
        :transform="`translate(${18 + i * 86}, 34)`"
      >
        <circle
          cx="6"
          cy="6"
          r="5"
          :fill="nodeColors(item.status).f"
          :stroke="nodeColors(item.status).o"
          stroke-width="1.5"
        />
        <text x="16" y="10" font-size="11" :fill="infoColor">
          {{ item.label }}
        </text>
      </g>

      <!-- 空状态 -->
      <text
        v-if="nodeCount === 0"
        :x="W / 2"
        :y="GRAPH_H / 2"
        text-anchor="middle"
        font-size="15"
        :fill="emptyColor"
      >
        暂无图 · 请在左侧选择示例图
      </text>

      <!-- 顶点与边 -->
      <g v-else :transform="`translate(0, ${GRAPH_OFFSET_Y})`">
        <!-- 边 -->
        <line
          v-for="e in state.edges"
          :key="e.id"
          :x1="nodeMap[e.from]?.x ?? 0"
          :y1="nodeMap[e.from]?.y ?? 0"
          :x2="nodeMap[e.to]?.x ?? 0"
          :y2="nodeMap[e.to]?.y ?? 0"
          :stroke="edgeColor(e)"
          stroke-width="2.5"
          stroke-linecap="round"
          class="transition-all duration-300"
        />

        <!-- 顶点 -->
        <g v-for="node in state.nodes" :key="node.id">
          <!-- 起点标记 -->
          <circle
            v-if="node.id === state.startId"
            :cx="node.x"
            :cy="node.y"
            :r="NODE_R + 6"
            fill="none"
            :stroke="startRingColor"
            stroke-width="1.6"
            stroke-dasharray="5 4"
          />
          <circle
            :cx="node.x"
            :cy="node.y"
            :r="NODE_R"
            :fill="nodeColors(node.status).f"
            :stroke="nodeColors(node.status).o"
            stroke-width="2.5"
            class="transition-all duration-300"
          />
          <text
            :x="node.x"
            :y="node.y + 5"
            text-anchor="middle"
            font-size="15"
            font-weight="700"
            font-family="JetBrains Mono, monospace"
            :fill="nodeColors(node.status).t"
            class="transition-all duration-300 select-none"
          >
            {{ node.label }}
          </text>
        </g>
      </g>

      <!-- 访问序列 -->
      <text
        x="24"
        :y="INFO_Y"
        font-size="12"
        font-family="JetBrains Mono, monospace"
        :fill="infoColor"
      >
        访问序列：{{ state.visitOrder.length ? state.visitOrder.join(' → ') : '（尚未开始）' }}
      </text>

      <!-- DFS 递归栈 -->
      <text x="24" :y="STACK_Y" font-size="12" font-family="JetBrains Mono, monospace" :fill="infoColor">
        DFS 递归栈
      </text>
      <text
        v-if="state.dfsStack.length === 0"
        x="112"
        :y="STACK_Y"
        font-size="12"
        :fill="faintColor"
      >
        （空）
      </text>
      <g
        v-for="(label, i) in state.dfsStack"
        :key="`dfs-${label}-${i}`"
        :transform="`translate(${112 + i * 38}, ${STACK_Y - 17})`"
      >
        <rect width="30" height="22" rx="5" :fill="chipFill" :stroke="chipStroke" />
        <text
          x="15"
          y="15"
          text-anchor="middle"
          font-size="11"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="chipText"
        >
          {{ label }}
        </text>
      </g>

      <!-- BFS 辅助队列 -->
      <text x="24" :y="QUEUE_Y" font-size="12" font-family="JetBrains Mono, monospace" :fill="infoColor">
        BFS 辅助队列
      </text>
      <text
        v-if="state.bfsQueue.length === 0"
        x="112"
        :y="QUEUE_Y"
        font-size="12"
        :fill="faintColor"
      >
        （空）
      </text>
      <g
        v-for="(label, i) in state.bfsQueue"
        :key="`bfs-${label}-${i}`"
        :transform="`translate(${112 + i * 38}, ${QUEUE_Y - 17})`"
      >
        <rect width="30" height="22" rx="5" :fill="chipFill" :stroke="chipStroke" />
        <text
          x="15"
          y="15"
          text-anchor="middle"
          font-size="11"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="chipText"
        >
          {{ label }}
        </text>
      </g>

      <!-- 存储结构 -->
      <text
        x="24"
        :y="STORAGE_TITLE_Y"
        font-size="12"
        font-weight="600"
        font-family="JetBrains Mono, monospace"
        :fill="infoColor"
      >
        存储结构 · {{ state.kind === 'matrix' ? '邻接矩阵' : '邻接表' }}
      </text>

      <!-- 邻接矩阵 -->
      <g v-if="state.kind === 'matrix'">
        <!-- 列表头 -->
        <text
          v-for="(node, j) in state.nodes"
          :key="`mh-${node.id}`"
          :x="HEADER_W + j * CELL_W + CELL_W / 2"
          :y="STORAGE_TOP + 18"
          text-anchor="middle"
          font-size="11"
          font-weight="600"
          font-family="JetBrains Mono, monospace"
          :fill="infoColor"
        >
          {{ node.label }}
        </text>
        <!-- 行 -->
        <g v-for="(node, i) in state.nodes" :key="`mr-${node.id}`">
          <text
            :x="HEADER_W - 14"
            :y="STORAGE_TOP + CELL_H + i * CELL_H + CELL_H / 2 + 4"
            text-anchor="end"
            font-size="11"
            font-weight="600"
            font-family="JetBrains Mono, monospace"
            :fill="infoColor"
          >
            {{ node.label }}
          </text>
          <g v-for="(_, j) in state.nodes" :key="`mc-${i}-${j}`">
            <rect
              :x="HEADER_W + j * CELL_W"
              :y="STORAGE_TOP + CELL_H + i * CELL_H"
              :width="CELL_W"
              :height="CELL_H"
              :fill="matrix[i][j] ? cellOnFill : cellOffFill"
              :stroke="cellStroke"
              stroke-width="1"
            />
            <text
              :x="HEADER_W + j * CELL_W + CELL_W / 2"
              :y="STORAGE_TOP + CELL_H + i * CELL_H + CELL_H / 2 + 4"
              text-anchor="middle"
              font-size="11"
              font-family="JetBrains Mono, monospace"
              :fill="matrix[i][j] ? cellOnText : faintColor"
            >
              {{ matrix[i][j] }}
            </text>
          </g>
        </g>
      </g>

      <!-- 邻接表 -->
      <g v-else>
        <g
          v-for="(row, i) in adjacencyRows"
          :key="`al-${row.label}`"
          :transform="`translate(24, ${STORAGE_TOP + i * 24})`"
        >
          <text
            y="16"
            font-size="12"
            font-weight="700"
            font-family="JetBrains Mono, monospace"
            :fill="chipText"
          >
            {{ row.label }}
          </text>
          <text y="16" x="26" font-size="12" :fill="faintColor">→</text>
          <text
            y="16"
            x="46"
            font-size="12"
            font-family="JetBrains Mono, monospace"
            :fill="infoColor"
          >
            {{ row.neighbors.length ? row.neighbors.join('  →  ') : 'NULL' }}
          </text>
        </g>
      </g>
    </svg>
  </div>
</template>
