<script setup lang="ts">
/**
 * LinkedListCanvas.vue — 单链表 SVG 画布
 */
import { computed, watch, ref } from 'vue';
import type { LinkedListState, NodeStatus, ListNode } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: LinkedListState }>();
const { theme } = useTheme();

const NODE_W = 80;
const NODE_H = 48;
const DATA_W = 52;
const PTR_W = 28;
const GAP = 24;
const PAD_L = 40;

// 监听节点变化重新布局
function computeLayout() {
  let idx = 0;
  let curId = props.state.headId ?? props.state.firstDataId;
  const seen = new Set<string>();
  while (curId && !seen.has(curId)) {
    seen.add(curId);
    const n = props.state.nodes.get(curId);
    if (n) {
      n.x = PAD_L + idx * (NODE_W + GAP);
      n.y = 80;
      idx++;
      curId = n.nextId;
    } else break;
  }
  return idx;
}

const layout = ref(0);
watch(
  () => props.state.nodes.size + '-' + props.state.headId + '-' + props.state.firstDataId,
  () => { layout.value = computeLayout(); },
  { immediate: true }
);

// 按链顺序返回所有节点
const nodeList = computed(() => {
  const out: ListNode[] = [];
  let cur = props.state.headId ?? props.state.firstDataId;
  const seen = new Set<string>();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const n = props.state.nodes.get(cur);
    if (n) out.push(n);
    cur = n?.nextId ?? null;
  }
  return out;
});

const svgWidth = computed(() => {
  const c = nodeList.value.length;
  if (c === 0) return 480;
  return PAD_L + c * NODE_W + (c - 1) * GAP + 120;
});
const svgHeight = 180;

// head 指针坐标
const headCoords = computed(() => {
  const start = props.state.headId ?? props.state.firstDataId;
  if (!start) return null;
  const n = props.state.nodes.get(start);
  if (!n) return null;
  return {
    cx: n.x + PTR_W / 2,
    top: 40,
    bot: n.y - 1,
    tipL: n.x + PTR_W / 2 - 5,
    tipR: n.x + PTR_W / 2 + 5,
    tipY: n.y - 6,
  };
});

function colors(s: NodeStatus, isHead: boolean) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'pointer':    return d ? { f: '#312E81', o: '#A78BFA', t: '#C4B5FD' } : { f: '#E0E7FF', o: '#6366F1', t: '#4338CA' };
    case 'inserting':  return d ? { f: '#064E3B', o: '#34D399', t: '#6EE7B7' } : { f: '#DCFCE7', o: '#22C55E', t: '#166534' };
    case 'deleting':   return d ? { f: '#7F1D1D', o: '#F87171', t: '#FCA5A5' } : { f: '#FEE2E2', o: '#EF4444', t: '#991B1B' };
    case 'active':     return d ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A' } : { f: '#FEF3C7', o: '#F59E0B', t: '#78350F' };
    default:
      if (isHead) return d ? { f: '#1E293B', o: '#64748B', t: '#94A3B8' } : { f: '#F1F5F9', o: '#94A3B8', t: '#475569' };
      return d ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' } : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
  }
}
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg :width="svgWidth" :height="svgHeight" class="block mx-auto" :style="{ maxWidth: '100%' }">
      <defs>
        <marker id="ll-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="#60A5FA" />
        </marker>
      </defs>

      <!-- head 指针 -->
      <template v-if="headCoords">
        <text :x="headCoords.cx" :y="36" text-anchor="middle"
              fill="#EF4444" font-size="12" font-weight="700" font-family="JetBrains Mono, monospace">
          head
        </text>
        <line :x1="headCoords.cx" :y1="headCoords.top"
              :x2="headCoords.cx" :y2="headCoords.bot"
              stroke="#EF4444" stroke-width="2" />
        <polygon
          :points="`${headCoords.tipL},${headCoords.tipY} ${headCoords.tipR},${headCoords.tipY} ${headCoords.cx},${headCoords.bot - 1}`"
          fill="#EF4444" />
      </template>

      <!-- 空状态 -->
      <template v-if="nodeList.length === 0">
        <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle"
              :class="theme === 'dark' ? 'fill-slate-500' : 'fill-slate-400'"
              font-size="14">
          空链表 · 点击左侧预设场景开始
        </text>
      </template>

      <!-- 节点 -->
      <g v-for="node in nodeList" :key="node.id">
        <g :transform="`translate(${node.x}, ${node.y})`">
          <!-- 值域 -->
          <rect x="0" y="0" :width="DATA_W" :height="NODE_H" rx="6"
                :fill="colors(node.status, node.id === state.headId).f"
                :stroke="colors(node.status, node.id === state.headId).o"
                stroke-width="2" class="transition-all duration-300" />
          <line :x1="DATA_W" y1="0" :x2="DATA_W" :y2="NODE_H"
                :stroke="colors(node.status, node.id === state.headId).o"
                stroke-width="1" stroke-opacity="0.5" />
          <!-- 指针域 -->
          <rect :x="DATA_W" y="0" :width="PTR_W" :height="NODE_H" rx="0 6 6 0"
                :fill="theme === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.03)'"
                :stroke="colors(node.status, node.id === state.headId).o"
                stroke-width="2" class="transition-all duration-300" />
          <!-- 值文字 -->
          <text :x="DATA_W / 2" :y="NODE_H / 2 + 5" text-anchor="middle"
                :fill="colors(node.status, node.id === state.headId).t"
                font-size="13" font-weight="700" font-family="JetBrains Mono, monospace"
                class="transition-all duration-300 select-none">
            {{ node.value }}
          </text>
        </g>
      </g>

      <!-- 箭头 + null -->
      <g v-for="node in nodeList" :key="'a-' + node.id">
        <template v-if="node.nextId && state.nodes.get(node.nextId)">
          <line
            :x1="node.x + PTR_W"
            :y1="node.y + NODE_H / 2"
            :x2="state.nodes.get(node.nextId)!.x - 6"
            :y2="state.nodes.get(node.nextId)!.y + NODE_H / 2"
            stroke="#60A5FA" stroke-width="2" marker-end="url(#ll-arrow)" />
        </template>
        <template v-else>
          <line
            :x1="node.x + PTR_W"
            :y1="node.y + NODE_H / 2"
            :x2="node.x + PTR_W + 36"
            :y2="node.y + NODE_H / 2"
            :stroke="theme === 'dark' ? '#475569' : '#94A3B8'"
            stroke-width="1.5" stroke-dasharray="3 3" />
          <text
            :x="node.x + PTR_W + 42"
            :y="node.y + NODE_H / 2 + 4"
            :fill="theme === 'dark' ? '#64748B' : '#94A3B8'"
            font-size="11" font-family="JetBrains Mono, monospace" font-weight="600">
            null
          </text>
        </template>
      </g>
    </svg>
  </div>
</template>
