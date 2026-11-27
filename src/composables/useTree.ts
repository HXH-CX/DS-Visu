/**
 * useTree.ts — 普通二叉树（链式存储）四种遍历
 *
 * 每个遍历函数返回 Step[]，由 useAnimation 逐步播放：
 *   - 访问结点：status 先变 visiting，访问完成后变 visited 并写入 visitOrder
 *   - 层次遍历：入队结点变 queued，出队后变 visiting → visited
 */
import { reactive, ref } from 'vue';
import type { TreeState, TreeNode, Step, TreeTraversal, TreeOpType } from '@/types';
import { TREE_PRESETS } from '@/data/code-snippets-tree';

let nodeSeq = 0;
function nextNodeId() {
  nodeSeq++;
  return `tn-${Date.now()}-${nodeSeq}`;
}

export function useTree() {
  const state = reactive<TreeState>({
    rootId: null,
    nodes: {},
    visitOrder: [],
  });

  const currentCode = ref<TreeOpType>('init');
  const currentNote = ref<string>('');

  // ========== 基础 ==========
  function clearNodes() {
    for (const id in state.nodes) delete state.nodes[id];
    state.rootId = null;
    state.visitOrder = [];
  }

  function resetStatuses() {
    for (const id in state.nodes) state.nodes[id].status = 'normal';
  }

  /** 按完全二叉树的层序数组建树（null 表示空位） */
  function buildFromLevelOrder(values: (number | string | null)[]) {
    clearNodes();
    const ids: (string | null)[] = values.map((v) => (v === null ? null : nextNodeId()));
    for (let i = 0; i < values.length; i++) {
      const v = values[i];
      const id = ids[i];
      if (v === null || !id) continue;
      const leftIdx = 2 * i + 1;
      const rightIdx = 2 * i + 2;
      const node: TreeNode = {
        id,
        value: v,
        leftId: leftIdx < values.length ? ids[leftIdx] : null,
        rightId: rightIdx < values.length ? ids[rightIdx] : null,
        status: 'normal',
      };
      state.nodes[id] = node;
    }
    state.rootId = ids[0] ?? null;
    currentCode.value = 'init';
    currentNote.value = '';
  }

  /** 无动画建树 */
  function quickBuild(values: (number | string | null)[]) {
    buildFromLevelOrder(values);
    currentNote.value = `已生成二叉树，共 ${Object.keys(state.nodes).length} 个结点`;
  }

  /** 随机生成：根与两个子结点固定，末层结点随机保留 */
  function randomTree() {
    const rnd = () => Math.floor(Math.random() * 90) + 10;
    const values: (number | null)[] = [rnd(), rnd(), rnd()];
    for (let i = 3; i < 7; i++) values.push(Math.random() < 0.7 ? rnd() : null);
    buildFromLevelOrder(values);
    currentNote.value = '已随机生成一棵二叉树';
  }

  function clear() {
    clearNodes();
    currentCode.value = 'init';
    currentNote.value = '';
  }

  // ========== 遍历辅助 ==========
  /** 收集遍历顺序（只读，用于预先展开 Step） */
  function collect(order: 'pre' | 'in' | 'post', id: string | null, out: string[]) {
    if (!id || !state.nodes[id]) return;
    const n = state.nodes[id];
    if (order === 'pre') out.push(id);
    collect(order, n.leftId, out);
    if (order === 'in') out.push(id);
    collect(order, n.rightId, out);
    if (order === 'post') out.push(id);
  }

  /** 开始时清空访问记录 / 重置结点颜色 */
  function pushStart(steps: Step[], note: string) {
    steps.push({
      codeLine: 1,
      note,
      action: () => {
        resetStatuses();
        state.visitOrder = [];
        currentNote.value = note;
      },
    });
  }

  /** 访问一个结点：visiting → 写入序列 → visited */
  function pushVisit(
    steps: Step[],
    id: string,
    codeLine: number,
    ordinal: number
  ) {
    const value = state.nodes[id].value;
    steps.push({
      codeLine,
      note: `访问结点 ${value}（第 ${ordinal} 个），加入遍历序列`,
      action: () => {
        const n = state.nodes[id];
        if (!n) return;
        n.status = 'visiting';
        state.visitOrder.push(n.value);
        currentNote.value = `访问结点 ${n.value}（第 ${ordinal} 个），加入遍历序列`;
      },
    });
    steps.push({
      codeLine,
      note: `结点 ${value} 访问完成`,
      action: () => {
        const n = state.nodes[id];
        if (n) n.status = 'visited';
        currentNote.value = `结点 ${value} 访问完成，继续按遍历规则递归`;
      },
    });
  }

  function pushFinish(steps: Step[], codeLine: number) {
    steps.push({
      codeLine,
      note: '遍历结束',
      action: () => {
        currentNote.value = `遍历完成，结果：${state.visitOrder.join(' → ')}`;
      },
    });
  }

  function pushEmpty(steps: Step[], note: string) {
    steps.push({
      codeLine: 2,
      note,
      action: () => {
        resetStatuses();
        state.visitOrder = [];
        currentNote.value = note;
      },
    });
  }

  // ========== 前序遍历 ==========
  function preorder(): Step[] {
    currentCode.value = 'preorder';
    const steps: Step[] = [];
    const order: string[] = [];
    collect('pre', state.rootId, order);
    if (order.length === 0) {
      pushEmpty(steps, '空树，直接返回');
      return steps;
    }
    pushStart(steps, '前序遍历：根 → 左 → 右');
    order.forEach((id, i) => pushVisit(steps, id, 3, i + 1));
    pushFinish(steps, 6);
    return steps;
  }

  // ========== 中序遍历 ==========
  function inorder(): Step[] {
    currentCode.value = 'inorder';
    const steps: Step[] = [];
    const order: string[] = [];
    collect('in', state.rootId, order);
    if (order.length === 0) {
      pushEmpty(steps, '空树，直接返回');
      return steps;
    }
    pushStart(steps, '中序遍历：左 → 根 → 右');
    order.forEach((id, i) => pushVisit(steps, id, 4, i + 1));
    pushFinish(steps, 6);
    return steps;
  }

  // ========== 后序遍历 ==========
  function postorder(): Step[] {
    currentCode.value = 'postorder';
    const steps: Step[] = [];
    const order: string[] = [];
    collect('post', state.rootId, order);
    if (order.length === 0) {
      pushEmpty(steps, '空树，直接返回');
      return steps;
    }
    pushStart(steps, '后序遍历：左 → 右 → 根');
    order.forEach((id, i) => pushVisit(steps, id, 5, i + 1));
    pushFinish(steps, 6);
    return steps;
  }

  // ========== 层次遍历 ==========
  function levelorder(): Step[] {
    currentCode.value = 'levelorder';
    const steps: Step[] = [];
    const root = state.rootId;

    if (!root || !state.nodes[root]) {
      pushEmpty(steps, '空树，直接返回');
      return steps;
    }

    steps.push({
      codeLine: 2,
      note: '初始化辅助队列',
      action: () => {
        resetStatuses();
        state.visitOrder = [];
        currentNote.value = '初始化辅助队列 Q';
      },
    });

    // 根结点入队
    const rootValue = state.nodes[root].value;
    steps.push({
      codeLine: 3,
      note: `根结点 ${rootValue} 入队`,
      action: () => {
        const n = state.nodes[root];
        if (n) n.status = 'queued';
        currentNote.value = `根结点 ${rootValue} 入队`;
      },
    });

    // 用真实队列顺序预生成每一步
    const queue: string[] = [root];
    let ordinal = 0;
    while (queue.length > 0) {
      const curId = queue.shift()!;
      const cur = state.nodes[curId];
      if (!cur) continue;
      const value = cur.value;

      steps.push({
        codeLine: 5,
        note: `结点 ${value} 出队`,
        action: () => {
          const n = state.nodes[curId];
          if (n) n.status = 'visiting';
          currentNote.value = `结点 ${value} 出队`;
        },
      });

      ordinal++;
      const seqNo = ordinal;
      steps.push({
        codeLine: 6,
        note: `访问结点 ${value}（第 ${seqNo} 个），加入遍历序列`,
        action: () => {
          const n = state.nodes[curId];
          if (!n) return;
          n.status = 'visited';
          state.visitOrder.push(n.value);
          currentNote.value = `访问结点 ${value}（第 ${seqNo} 个），加入遍历序列`;
        },
      });

      if (cur.leftId && state.nodes[cur.leftId]) {
        const lid = cur.leftId;
        const lv = state.nodes[lid].value;
        queue.push(lid);
        steps.push({
          codeLine: 7,
          note: `左孩子 ${lv} 入队`,
          action: () => {
            const n = state.nodes[lid];
            if (n) n.status = 'queued';
            currentNote.value = `左孩子 ${lv} 入队`;
          },
        });
      }

      if (cur.rightId && state.nodes[cur.rightId]) {
        const rid = cur.rightId;
        const rv = state.nodes[rid].value;
        queue.push(rid);
        steps.push({
          codeLine: 8,
          note: `右孩子 ${rv} 入队`,
          action: () => {
            const n = state.nodes[rid];
            if (n) n.status = 'queued';
            currentNote.value = `右孩子 ${rv} 入队`;
          },
        });
      }
    }

    steps.push({
      codeLine: 10,
      note: '队列为空，遍历结束',
      action: () => {
        currentNote.value = `遍历完成，结果：${state.visitOrder.join(' → ')}`;
      },
    });

    return steps;
  }

  /** 按遍历类型分发 */
  function traverse(type: TreeTraversal): Step[] {
    switch (type) {
      case 'preorder':
        return preorder();
      case 'inorder':
        return inorder();
      case 'postorder':
        return postorder();
      default:
        return levelorder();
    }
  }

  /** 常用预设建树 */
  function buildPreset(presetId: string) {
    const preset = TREE_PRESETS.find((p) => p.id === presetId) ?? TREE_PRESETS[0];
    quickBuild(preset.values);
    currentNote.value = `已加载预设「${preset.name}」`;
  }

  return {
    state,
    currentCode,
    currentNote,
    buildFromLevelOrder,
    quickBuild,
    buildPreset,
    randomTree,
    clear,
    preorder,
    inorder,
    postorder,
    levelorder,
    traverse,
  };
}
