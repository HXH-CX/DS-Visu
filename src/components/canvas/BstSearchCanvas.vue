<script setup lang="ts">
/**
 * BstSearchCanvas.vue — 二叉搜索树查找画布
 *
 * 布局复用二叉树：x 由中序序号决定，y 由深度决定；
 * 查找路径上的结点变黄，命中结点变绿。
 */
import { computed } from 'vue';
import type { SearchState, BstNodeStatus } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: SearchState }>();
const { theme } = useTheme();

const bst = computed(() => props.state.bst);

// ========== 尺寸 ==========
const NODE_R = 22;
const H_GAP = 66;
const V_GAP = 80;
const PAD_X = 46;
const PAD_TOP = 68;
const PAD_BOTTOM = 66;

interface NodePos {
  x: number;
  y: number;
  depth: number;
}

const layout = computed(() => {
  const nodes = bst.value.nodes;
  const depths: Record<string, number> = {};
  const depthSeen = new Set<string>();
  const walkDepth = (id: string | null, d: number) => {
    if (!id || depthSeen.has(id) || !nodes[id]) return;
    depthSeen.add(id);
    depths[id] = d;
    walkDepth(nodes[id].leftId, d + 1);
    walkDepth(nodes[id].rightId, d + 1);
  };
  walkDepth(bst.value.rootId, 0);

  const pos: Record<string, NodePos> = {};
  let col = 0;
  const seen = new Set<string>();
  const walkX = (id: string | null) => {
    if (!id || seen.has(id) || !nodes[id]) return;
    seen.add(id);
    walkX(nodes[id].leftId);
    pos[id] = {
      x: PAD_X + col * H_GAP,
      y: PAD_TOP + (depths[id] ?? 0) * V_GAP,
      depth: depths[id] ?? 0,
    };
    col++;
    walkX(nodes[id].rightId);
  };
  walkX(bst.value.rootId);

  let maxDepth = 0;
  for (const id in depths) maxDepth = Math.max(maxDepth, depths[id]);
  return { pos, count: col, maxDepth };
});

const nodeCount = computed(() => Object.keys(bst.value.nodes).length);

const pathText = computed(() =>
  bst.value.searchPath.length > 0 ? bst.value.searchPath.join(' → ') : '（尚未开始）'
);

const infoY = computed(() => PAD_TOP + layout.value.maxDepth * V_GAP + NODE_R + 44);

const result = computed(() => {
  const d = theme.value === 'dark';
  const failColor = d ? '#F87171' : '#DC2626';
  const okColor = d ? '#34D399' : '#059669';
  const neutral = d ? '#64748B' : '#94A3B8';
  if (bst.value.foundId && bst.value.nodes[bst.value.foundId]) {
    return {
      text: `查找成功：命中结点 ${bst.value.nodes[bst.value.foundId].value}`,
      color: okColor,
    };
  }
  if (bst.value.searchPath.length > 0) {
    return { text: `查找失败：树中不存在 ${props.state.target ?? ''}`, color: failColor };
  }
  return { text: '尚未开始查找', color: neutral };
});

const svgWidth = computed(() => {
  const treeWidth = PAD_X * 2 + Math.max(layout.value.count - 1, 0) * H_GAP + NODE_R * 2;
  const pathWidth = 150 + pathText.value.length * 9;
  return Math.max(620, treeWidth, pathWidth);
});

const svgHeight = computed(() => infoY.value + PAD_BOTTOM);

// ========== 边 ==========
interface Edge {
  key: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  status: BstNodeStatus;
}

const edges = computed<Edge[]>(() => {
  const out: Edge[] = [];
  const { pos } = layout.value;
  const nodes = bst.value.nodes;
  for (const id in pos) {
    const p = pos[id];
    const n = nodes[id];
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
function nodeColors(s: BstNodeStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'visiting':
      return d
        ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A' }
        : { f: '#FEF3C7', o: '#D97706', t: '#78350F' };
    case 'found':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#A7F3D0' }
        : { f: '#D1FAE5', o: '#059669', t: '#064E3B' };
    default:
      return d
        ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
        : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
  }
}

function edgeColor(s: BstNodeStatus) {
  const d = theme.value === 'dark';
  if (s === 'visiting') return d ? '#FBBF24' : '#D97706';
  if (s === 'found') return d ? '#34D399' : '#059669';
  return d ? '#475569' : '#94A3B8';
}

const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const targetColor = computed(() => (theme.value === 'dark' ? '#FBBF24' : '#B45309'));
const pathColor = computed(() => (theme.value === 'dark' ? '#CBD5E1' : '#475569'));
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
      <!-- 顶部信息 -->
      <text
        x="18"
        y="20"
        font-size="12"
        font-weight="600"
        font-family="JetBrains Mono, monospace"
        :fill="infoColor"
      >
        二叉搜索树 · 结点 = {{ nodeCount }} · 比较 = {{ state.comparisons }}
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

      <!-- 空树 -->
      <text
        v-if="layout.count === 0"
        :x="svgWidth / 2"
        :y="PAD_TOP + 60"
        text-anchor="middle"
        font-size="15"
        :fill="emptyColor"
      >
        空树 · 请在左侧选择示例或随机生成
      </text>

      <!-- 边 -->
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

      <!-- 结点 -->
      <g
        v-for="(p, id) in layout.pos"
        :key="id"
        :transform="`translate(${p.x}, ${p.y})`"
        class="transition-all duration-300"
      >
        <circle
          :r="NODE_R"
          :fill="nodeColors(state.bst.nodes[id].status).f"
          :stroke="nodeColors(state.bst.nodes[id].status).o"
          stroke-width="2.5"
          class="transition-all duration-300"
        />
        <text
          text-anchor="middle"
          y="5"
          font-size="14"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="nodeColors(state.bst.nodes[id].status).t"
          class="transition-all duration-300 select-none"
        >
          {{ state.bst.nodes[id].value }}
        </text>
        <text
          v-if="id === state.bst.rootId"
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

      <!-- 查找路径与结果 -->
      <g v-if="layout.count > 0">
        <text :x="PAD_X" :y="infoY" font-size="13" font-weight="700" :fill="pathColor">
          查找路径
        </text>
        <text
          :x="PAD_X + 74"
          :y="infoY"
          font-size="14"
          font-family="JetBrains Mono, monospace"
          :fill="state.bst.searchPath.length > 0 ? pathColor : emptyColor"
        >
          {{ pathText }}
        </text>
        <text
          :x="PAD_X"
          :y="infoY + 26"
          font-size="13"
          font-family="JetBrains Mono, monospace"
          :fill="result.color"
        >
          {{ result.text }}
        </text>
      </g>
    </svg>
  </div>
</template>
