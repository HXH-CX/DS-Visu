<script setup lang="ts">
/**
 * LinkedListCanvas.vue v3 — 单链表 SVG 画布
 *
 * 简化设计：
 *   - 一个 computed 遍历链，同时计算坐标（x,y）和返回副本
 *   - 不再修改原始 Map，避免响应式混乱
 *   - 所有渲染都从这一个 computed 来
 */
import { computed } from 'vue';
import type { LinkedListState, NodeStatus } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: LinkedListState }>();
const { theme } = useTheme();

// 尺寸
const NODE_W = 88;
const NODE_H = 52;
const DATA_W = 56;
const PTR_W = NODE_W - DATA_W;
const GAP = 36;
const PAD_L = 50;

/**
 * 唯一数据源 —— 从 headId 走 nextId 链，计算坐标，返回渲染用数组。
 *
 * ⚠️ Vue 3 reactive Map 的关键陷阱：
 *    reactive(new Map()) 只追踪 Map 结构变化（set/delete/clear），
 *    不追踪 Map 内对象的属性变化（.status = 'pointer'）。
 *    所以必须用 _forceReactive computed 显式遍历所有节点属性，
 *    让 Vue 把 status/nextId/x/y 都纳入依赖追踪。
 */

// 强制 Vue 追踪 Map 内所有节点的属性变化
const _forceReactive = computed(() => {
  const parts: string[] = [];
  for (const n of props.state.nodes.values()) {
    // 每个属性都访问一次，建立响应式追踪
    parts.push(`${n.id}|${n.status}|${n.nextId}|${n.x}|${n.y}|${n.value}`);
  }
  return parts.join(';');
});

const renderNodes = computed(() => {
  _forceReactive.value;  // ← 关键！强制把所有节点属性纳入依赖
  const out = [];
  let curId = props.state.headId ?? props.state.firstDataId;
  const seen = new Set<string>();
  let idx = 0;
  while (curId && !seen.has(curId)) {
    seen.add(curId);
    const raw = props.state.nodes.get(curId);
    if (!raw) break;
    out.push({
      id: raw.id,
      value: raw.value,
      nextId: raw.nextId,
      status: raw.status,
      isHead: raw.id === props.state.headId,
      x: PAD_L + idx * (NODE_W + GAP),
      y: 70,
    });
    idx++;
    curId = raw.nextId ?? null;
  }
  return out;
});

// 从 renderNodes 构建 id → node 索引（已经被 _forceReactive 追踪）
const nodeById = computed(() => {
  const map = new Map<string, (typeof renderNodes.value)[number]>();
  for (const n of renderNodes.value) map.set(n.id, n);
  return map;
});

// 从 renderNodes 索引里取下一个节点（保证响应式）
function getNextNode(nextId: string | null) {
  if (!nextId) return null;
  return nodeById.value.get(nextId) ?? null;
}

const svgWidth = computed(() => {
  const c = renderNodes.value.length;
  if (c === 0) return 520;
  return PAD_L + c * NODE_W + (c - 1) * GAP + 140;
});
const svgHeight = 170;

// head 指针位置
const headTip = computed(() => {
  const first = renderNodes.value[0];
  if (!first) return null;
  return {
    // head 指针落在第一个节点的"指针域中心上方"
    x: first.x + NODE_W,           // 指针域右边缘
    y: first.y - 2,
  };
});

function isPointerActive(s: NodeStatus) { return s === 'pointer'; }
function isInserting(s: NodeStatus) { return s === 'inserting'; }
function isDeleting(s: NodeStatus) { return s === 'deleting'; }

function nodeColors(s: NodeStatus, isHead: boolean) {
  const d = theme.value === 'dark';
  if (isPointerActive(s)) return d
    ? { f: '#4C1D95', o: '#C4B5FD', t: '#E9D5FF', a: '#A78BFA' }
    : { f: '#EDE9FE', o: '#7C3AED', t: '#4C1D95', a: '#7C3AED' };
  if (isInserting(s)) return d
    ? { f: '#064E3B', o: '#34D399', t: '#6EE7B7', a: '#34D399' }
    : { f: '#DCFCE7', o: '#16A34A', t: '#14532D', a: '#16A34A' };
  if (isDeleting(s)) return d
    ? { f: '#7F1D1D', o: '#F87171', t: '#FCA5A5', a: '#F87171' }
    : { f: '#FEE2E2', o: '#DC2626', t: '#7F1D1D', a: '#DC2626' };
  if (s === 'active') return d
    ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A', a: '#FBBF24' }
    : { f: '#FEF3C7', o: '#D97706', t: '#78350F', a: '#D97706' };
  // normal
  if (isHead) return d
    ? { f: '#1E293B', o: '#64748B', t: '#94A3B8', a: '#475569' }
    : { f: '#F1F5F9', o: '#94A3B8', t: '#475569', a: '#94A3B8' };
  return d
    ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE', a: '#3B82F6' }
    : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF', a: '#3B82F6' };
}

// 连接线属性（根据来源节点 status）
function lineAttrs(fromStatus: NodeStatus) {
  if (isPointerActive(fromStatus))
    return { color: '#A78BFA', width: 3.5, marker: 'url(#arr-purple)', dash: true, glow: true };
  if (isInserting(fromStatus))
    return { color: '#34D399', width: 3, marker: 'url(#arr-green)', dash: false, glow: false };
  if (isDeleting(fromStatus))
    return { color: '#F87171', width: 3, marker: 'url(#arr-red)', dash: false, glow: false };
  return { color: '#60A5FA', width: 2.2, marker: 'url(#arr-blue)', dash: false, glow: false };
}
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg :width="svgWidth" :height="svgHeight" class="block mx-auto" :style="{ maxWidth: '100%' }">
      <defs>
        <marker id="arr-blue" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <path d="M0,0 L10,3.5 L0,7 Z" fill="#60A5FA" />
        </marker>
        <marker id="arr-purple" markerWidth="12" markerHeight="9" refX="11" refY="4.5" orient="auto">
          <path d="M0,0 L12,4.5 L0,9 Z" fill="#A78BFA" />
        </marker>
        <marker id="arr-green" markerWidth="12" markerHeight="9" refX="11" refY="4.5" orient="auto">
          <path d="M0,0 L12,4.5 L0,9 Z" fill="#34D399" />
        </marker>
        <marker id="arr-red" markerWidth="12" markerHeight="9" refX="11" refY="4.5" orient="auto">
          <path d="M0,0 L12,4.5 L0,9 Z" fill="#F87171" />
        </marker>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <!-- head 指针（只画一条从顶部指向第一个节点的箭头） -->
      <template v-if="headTip && renderNodes.length > 0">
        <text :x="headTip.x" y="18" text-anchor="middle"
              fill="#EF4444" font-size="13" font-weight="800" font-family="JetBrains Mono, monospace">
          head
        </text>
        <line :x1="headTip.x" y1="22" :x2="headTip.x" :y2="headTip.y"
              stroke="#EF4444" stroke-width="2.5" />
        <polygon
          :points="`${headTip.x - 5},${headTip.y - 7} ${headTip.x + 5},${headTip.y - 7} ${headTip.x},${headTip.y - 1}`"
          fill="#EF4444" />
      </template>

      <!-- 空状态 -->
      <template v-if="renderNodes.length === 0">
        <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle"
              :class="theme === 'dark' ? 'fill-slate-500' : 'fill-slate-400'" font-size="14">
          空链表 · 点击左侧预设场景开始
        </text>
      </template>

      <!-- ====== 连接线 ====== -->
      <g v-for="node in renderNodes" :key="'l-' + node.id">
        <template v-if="node.nextId && getNextNode(node.nextId)">
          <line
            :x1="node.x + NODE_W"
            :y1="node.y + NODE_H / 2"
            :x2="getNextNode(node.nextId)!.x - 4"
            :y2="getNextNode(node.nextId)!.y + NODE_H / 2"
            :stroke="lineAttrs(node.status).color"
            :stroke-width="lineAttrs(node.status).width"
            :marker-end="lineAttrs(node.status).marker"
            :filter="lineAttrs(node.status).glow ? 'url(#glow)' : undefined"
          >
            <animate v-if="lineAttrs(node.status).dash"
                     attributeName="stroke-dasharray" values="12 6;0 0" dur="0.5s"
                     repeatCount="indefinite" />
          </line>
        </template>
        <template v-else>
          <!-- 指向 null：虚线 + NULL + 叉号 -->
          <line
            :x1="node.x + NODE_W"
            :y1="node.y + NODE_H / 2"
            :x2="node.x + NODE_W + 40"
            :y2="node.y + NODE_H / 2"
            :stroke="isPointerActive(node.status) ? '#A78BFA' : (theme === 'dark' ? '#475569' : '#94A3B8')"
            stroke-width="2" stroke-dasharray="4 3" />
          <text :x="node.x + NODE_W + 45" :y="node.y + NODE_H / 2 - 6"
                :fill="isPointerActive(node.status) ? '#A78BFA' : (theme === 'dark' ? '#64748B' : '#94A3B8')"
                font-size="11" font-family="JetBrains Mono, monospace" font-weight="700">
            NULL
          </text>
          <g :transform="`translate(${node.x + NODE_W + 45}, ${node.y + NODE_H / 2 + 6})`"
             :stroke="isPointerActive(node.status) ? '#A78BFA' : (theme === 'dark' ? '#64748B' : '#94A3B8')"
             stroke-width="1.5">
            <line x1="0" y1="0" x2="10" y2="10" />
            <line x1="10" y1="0" x2="0" y2="10" />
          </g>
        </template>
      </g>

      <!-- ====== 节点 ====== -->
      <g v-for="node in renderNodes" :key="node.id"
         :filter="isPointerActive(node.status) ? 'url(#glow)' : undefined"
         class="transition-all duration-300"
      >
        <g :transform="`translate(${node.x}, ${node.y})`">
          <!-- 值域 -->
          <rect x="0" y="0" :width="DATA_W" :height="NODE_H" rx="6"
                :fill="nodeColors(node.status, node.isHead).f"
                :stroke="nodeColors(node.status, node.isHead).o"
                :stroke-width="isPointerActive(node.status) ? 3 : 2"
                class="transition-all duration-300" />
          <!-- 分隔线 -->
          <line :x1="DATA_W" y1="0" :x2="DATA_W" :y2="NODE_H"
                :stroke="nodeColors(node.status, node.isHead).o" stroke-width="1" stroke-opacity="0.6" />
          <!-- 指针域 -->
          <rect :x="DATA_W" y="0" :width="PTR_W" :height="NODE_H" rx="0 6 6 0"
                :fill="isPointerActive(node.status)
                  ? (theme === 'dark' ? 'rgba(139,92,246,0.3)' : 'rgba(139,92,246,0.12)')
                  : (theme === 'dark' ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.035)')"
                :stroke="nodeColors(node.status, node.isHead).o"
                :stroke-width="isPointerActive(node.status) ? 3 : 2" />

          <!-- 值文字 -->
          <text :x="DATA_W / 2" :y="NODE_H / 2 + 5" text-anchor="middle"
                :fill="nodeColors(node.status, node.isHead).t"
                font-size="14" font-weight="700" font-family="JetBrains Mono, monospace"
                class="transition-all duration-300 select-none">
            {{ node.value }}
          </text>

          <!-- 指针域内的箭头图案 -->
          <g :transform="`translate(${DATA_W + 4}, ${NODE_H / 2})`">
            <line x1="0" y1="0" x2="14" y2="0"
                  :stroke="nodeColors(node.status, node.isHead).a" stroke-width="2" />
            <polygon points="14,-4 20,0 14,4"
                     :fill="nodeColors(node.status, node.isHead).a" />
            <!-- 尾部叉号 -->
            <template v-if="!node.nextId">
              <line x1="14" y1="-5" x2="22" y2="3"
                    :stroke="nodeColors(node.status, node.isHead).a" stroke-width="1.5" />
              <line x1="14" y1="3" x2="22" y2="-5"
                    :stroke="nodeColors(node.status, node.isHead).a" stroke-width="1.5" />
            </template>
          </g>

          <!-- pointer 光晕 -->
          <circle v-if="isPointerActive(node.status)"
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
