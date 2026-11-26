<script setup lang="ts">
/**
 * LinkedListCanvas.vue v6 — 四种链表统一 SVG 画布
 *
 * 支持：单向 / 单向循环 / 双向 / 双向循环
 *
 * 渲染差异：
 *   - 循环链表：尾部画弧形箭头绕回 head（在节点下方）
 *   - 双向链表：每个节点除了 next 箭头（实线向右），还画 prev 箭头（虚线向左）
 *     节点指针域内部图案也改成双向 ↔
 *
 * 依赖 LinkedListState.nodes 是 Record<string, ListNode>，
 * Vue reactive() 深度代理，属性变化自动触发重算。
 */
import { computed } from 'vue';
import type { LinkedListState, NodeStatus } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: LinkedListState }>();
const { theme } = useTheme();

const NODE_W = 88;
const NODE_H = 52;
const DATA_W = 56;
const PTR_W = NODE_W - DATA_W;
const GAP = 36;
const PAD_L = 50;

const isCircular = computed(() =>
  props.state.listType === 'circular' || props.state.listType === 'doubleCircular'
);
const isDouble = computed(() =>
  props.state.listType === 'double' || props.state.listType === 'doubleCircular'
);

// 双向链表节点：prev | data | next 三格
const D_PTR_W = 26;
const D_DATA_W = 60;
// 当前链表类型的节点宽度（单链 88，双链 26+60+26=112）
const nodeW = computed(() => (isDouble.value ? D_PTR_W * 2 + D_DATA_W : NODE_W));

/** 主链 + 游离节点（游离只渲染 inserting/deleting 状态） */
const renderNodes = computed(() => {
  const nodes = props.state.nodes;
  const mainList: Array<{
    id: string; value: number | string; nextId: string | null; prevId: string | null;
    status: NodeStatus; isHead: boolean; x: number; y: number; onMainChain: boolean;
  }> = [];
  const seen = new Set<string>();
  let idx = 0;

  let curId = props.state.headId;
  const safeMax = 200;  // 防死循环
  let safety = 0;
  while (curId && !seen.has(curId) && nodes[curId] && safety++ < safeMax) {
    seen.add(curId);
    const n = nodes[curId];
    mainList.push({
      id: n.id,
      value: n.value,
      nextId: n.nextId,
      prevId: n.prevId,
      status: n.status,
      isHead: n.id === props.state.headId,
      x: PAD_L + idx * (nodeW.value + GAP),
      y: 70,
      onMainChain: true,
    });
    idx++;
    // 非循环或安全条件：如果 nextId 已被 seen 就停止
    if (n.nextId && !isCircular.value && seen.has(n.nextId)) break;
    if (n.nextId && isCircular.value && n.nextId === props.state.headId) {
      // 循环尾部，先把 head 也加进 mainList（但 index 不递增）
      // 实际上 mainList 已经包含 head 了（curId 初始就是 head），这里 break
      break;
    }
    curId = n.nextId;
  }

  // 游离节点（非主链上的）
  const strayList: typeof mainList = [];
  for (const id in nodes) {
    if (!seen.has(id)) {
      const n = nodes[id];
      if (n.status !== 'inserting' && n.status !== 'deleting') continue;
      let targetX: number;
      // 游离节点定位：悬在"前驱与后继之间的空隙正上方"（即插入点中间），
      // 而不是对齐某个方块的坐标
      // 例外：循环链表尾插时 nextId 指向 head（画面最左），应放在最后一个节点右侧
      const nextNode = n.nextId ? mainList.find(m => m.id === n.nextId) : undefined;
      if (nextNode && !(isCircular.value && n.nextId === props.state.headId)) {
        // 空隙中点 = next.x - GAP/2，再减去自身一半宽度
        targetX = nextNode.x - (nodeW.value + GAP) / 2;
      } else {
        targetX = mainList.length > 0 ? mainList[mainList.length - 1].x + nodeW.value + GAP : PAD_L;
      }
      strayList.push({
        id: n.id, value: n.value, nextId: n.nextId, prevId: n.prevId,
        status: n.status, isHead: false, x: targetX, y: 10, onMainChain: false,
      });
    }
  }

  return [...mainList, ...strayList];
});

const nodeById = computed(() => {
  const m: Record<string, (typeof renderNodes.value)[number]> = {};
  for (const n of renderNodes.value) m[n.id] = n;
  return m;
});
function getNode(id: string | null | undefined) {
  if (!id) return null;
  return nodeById.value[id] ?? null;
}

const mainChainOnly = computed(() => renderNodes.value.filter(n => n.onMainChain));

const svgWidth = computed(() => {
  const c = mainChainOnly.value.length;
  if (c === 0) return 520;
  const base = PAD_L + c * nodeW.value + (c - 1) * GAP + 140;
  // 游离节点及其绕行弧线会超出主链宽度，按最右元素补齐，避免右侧被裁掉
  const rightmost = renderNodes.value.reduce((m, n) => Math.max(m, n.x + nodeW.value), 0);
  return Math.max(base, rightmost + 120);
});
const svgHeight = 200;  // 多一点空间画循环弧形箭头

const headTip = computed(() => {
  const first = mainChainOnly.value[0];
  if (!first) return null;
  // 指向头结点顶部中心（避免落在右边缘、与上方游离节点/文字重叠）
  return { x: first.x + nodeW.value / 2, y: first.y - 2 };
});

// 循环链表：尾部 → head 的弧形箭头
const cycleArrow = computed(() => {
  if (!isCircular.value) return null;
  const main = mainChainOnly.value;
  if (main.length < 2) return null;
  const last = main[main.length - 1];
  const head = main[0];
  if (!last || !head || last.id === head.id) return null;
  // 尾部的 nextId 必须指向 head 才算有效循环
  if (last.nextId !== head.id) return null;
  return { last, head };
});

function isPointerActive(s: NodeStatus) { return s === 'pointer'; }
function isInserting(s: NodeStatus) { return s === 'inserting'; }
function isDeleting(s: NodeStatus) { return s === 'deleting'; }
function isDisconnecting(s: NodeStatus) { return s === 'disconnecting'; }

function nodeColors(s: NodeStatus, isHead: boolean) {
  const d = theme.value === 'dark';
  if (isDisconnecting(s)) return d
    ? { f: '#450A0A', o: '#FCA5A5', t: '#FEE2E2', a: '#FCA5A5' }
    : { f: '#FEF2F2', o: '#EF4444', t: '#7F1D1D', a: '#EF4444' };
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
  if (isHead) return d
    ? { f: '#1E293B', o: '#64748B', t: '#94A3B8', a: '#475569' }
    : { f: '#F1F5F9', o: '#94A3B8', t: '#475569', a: '#94A3B8' };
  return d
    ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE', a: '#3B82F6' }
    : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF', a: '#3B82F6' };
}

function ptrCellFill(s: NodeStatus) {
  const d = theme.value === 'dark';
  if (isPointerActive(s) || isDisconnecting(s)) return d ? 'rgba(139,92,246,0.3)' : 'rgba(139,92,246,0.12)';
  return d ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.035)';
}

/** prev 弧线的样式：跟随节点状态变色、加重 */
function arcAttrs(s: NodeStatus) {
  if (isDisconnecting(s))
    return { color: '#EF4444', width: 3.2, marker: 'url(#arr-red)', glow: true, dash: '6 4', opacity: 1 };
  if (isPointerActive(s))
    return { color: '#A78BFA', width: 3.4, marker: 'url(#arr-purple)', glow: true, dash: '6 4', opacity: 1 };
  if (isInserting(s))
    return { color: '#34D399', width: 2.8, marker: 'url(#arr-green)', glow: false, dash: '5 4', opacity: 1 };
  if (isDeleting(s))
    return { color: '#F87171', width: 2.8, marker: 'url(#arr-red)', glow: false, dash: '5 4', opacity: 1 };
  if (s === 'active')
    return { color: '#FBBF24', width: 2.6, marker: 'url(#arr-prev)', glow: false, dash: '5 4', opacity: 0.9 };
  return { color: '#94A3B8', width: 2, marker: 'url(#arr-prev)', glow: false, dash: '5 4', opacity: 0.65 };
}

/** prev 弧线路径：目标是游离节点时，从右侧指入它的右边缘（next 侧） */
function prevCurveD(node: { x: number; y: number; prevId: string | null }): string {
  const tgt = node.prevId ? nodeById.value[node.prevId] : null;
  if (!tgt) return '';
  const sx = node.x;
  const sy = node.y + NODE_H / 2 + 4;
  if (!tgt.onMainChain) {
    // 目标还是游离节点：沿链下方绕行，最后从右侧抬升进入"右边缘(next 侧)"
    const ex = tgt.x + nodeW.value;
    const ey = tgt.y + NODE_H / 2;
    const bottom = Math.max(node.y, tgt.y) + NODE_H + 42;
    return `M ${sx} ${sy} C ${sx} ${bottom}, ${ex + 56} ${bottom}, ${ex} ${ey}`;
  }
  const ex = tgt.x + nodeW.value;
  const ey = tgt.y + NODE_H / 2 + 4;
  return `M ${sx} ${sy} C ${sx - GAP / 2} ${node.y + NODE_H + 18}, ${tgt.x + nodeW.value / 2} ${node.y + NODE_H + 18}, ${ex} ${ey}`;
}

/** 前驱 next 指针 → 游离新节点：从左侧指入它的左边缘（prev 侧） */
function previewArrowD(node: { x: number; y: number; prevId: string | null }): string {
  const prev = node.prevId ? nodeById.value[node.prevId] : null;
  if (!prev || !prev.onMainChain) return '';
  const sx = prev.x + nodeW.value - 16;
  const sy = prev.y + NODE_H / 2;
  // 终点 = 游离节点左边缘中心
  const ex = node.x;
  const ey = node.y + NODE_H / 2;
  return `M ${sx} ${sy} C ${sx} ${sy - 40}, ${ex - 36} ${ey}, ${ex} ${ey}`;
}

/** prev 弧线样式：目标为游离新节点时统一点亮为绿色（表示"指向新节点"） */
function prevArcStyle(node: { status: NodeStatus; prevId: string | null }) {
  const tgt = node.prevId ? nodeById.value[node.prevId] : null;
  if (tgt && !tgt.onMainChain) {
    return { color: '#34D399', width: 2.6, marker: 'url(#arr-green)', glow: false, dash: '6 4', opacity: 0.95 };
  }
  return arcAttrs(node.status);
}

function lineAttrs(fromStatus: NodeStatus) {
  if (isDisconnecting(fromStatus))
    return { color: '#EF4444', width: 3.5, marker: 'url(#arr-red)', dash: true, glow: true, breaking: true };
  if (isPointerActive(fromStatus))
    return { color: '#A78BFA', width: 3.5, marker: 'url(#arr-purple)', dash: true, glow: true, breaking: false };
  if (isInserting(fromStatus))
    return { color: '#34D399', width: 3, marker: 'url(#arr-green)', dash: false, glow: false, breaking: false };
  if (isDeleting(fromStatus))
    return { color: '#F87171', width: 3, marker: 'url(#arr-red)', dash: false, glow: false, breaking: false };
  return { color: '#60A5FA', width: 2.2, marker: 'url(#arr-blue)', dash: false, glow: false, breaking: false };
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
        <!-- 插入点小箭头 -->
        <marker id="arr-green-sm" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="#34D399" />
        </marker>
        <marker id="arr-red" markerWidth="12" markerHeight="9" refX="11" refY="4.5" orient="auto">
          <path d="M0,0 L12,4.5 L0,9 Z" fill="#F87171" />
        </marker>
        <!-- prev 箭头用的小标记（灰色虚线） -->
        <marker id="arr-prev" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="#94A3B8" />
        </marker>
        <!-- 循环回箭头 -->
        <marker id="arr-cycle" markerWidth="12" markerHeight="9" refX="11" refY="4.5" orient="auto">
          <path d="M0,0 L12,4.5 L0,9 Z" fill="#F59E0B" />
        </marker>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <!-- head 指针 -->
      <template v-if="headTip && mainChainOnly.length > 0">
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

      <!-- 循环链表：尾部 → head 的弧形箭头（在节点下方） -->
      <template v-if="cycleArrow">
        <path
          :d="`
            M ${cycleArrow.last.x + nodeW} ${cycleArrow.last.y + NODE_H}
            C ${cycleArrow.last.x + nodeW} ${cycleArrow.last.y + NODE_H + 50},
              ${cycleArrow.head.x + nodeW / 2} ${cycleArrow.head.y + NODE_H + 50},
              ${cycleArrow.head.x + nodeW / 2} ${cycleArrow.head.y + NODE_H + 4}
          `"
          stroke="#F59E0B" stroke-width="2.2" fill="none"
          marker-end="url(#arr-cycle)"
          stroke-dasharray="8 4"
          class="transition-all duration-300"
        />
        <text :x="(cycleArrow.last.x + nodeW + cycleArrow.head.x + nodeW) / 2"
              :y="cycleArrow.last.y + NODE_H + 42" text-anchor="middle"
              fill="#F59E0B" font-size="10" font-weight="700">
          循环
        </text>
      </template>

      <!-- 空状态 -->
      <template v-if="mainChainOnly.length === 0">
        <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle"
              :class="theme === 'dark' ? 'fill-slate-500' : 'fill-slate-400'" font-size="14">
          空链表 · 点击左侧预设场景开始
        </text>
      </template>

      <!-- ====== next 连接线（只画主链节点，游离节点不画） ====== -->
      <g v-for="node in mainChainOnly" :key="'l-' + node.id">
        <template v-if="node.nextId && getNode(node.nextId)">
          <line
            :x1="node.x + nodeW"
            :y1="node.y + NODE_H / 2"
            :x2="getNode(node.nextId)!.x - 4"
            :y2="getNode(node.nextId)!.y + NODE_H / 2"
            :stroke="lineAttrs(node.status).color"
            :stroke-width="lineAttrs(node.status).width"
            :marker-end="lineAttrs(node.status).marker"
            :filter="lineAttrs(node.status).glow ? 'url(#glow)' : undefined"
            class="transition-all duration-300"
          >
            <animate v-if="lineAttrs(node.status).dash && !lineAttrs(node.status).breaking"
                     attributeName="stroke-dasharray" values="12 6;0 0" dur="0.5s"
                     repeatCount="indefinite" />
            <animate v-if="lineAttrs(node.status).breaking"
                     attributeName="opacity" values="1;0.3;1" dur="0.4s"
                     repeatCount="indefinite" />
          </line>
        </template>
        <template v-else-if="!isCircular">
          <!-- 非循环尾部 → NULL -->
          <line
            :x1="node.x + nodeW"
            :y1="node.y + NODE_H / 2"
            :x2="node.x + nodeW + 30"
            :y2="node.y + NODE_H / 2"
            :stroke="isDisconnecting(node.status) ? '#EF4444' : (theme === 'dark' ? '#475569' : '#94A3B8')"
            stroke-width="2" stroke-dasharray="4 3" />
          <text :x="node.x + nodeW + 34" :y="node.y + NODE_H / 2 + 4"
                :fill="theme === 'dark' ? '#64748B' : '#94A3B8'"
                font-size="10" font-family="JetBrains Mono, monospace" font-weight="700">
            NULL
          </text>
        </template>
      </g>

      <!-- ====== prev 连接线（双向链表：虚线向左，跟随节点状态变色） ====== -->
      <g v-if="isDouble">
        <g v-for="node in mainChainOnly" :key="'p-' + node.id">
          <template v-if="node.prevId && node.prevId !== node.id && getNode(node.prevId)">
            <path
              :d="prevCurveD(node)"
              :stroke="prevArcStyle(node).color"
              :stroke-width="prevArcStyle(node).width"
              fill="none"
              :marker-end="prevArcStyle(node).marker"
              :stroke-dasharray="prevArcStyle(node).dash"
              :stroke-opacity="prevArcStyle(node).opacity"
              :filter="prevArcStyle(node).glow ? 'url(#glow)' : undefined"
              class="transition-all duration-300"
            >
              <animate v-if="isPointerActive(node.status) || isDisconnecting(node.status)"
                       attributeName="stroke-dashoffset" values="0;-20" dur="0.6s"
                       repeatCount="indefinite" />
            </path>
          </template>
        </g>
      </g>

      <!-- ====== 游离节点的"插入点"指示箭头：从游离方块指向两方块之间的空隙 ====== -->
      <g v-for="node in renderNodes" :key="'stray-arrow-' + node.id">
        <template v-if="!node.onMainChain && isInserting(node.status)">
          <!-- 前驱的 next 箭头指向游离新节点 -->
          <path
            v-if="node.prevId"
            :d="previewArrowD(node)"
            stroke="#34D399" stroke-width="1.8" fill="none" stroke-dasharray="5 4"
            marker-end="url(#arr-green-sm)" opacity="0.9"
          />
        </template>
      </g>

      <!-- ====== 节点 ====== -->
      <g v-for="node in renderNodes" :key="node.id"
         :filter="isPointerActive(node.status) || isDisconnecting(node.status) ? 'url(#glow)' : undefined"
      >
        <g :transform="`translate(${node.x}, ${node.y})`"
           class="transition-all duration-300"
        >
          <!-- ===== 双向链表节点：prev | data | next 三格 ===== -->
          <template v-if="isDouble">
            <!-- 外框：两个指针域作底 -->
            <rect x="0" y="0" :width="nodeW" :height="NODE_H" rx="6"
                  :fill="ptrCellFill(node.status)"
                  :stroke="nodeColors(node.status, node.isHead).o"
                  :stroke-width="(isPointerActive(node.status) || isDisconnecting(node.status)) ? 3 : 2"
                  class="transition-all duration-300" />
            <!-- 数据域 -->
            <rect :x="D_PTR_W" y="0" :width="D_DATA_W" :height="NODE_H"
                  :fill="nodeColors(node.status, node.isHead).f"
                  class="transition-all duration-300" />
            <!-- 分隔线 -->
            <line :x1="D_PTR_W" y1="0" :x2="D_PTR_W" :y2="NODE_H"
                  :stroke="nodeColors(node.status, node.isHead).o" stroke-width="1" stroke-opacity="0.6" />
            <line :x1="D_PTR_W + D_DATA_W" y1="0" :x2="D_PTR_W + D_DATA_W" :y2="NODE_H"
                  :stroke="nodeColors(node.status, node.isHead).o" stroke-width="1" stroke-opacity="0.6" />
            <!-- 数据 -->
            <text :x="D_PTR_W + D_DATA_W / 2" :y="NODE_H / 2 + 5" text-anchor="middle"
                  :fill="nodeColors(node.status, node.isHead).t"
                  font-size="14" font-weight="700" font-family="JetBrains Mono, monospace"
                  class="transition-all duration-300 select-none">
              {{ node.value }}
            </text>
            <!-- prev 指针域：← -->
            <g :transform="`translate(3, ${NODE_H / 2})`">
              <line x1="16" y1="0" x2="5" y2="0"
                    :stroke="nodeColors(node.status, node.isHead).a" stroke-width="2" />
              <polygon points="5,-4 -1,0 5,4" :fill="nodeColors(node.status, node.isHead).a" />
            </g>
            <!-- next 指针域：→ -->
            <g :transform="`translate(${nodeW - D_PTR_W + 3}, ${NODE_H / 2})`">
              <line x1="0" y1="0" x2="11" y2="0"
                    :stroke="nodeColors(node.status, node.isHead).a" stroke-width="2" />
              <polygon points="11,-4 17,0 11,4" :fill="nodeColors(node.status, node.isHead).a" />
              <!-- next 为空：× -->
              <template v-if="!node.nextId">
                <line x1="11" y1="-5" x2="19" y2="3"
                      :stroke="nodeColors(node.status, node.isHead).a" stroke-width="1.5" />
                <line x1="11" y1="3" x2="19" y2="-5"
                      :stroke="nodeColors(node.status, node.isHead).a" stroke-width="1.5" />
              </template>
            </g>
          </template>

          <!-- ===== 单向链表节点：data | next 两格 ===== -->
          <template v-else>
            <!-- 值域 -->
            <rect x="0" y="0" :width="DATA_W" :height="NODE_H" rx="6"
                  :fill="nodeColors(node.status, node.isHead).f"
                  :stroke="nodeColors(node.status, node.isHead).o"
                  :stroke-width="(isPointerActive(node.status) || isDisconnecting(node.status)) ? 3 : 2"
                  class="transition-all duration-300" />
            <!-- 分隔线 -->
            <line :x1="DATA_W" y1="0" :x2="DATA_W" :y2="NODE_H"
                  :stroke="nodeColors(node.status, node.isHead).o" stroke-width="1" stroke-opacity="0.6" />
            <!-- 指针域 -->
            <rect :x="DATA_W" y="0" :width="PTR_W" :height="NODE_H" rx="0"
                  :fill="ptrCellFill(node.status)"
                  :stroke="nodeColors(node.status, node.isHead).o"
                  :stroke-width="(isPointerActive(node.status) || isDisconnecting(node.status)) ? 3 : 2" />

            <!-- 值文字 -->
            <text :x="DATA_W / 2" :y="NODE_H / 2 + 5" text-anchor="middle"
                  :fill="nodeColors(node.status, node.isHead).t"
                  font-size="14" font-weight="700" font-family="JetBrains Mono, monospace"
                  class="transition-all duration-300 select-none">
              {{ node.value }}
            </text>

            <!-- 指针域内的箭头图案 → -->
            <g :transform="`translate(${DATA_W + 2}, ${NODE_H / 2})`">
              <line x1="0" y1="0" x2="14" y2="0"
                    :stroke="nodeColors(node.status, node.isHead).a" stroke-width="2" />
              <polygon points="14,-4 20,0 14,4"
                       :fill="nodeColors(node.status, node.isHead).a" />
              <!-- 尾部 null 叉号 -->
              <template v-if="!node.nextId">
                <line x1="14" y1="-5" x2="22" y2="3"
                      :stroke="nodeColors(node.status, node.isHead).a" stroke-width="1.5" />
                <line x1="14" y1="3" x2="22" y2="-5"
                      :stroke="nodeColors(node.status, node.isHead).a" stroke-width="1.5" />
              </template>
            </g>
          </template>

          <!-- pointer 光晕 -->
          <circle v-if="isPointerActive(node.status)"
                  :cx="nodeW / 2" :cy="NODE_H / 2" r="32" fill="none"
                  stroke="#A78BFA" stroke-width="2" opacity="0.5">
            <animate attributeName="r" from="22" to="36" dur="0.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.6" to="0" dur="0.8s" repeatCount="indefinite" />
          </circle>

          <!-- disconnecting 断开光波 -->
          <circle v-if="isDisconnecting(node.status)"
                  :cx="nodeW / 2" :cy="NODE_H / 2" r="32" fill="none"
                  stroke="#EF4444" stroke-width="2" opacity="0.5">
            <animate attributeName="r" from="22" to="38" dur="0.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.8" to="0" dur="0.4s" repeatCount="indefinite" />
          </circle>

          <!-- 游离节点标记 -->
          <text v-if="!node.onMainChain"
                :x="nodeW / 2" :y="-5" text-anchor="middle"
                fill="#64748B" font-size="9" font-weight="600">
            游离
          </text>
        </g>
      </g>
    </svg>
  </div>
</template>
