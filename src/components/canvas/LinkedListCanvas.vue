<script setup lang="ts">
/**
 * LinkedListCanvas.vue — 单链表 SVG 画布 v2
 *
 * 增强点：
 *  1. 每个节点的指针域里直接画箭头图案 →（空槽也是）
 *  2. 连接线有"默认蓝"和"高亮紫"两种状态
 *  3. 当节点 status='pointer' 时，它发出的连接线变粗变紫 + 虚线动画
 *  4. 尾部 null 的箭头更明显，带叉号标记
 */
import { computed, watch, ref } from 'vue';
import type { LinkedListState, NodeStatus, ListNode } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: LinkedListState }>();
const { theme } = useTheme();

const NODE_W = 88;
const NODE_H = 52;
const DATA_W = 56;
const PTR_W = NODE_W - DATA_W;
const GAP = 32;
const PAD_L = 50;

function computeLayout() {
  let idx = 0;
  let curId = props.state.headId ?? props.state.firstDataId;
  const seen = new Set<string>();
  while (curId && !seen.has(curId)) {
    seen.add(curId);
    const n = props.state.nodes.get(curId);
    if (n) {
      n.x = PAD_L + idx * (NODE_W + GAP);
      n.y = 70;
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

// 按链顺序返回所有节点 —— 显式解构每个属性确保响应式追踪
// 同时构建一个 id → node 的 Map 方便模板查找
const nodeMap = computed(() => {
  const map = new Map<string, ListNode>();
  for (const n of props.state.nodes.values()) {
    map.set(n.id, {
      id: n.id, value: n.value, nextId: n.nextId, status: n.status, x: n.x, y: n.y,
    });
  }
  return map;
});

const nodeList = computed(() => {
  const out: ListNode[] = [];
  let cur = props.state.headId ?? props.state.firstDataId;
  const seen = new Set<string>();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const n = nodeMap.value.get(cur);
    if (n) out.push(n);
    cur = n?.nextId ?? null;
  }
  return out;
});

const svgWidth = computed(() => {
  const c = nodeList.value.length;
  if (c === 0) return 500;
  return PAD_L + c * NODE_W + (c - 1) * GAP + 140;
});
const svgHeight = 170;

const headCoords = computed(() => {
  const start = props.state.headId ?? props.state.firstDataId;
  if (!start) return null;
  const n = props.state.nodes.get(start);
  if (!n) return null;
  return { cx: n.x + DATA_W + PTR_W / 2, top: 20, bot: n.y - 2 };
});

function isPointerActive(n: ListNode): boolean {
  return n.status === 'pointer';
}

function colors(s: NodeStatus, isHead: boolean) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'pointer':
      return d
        ? { f: '#4C1D95', o: '#C4B5FD', t: '#E9D5FF', a: '#A78BFA' }
        : { f: '#EDE9FE', o: '#7C3AED', t: '#4C1D95', a: '#7C3AED' };
    case 'inserting':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#6EE7B7', a: '#34D399' }
        : { f: '#DCFCE7', o: '#16A34A', t: '#14532D', a: '#16A34A' };
    case 'deleting':
      return d
        ? { f: '#7F1D1D', o: '#F87171', t: '#FCA5A5', a: '#F87171' }
        : { f: '#FEE2E2', o: '#DC2626', t: '#7F1D1D', a: '#DC2626' };
    case 'active':
      return d
        ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A', a: '#FBBF24' }
        : { f: '#FEF3C7', o: '#D97706', t: '#78350F', a: '#D97706' };
    default:
      if (isHead)
        return d
          ? { f: '#1E293B', o: '#64748B', t: '#94A3B8', a: '#475569' }
          : { f: '#F1F5F9', o: '#94A3B8', t: '#475569', a: '#94A3B8' };
      return d
        ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE', a: '#3B82F6' }
        : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF', a: '#3B82F6' };
  }
}
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg :width="svgWidth" :height="svgHeight" class="block mx-auto" :style="{ maxWidth: '100%' }">
      <defs>
        <!-- 默认蓝色箭头 -->
        <marker id="arr-blue" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <path d="M0,0 L10,3.5 L0,7 Z" fill="#60A5FA" />
        </marker>
        <!-- 高亮紫色箭头 -->
        <marker id="arr-purple" markerWidth="12" markerHeight="9" refX="11" refY="4.5" orient="auto">
          <path d="M0,0 L12,4.5 L0,9 Z" fill="#A78BFA" />
        </marker>
        <!-- 绿色插入箭头 -->
        <marker id="arr-green" markerWidth="12" markerHeight="9" refX="11" refY="4.5" orient="auto">
          <path d="M0,0 L12,4.5 L0,9 Z" fill="#34D399" />
        </marker>
        <!-- 红色删除箭头 -->
        <marker id="arr-red" markerWidth="12" markerHeight="9" refX="11" refY="4.5" orient="auto">
          <path d="M0,0 L12,4.5 L0,9 Z" fill="#F87171" />
        </marker>
        <!-- 发光滤镜 -->
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <!-- head 指针 -->
      <template v-if="headCoords">
        <text :x="headCoords.cx" :y="18" text-anchor="middle"
              fill="#EF4444" font-size="13" font-weight="800" font-family="JetBrains Mono, monospace">
          head
        </text>
        <line :x1="headCoords.cx" :y1="22"
              :x2="headCoords.cx" :y2="headCoords.bot"
              stroke="#EF4444" stroke-width="2.5" />
        <polygon
          :points="`${headCoords.cx - 5},${headCoords.bot - 7} ${headCoords.cx + 5},${headCoords.bot - 7} ${headCoords.cx},${headCoords.bot - 1}`"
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

      <!-- ===== 连接线（先画，在节点后面） ===== -->
      <g v-for="node in nodeList" :key="'line-' + node.id">
        <template v-if="node.nextId && nodeMap.get(node.nextId)">
          <!-- 活跃的 pointer 发出的连接线：紫色 + 加粗 + 虚线动画 + 发光 -->
          <line
            v-if="isPointerActive(node)"
            :x1="node.x + NODE_W"
            :y1="node.y + NODE_H / 2"
            :x2="nodeMap.get(node.nextId)!.x - 4"
            :y2="nodeMap.get(node.nextId)!.y + NODE_H / 2"
            stroke="#A78BFA" stroke-width="3.5" marker-end="url(#arr-purple)"
            stroke-dasharray="8 4" filter="url(#glow)"
          >
            <animate attributeName="stroke-dashoffset" from="12" to="0" dur="0.6s" repeatCount="indefinite" />
          </line>
          <!-- 插入中节点发出的连接线：绿色加粗 -->
          <line
            v-else-if="node.status === 'inserting'"
            :x1="node.x + NODE_W"
            :y1="node.y + NODE_H / 2"
            :x2="nodeMap.get(node.nextId)!.x - 4"
            :y2="nodeMap.get(node.nextId)!.y + NODE_H / 2"
            stroke="#34D399" stroke-width="3" marker-end="url(#arr-green)" />
          <!-- 删除中节点发出的连接线：红色 -->
          <line
            v-else-if="node.status === 'deleting'"
            :x1="node.x + NODE_W"
            :y1="node.y + NODE_H / 2"
            :x2="nodeMap.get(node.nextId)!.x - 4"
            :y2="nodeMap.get(node.nextId)!.y + NODE_H / 2"
            stroke="#F87171" stroke-width="3" marker-end="url(#arr-red)" />
          <!-- 默认蓝色线 -->
          <line
            v-else
            :x1="node.x + NODE_W"
            :y1="node.y + NODE_H / 2"
            :x2="nodeMap.get(node.nextId)!.x - 4"
            :y2="nodeMap.get(node.nextId)!.y + NODE_H / 2"
            stroke="#60A5FA" stroke-width="2.2" marker-end="url(#arr-blue)" />
        </template>
        <template v-else>
          <!-- 指向 null -->
          <line
            :x1="node.x + NODE_W"
            :y1="node.y + NODE_H / 2"
            :x2="node.x + NODE_W + 40"
            :y2="node.y + NODE_H / 2"
            :stroke="isPointerActive(node) ? '#A78BFA' : (theme === 'dark' ? '#475569' : '#94A3B8')"
            :stroke-width="isPointerActive(node) ? 2.5 : 2"
            stroke-dasharray="4 3" />
          <!-- null 文字 + 叉号 -->
          <g :transform="`translate(${node.x + NODE_W + 45}, ${node.y + NODE_H / 2 - 8})`">
            <text :fill="isPointerActive(node) ? '#A78BFA' : (theme === 'dark' ? '#64748B' : '#94A3B8')"
                  font-size="11" font-family="JetBrains Mono, monospace" font-weight="700">
              NULL
            </text>
          </g>
          <g :transform="`translate(${node.x + NODE_W + 45}, ${node.y + NODE_H / 2 + 5})`"
             :stroke="isPointerActive(node) ? '#A78BFA' : (theme === 'dark' ? '#64748B' : '#94A3B8')"
             stroke-width="1.5">
            <line x1="0" y1="0" x2="10" y2="10" />
            <line x1="10" y1="0" x2="0" y2="10" />
          </g>
        </template>
      </g>

      <!-- ===== 节点 ===== -->
      <g v-for="node in nodeList" :key="node.id"
         :filter="isPointerActive(node) ? 'url(#glow)' : undefined"
         class="transition-all duration-300"
      >
        <g :transform="`translate(${node.x}, ${node.y})`">
          <!-- 值域 -->
          <rect x="0" y="0" :width="DATA_W" :height="NODE_H" rx="6"
                :fill="colors(node.status, node.id === state.headId).f"
                :stroke="colors(node.status, node.id === state.headId).o"
                :stroke-width="isPointerActive(node) ? 3 : 2"
                class="transition-all duration-300" />
          <!-- 分隔线 -->
          <line :x1="DATA_W" y1="0" :x2="DATA_W" :y2="NODE_H"
                :stroke="colors(node.status, node.id === state.headId).o"
                stroke-width="1" stroke-opacity="0.6" />
          <!-- 指针域 -->
          <rect :x="DATA_W" y="0" :width="PTR_W" :height="NODE_H" rx="0 6 6 0"
                :fill="isPointerActive(node)
                  ? (theme === 'dark' ? 'rgba(139,92,246,0.3)' : 'rgba(139,92,246,0.12)')
                  : (theme === 'dark' ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.035)')"
                :stroke="colors(node.status, node.id === state.headId).o"
                :stroke-width="isPointerActive(node) ? 3 : 2"
                class="transition-all duration-300" />

          <!-- 值文字 -->
          <text :x="DATA_W / 2" :y="NODE_H / 2 + 5" text-anchor="middle"
                :fill="colors(node.status, node.id === state.headId).t"
                font-size="14" font-weight="700" font-family="JetBrains Mono, monospace"
                class="transition-all duration-300 select-none">
            {{ node.value }}
          </text>

          <!-- 指针域里的箭头图案 →（无论是否有 nextId，都画，表示这是"指针域"） -->
          <g :transform="`translate(${DATA_W + 4}, ${NODE_H / 2})`">
            <!-- 横线 -->
            <line x1="0" y1="0" x2="14" y2="0"
                  :stroke="colors(node.status, node.id === state.headId).a" stroke-width="2" />
            <!-- 箭头三角 -->
            <polygon points="14,-4 20,0 14,4"
                     :fill="colors(node.status, node.id === state.headId).a" />
            <!-- 如果没有 nextId，箭头变叉号 -->
            <template v-if="!node.nextId">
              <line x1="14" y1="-5" x2="22" y2="3"
                    :stroke="colors(node.status, node.id === state.headId).a" stroke-width="1.5" />
              <line x1="14" y1="3" x2="22" y2="-5"
                    :stroke="colors(node.status, node.id === state.headId).a" stroke-width="1.5" />
            </template>
          </g>

          <!-- pointer 状态光晕 -->
          <circle v-if="isPointerActive(node)"
                  :cx="NODE_W / 2" :cy="NODE_H / 2" r="32" fill="none"
                  stroke="#A78BFA" stroke-width="2" opacity="0.5">
            <animate attributeName="r" from="22" to="36" dur="0.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.6" to="0" dur="0.8s" repeatCount="indefinite" />
          </circle>
        </g>
      </g>
    </svg>
  </div>
</template>
