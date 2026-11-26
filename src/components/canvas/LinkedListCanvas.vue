<script setup lang="ts">
/**
 * LinkedListCanvas.vue v5 — 单链表 SVG 画布
 *
 * v5 新特性：
 *   1. 主链 / 游离节点分开渲染
 *      - 主链：从 headId 走 nextId 链
 *      - 游离节点：在 nodes 里但不在主链上（插入动画时新节点先漂在上方）
 *   2. disconnecting 状态：视觉上"正在断开箭头"，渲染成红色闪烁虚线
 *      但链结构（nextId）保持不变
 *   3. 新节点从上方滑入主链：CSS transition 驱动 y 从 -40 → 70
 *
 * 依赖 LinkedListState.nodes 是 Record<string, ListNode>，
 * Vue reactive() 深度代理，nodes[id].status / .nextId 变化自动触发重算。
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
 * 唯一数据源 —— 主链节点 + 游离节点，都带坐标。
 *
 * 主链：从 headId 走 nextId 链，正常水平排列 (y=70)
 * 游离：不在主链上的节点，渲染在主链上方 (y=10)，表示"还没接入链"
 *
 * 插入动画的关键：
 *   新节点创建时先不在主链上（没有 p.nextId = sId），
 *   所以作为游离节点渲染在上方。最后 p.nextId = sId 之后，
 *   s 进入主链，y 从 10 过渡到 70（CSS transition 驱动），
 *   实现"新节点滑入主链"的效果。
 */
const renderNodes = computed(() => {
  const nodes = props.state.nodes;
  const mainList: Array<{
    id: string; value: number | string; nextId: string | null; status: NodeStatus;
    isHead: boolean; x: number; y: number; onMainChain: boolean;
  }> = [];
  const seen = new Set<string>();
  let idx = 0;

  // 走主链
  let curId = props.state.headId ?? props.state.firstDataId;
  while (curId && !seen.has(curId) && nodes[curId]) {
    seen.add(curId);
    const n = nodes[curId];
    mainList.push({
      id: n.id,
      value: n.value,
      nextId: n.nextId,
      status: n.status,
      isHead: n.id === props.state.headId,
      x: PAD_L + idx * (NODE_W + GAP),
      y: 70,
      onMainChain: true,
    });
    idx++;
    curId = n.nextId;
  }

  // 游离节点：不在主链上的，渲染在"目标位置正上方"
  // 目标位置的计算：
  //   - 如果游离节点的 nextId 指向主链节点 → 放在那个节点的左边正上方
  //     （因为它要插在那个节点之前）
  //   - 如果 nextId 是 null（尾插）→ 放在主链末尾之后
  //   - 如果没有 nextId 信息 → 默认放中间
  const strayList: typeof mainList = [];
  let strayIdx = 0;
  for (const id in nodes) {
    if (!seen.has(id)) {
      const n = nodes[id];
      let targetX: number;

      if (n.nextId && nodes[n.nextId]) {
        // nextId 指向某个主链节点 → 放在那个节点左边正上方
        const nextMainIdx = mainList.findIndex(m => m.id === n.nextId);
        if (nextMainIdx >= 0) {
          targetX = mainList[nextMainIdx].x - NODE_W - GAP;
        } else {
          // nextId 指向的也在游离（罕见）→ 放主链末尾
          targetX = mainList.length > 0
            ? mainList[mainList.length - 1].x + NODE_W + GAP
            : PAD_L;
        }
      } else {
        // 尾插或无 nextId → 放主链末尾之后
        targetX = mainList.length > 0
          ? mainList[mainList.length - 1].x + NODE_W + GAP
          : PAD_L;
      }

      strayList.push({
        id: n.id,
        value: n.value,
        nextId: n.nextId,
        status: n.status,
        isHead: false,
        x: targetX,   // ✅ 根据 nextId 精确定位！
        y: 10,        // 主链上方
        onMainChain: false,
      });
      strayIdx++;
    }
  }

  return [...mainList, ...strayList];
});

// 快速从 renderNodes 里找节点（支持主链 + 游离）
const nodeById = computed(() => {
  const m: Record<string, (typeof renderNodes.value)[number]> = {};
  for (const n of renderNodes.value) m[n.id] = n;
  return m;
});

function getNode(id: string | null | undefined) {
  if (!id) return null;
  return nodeById.value[id] ?? null;
}

const svgWidth = computed(() => {
  const c = renderNodes.value.length;
  if (c === 0) return 520;
  // 主链和游离都算进去
  const mainCount = renderNodes.value.filter(n => n.onMainChain).length;
  return PAD_L + mainCount * NODE_W + (mainCount - 1) * GAP + 140;
});
const svgHeight = 170;

const headTip = computed(() => {
  const first = renderNodes.value.find(n => n.onMainChain);
  if (!first) return null;
  return { x: first.x + NODE_W, y: first.y - 2 };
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

/**
 * 连接线属性 —— 根据"来源节点"的 status
 * 注意：disconnecting 状态的连接线用红色闪烁虚线 + 断开动画
 */
function lineAttrs(fromStatus: NodeStatus) {
  if (isDisconnecting(fromStatus))
    return {
      color: '#EF4444', width: 3.5, marker: 'url(#arr-red)',
      dash: true, glow: true,
      // 表示这条线"正在断开"：闪烁 + 即将消失
      breaking: true,
    };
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
        <marker id="arr-red" markerWidth="12" markerHeight="9" refX="11" refY="4.5" orient="auto">
          <path d="M0,0 L12,4.5 L0,9 Z" fill="#F87171" />
        </marker>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <!-- head 指针 -->
      <template v-if="headTip && renderNodes.filter(n => n.onMainChain).length > 0">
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

      <!-- ====== 连接线（主链节点发出的） ====== -->
      <g v-for="node in renderNodes" :key="'l-' + node.id">
        <template v-if="node.nextId && getNode(node.nextId)">
          <line
            :x1="node.x + NODE_W"
            :y1="node.y + NODE_H / 2"
            :x2="getNode(node.nextId)!.x - 4"
            :y2="getNode(node.nextId)!.y + NODE_H / 2"
            :stroke="lineAttrs(node.status).color"
            :stroke-width="lineAttrs(node.status).width"
            :marker-end="lineAttrs(node.status).marker"
            :filter="lineAttrs(node.status).glow ? 'url(#glow)' : undefined"
            class="transition-all duration-300"
          >
            <!-- pointer/disconnecting 状态：虚线流动动画 -->
            <animate v-if="lineAttrs(node.status).dash"
                     attributeName="stroke-dasharray" values="12 6;0 0" dur="0.5s"
                     repeatCount="indefinite" />
            <!-- disconnecting 额外加闪烁动画 -->
            <animate v-if="lineAttrs(node.status).breaking"
                     attributeName="opacity" values="1;0.3;1" dur="0.4s"
                     repeatCount="indefinite" />
          </line>
        </template>
        <template v-else-if="node.onMainChain">
          <!-- 主链尾部指向 null -->
          <line
            :x1="node.x + NODE_W"
            :y1="node.y + NODE_H / 2"
            :x2="node.x + NODE_W + 40"
            :y2="node.y + NODE_H / 2"
            :stroke="isDisconnecting(node.status) ? '#EF4444' : (isPointerActive(node.status) ? '#A78BFA' : (theme === 'dark' ? '#475569' : '#94A3B8'))"
            stroke-width="2" stroke-dasharray="4 3" />
          <text :x="node.x + NODE_W + 45" :y="node.y + NODE_H / 2 - 6"
                :fill="isDisconnecting(node.status) ? '#EF4444' : (isPointerActive(node.status) ? '#A78BFA' : (theme === 'dark' ? '#64748B' : '#94A3B8'))"
                font-size="11" font-family="JetBrains Mono, monospace" font-weight="700">
            NULL
          </text>
          <g :transform="`translate(${node.x + NODE_W + 45}, ${node.y + NODE_H / 2 + 6})`"
             :stroke="isDisconnecting(node.status) ? '#EF4444' : (isPointerActive(node.status) ? '#A78BFA' : (theme === 'dark' ? '#64748B' : '#94A3B8'))"
             stroke-width="1.5">
            <line x1="0" y1="0" x2="10" y2="10" />
            <line x1="10" y1="0" x2="0" y2="10" />
          </g>
        </template>
      </g>

      <!-- ====== 节点（主链 + 游离） ====== -->
      <g v-for="node in renderNodes" :key="node.id"
         :filter="isPointerActive(node.status) || isDisconnecting(node.status) ? 'url(#glow)' : undefined"
      >
        <g :transform="`translate(${node.x}, ${node.y})`"
           class="transition-all duration-300"
        >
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
          <rect :x="DATA_W" y="0" :width="PTR_W" :height="NODE_H" rx="0 6 6 0"
                :fill="isPointerActive(node.status) || isDisconnecting(node.status)
                  ? (theme === 'dark' ? 'rgba(139,92,246,0.3)' : 'rgba(139,92,246,0.12)')
                  : (theme === 'dark' ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.035)')"
                :stroke="nodeColors(node.status, node.isHead).o"
                :stroke-width="(isPointerActive(node.status) || isDisconnecting(node.status)) ? 3 : 2" />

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

          <!-- disconnecting 断开光波 -->
          <circle v-if="isDisconnecting(node.status)"
                  :cx="NODE_W / 2" :cy="NODE_H / 2" r="32" fill="none"
                  stroke="#EF4444" stroke-width="2" opacity="0.5">
            <animate attributeName="r" from="22" to="38" dur="0.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.8" to="0" dur="0.4s" repeatCount="indefinite" />
          </circle>

          <!-- 游离节点标记：上方加个小标签 -->
          <text v-if="!node.onMainChain"
                :x="NODE_W / 2" :y="-5" text-anchor="middle"
                fill="#64748B" font-size="9" font-weight="600">
            游离
          </text>
        </g>
      </g>
    </svg>
  </div>
</template>
