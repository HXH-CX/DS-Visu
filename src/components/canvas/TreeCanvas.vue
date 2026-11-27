<script setup lang="ts">
/**
 * TreeCanvas.vue — 二叉树的 SVG 画布
 *
 * 布局：x 由中序遍历序号决定，y 由结点深度决定，
 * 这样任意形态的二叉树都能画得左右不重叠。
 */
import { computed } from 'vue';
import type { TreeState, TreeNodeStatus } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: TreeState }>();
const { theme } = useTheme();

// ========== 尺寸常量 ==========
const NODE_R = 22;
const H_GAP = 66;
const V_GAP = 80;
const PAD_X = 46;
const PAD_TOP = 52;
const PAD_BOTTOM = 78;

interface NodePos {
  x: number;
  y: number;
  depth: number;
}

// ========== 计算布局 ==========
const layout = computed(() => {
  const depths: Record<string, number> = {};
  const depthSeen = new Set<string>();
  const walkDepth = (id: string | null, d: number) => {
    if (!id || depthSeen.has(id) || !props.state.nodes[id]) return;
    depthSeen.add(id);
    depths[id] = d;
    const n = props.state.nodes[id];
    walkDepth(n.leftId, d + 1);
    walkDepth(n.rightId, d + 1);
  };
  walkDepth(props.state.rootId, 0);

  const pos: Record<string, NodePos> = {};
  let col = 0;
  const seen = new Set<string>();
  const walkX = (id: string | null) => {
    if (!id || seen.has(id) || !props.state.nodes[id]) return;
    seen.add(id);
    const n = props.state.nodes[id];
    walkX(n.leftId);
    pos[id] = {
      x: PAD_X + col * H_GAP,
      y: PAD_TOP + (depths[id] ?? 0) * V_GAP,
      depth: depths[id] ?? 0,
    };
    col++;
    walkX(n.rightId);
  };
  walkX(props.state.rootId);

  let maxDepth = 0;
  for (const id in depths) maxDepth = Math.max(maxDepth, depths[id]);
  return { pos, count: col, maxDepth };
});

const nodeCount = computed(() => Object.keys(props.state.nodes).length);

const sequenceText = computed(() =>
  props.state.visitOrder.length > 0 ? props.state.visitOrder.join(' → ') : '（尚未访问）'
);

const seqY = computed(
  () => PAD_TOP + layout.value.maxDepth * V_GAP + NODE_R + 44
);

const svgWidth = computed(() => {
  const treeWidth = PAD_X * 2 + Math.max(layout.value.count - 1, 0) * H_GAP + NODE_R * 2;
  const seqWidth = 110 + sequenceText.value.length * 9;
  return Math.max(620, treeWidth, seqWidth);
});

const svgHeight = computed(() => seqY.value + PAD_BOTTOM);

// ========== 边 ==========
interface Edge {
  key: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  status: TreeNodeStatus;
}

const edges = computed<Edge[]>(() => {
  const out: Edge[] = [];
  const { pos } = layout.value;
  for (const id in pos) {
    const p = pos[id];
    const n = props.state.nodes[id];
    if (!n) continue;
    for (const childId of [n.leftId, n.rightId]) {
      if (!childId || !pos[childId]) continue;
      const c = pos[childId];
      out.push({
        key: `${id}-${childId}`,
        x1: p.x,
        y1: p.y + NODE_R,
        x2: c.x,
        y2: c.y - NODE_R,
        status: n.status,
      });
    }
  }
  return out;
});

// ========== 颜色 ==========
function nodeColors(s: TreeNodeStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'visiting':
      return d
        ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A' }
        : { f: '#FEF3C7', o: '#D97706', t: '#78350F' };
    case 'visited':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#A7F3D0' }
        : { f: '#D1FAE5', o: '#059669', t: '#064E3B' };
    case 'queued':
      return d
        ? { f: '#3B0764', o: '#C084FC', t: '#E9D5FF' }
        : { f: '#F3E8FF', o: '#9333EA', t: '#581C87' };
    default:
      return d
        ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
        : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
  }
}

function edgeColor(s: TreeNodeStatus) {
  const d = theme.value === 'dark';
  if (s === 'visiting') return d ? '#FBBF24' : '#D97706';
  if (s === 'visited') return d ? '#34D399' : '#059669';
  if (s === 'queued') return d ? '#C084FC' : '#9333EA';
  return d ? '#475569' : '#94A3B8';
}

const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const seqLabelColor = computed(() => (theme.value === 'dark' ? '#CBD5E1' : '#475569'));
const seqValueColor = computed(() => (theme.value === 'dark' ? '#34D399' : '#059669'));
const rootColor = computed(() => (theme.value === 'dark' ? '#F87171' : '#DC2626'));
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
      <!-- 左上角信息 -->
      <text
        x="18"
        y="20"
        font-size="12"
        font-weight="600"
        font-family="JetBrains Mono, monospace"
        :fill="infoColor"
      >
        结点数 = {{ nodeCount }} · 已访问 = {{ state.visitOrder.length }}
      </text>
      <text
        x="18"
        y="37"
        font-size="11"
        font-family="JetBrains Mono, monospace"
        :fill="infoColor"
      >
        前序 / 中序 / 后序 / 层次
      </text>

      <!-- 空树 -->
      <text
        v-if="layout.count === 0"
        :x="svgWidth / 2"
        :y="svgHeight / 2"
        text-anchor="middle"
        font-size="15"
        :fill="emptyColor"
      >
        空树 · 请在左侧选择预设或随机生成
      </text>

      <!-- ==================== 边 ==================== -->
      <line
        v-for="e in edges"
        :key="e.key"
        :x1="e.x1"
        :y1="e.y1"
        :x2="e.x2"
        :y2="e.y2"
        :stroke="edgeColor(e.status)"
        stroke-width="2"
        stroke-linecap="round"
        class="transition-all duration-300"
      />

      <!-- ==================== 结点 ==================== -->
      <g
        v-for="(p, id) in layout.pos"
        :key="id"
        :transform="`translate(${p.x}, ${p.y})`"
        class="transition-all duration-300"
      >
        <circle
          :r="NODE_R"
          :fill="nodeColors(state.nodes[id].status).f"
          :stroke="nodeColors(state.nodes[id].status).o"
          stroke-width="2.5"
          class="transition-all duration-300"
        />
        <text
          text-anchor="middle"
          y="5"
          font-size="14"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="nodeColors(state.nodes[id].status).t"
          class="transition-all duration-300 select-none"
        >
          {{ state.nodes[id].value }}
        </text>
        <!-- 根标记 -->
        <text
          v-if="id === state.rootId"
          text-anchor="middle"
          :y="-NODE_R - 8"
          font-size="11"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="rootColor"
        >
          root
        </text>
      </g>

      <!-- ==================== 遍历序列 ==================== -->
      <g v-if="layout.count > 0">
        <text
          :x="PAD_X"
          :y="seqY"
          font-size="13"
          font-weight="700"
          :fill="seqLabelColor"
        >
          遍历序列
        </text>
        <text
          :x="PAD_X + 74"
          :y="seqY"
          font-size="14"
          font-family="JetBrains Mono, monospace"
          :fill="state.visitOrder.length > 0 ? seqValueColor : emptyColor"
        >
          {{ sequenceText }}
        </text>
      </g>
    </svg>
  </div>
</template>
