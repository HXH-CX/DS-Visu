/**
 * useLinkedList.ts — 单链表数据结构（带头结点）
 *
 * 核心思想：
 *   - 所有操作返回 Step[]，由 useAnimation 逐个播放
 *   - 每个 Step 改变 nodes Record 中的某些节点（状态/指针）
 *   - ⚠️ nodes 用 Record<string, ListNode> 而不是 Map，
 *      因为 Vue 3 reactive() 会深度代理普通对象的属性变化，
 *      但不会深度代理 Map 内的值对象
 */
import { reactive, ref } from 'vue';
import type { LinkedListState, ListNode, Step } from '@/types';

let idCounter = 0;
function genId(prefix = 'n') {
  idCounter++;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

function createNode(value: number | string, nxtId: string | null = null, hasHead = false): ListNode {
  return {
    id: hasHead ? genId('head') : genId(),
    value,
    nextId: nxtId,
    status: 'normal',
  };
}

export function useLinkedList() {
  const state = reactive<LinkedListState>({
    nodes: {},   // Record<string, ListNode> — Vue 深度响应式 ✅
    headId: null,
    firstDataId: null,
    hasHeadNode: true,
    length: 0,
  });

  const currentCode = ref<'init' | 'insert' | 'remove' | 'find'>('init');
  const currentNote = ref<string>('');

  // 辅助：遍历所有节点
  function forEachNode(fn: (node: ListNode) => void) {
    for (const id in state.nodes) {
      fn(state.nodes[id]);
    }
  }

  // 清除所有状态高亮
  function resetStatuses() {
    forEachNode((n) => (n.status = 'normal'));
  }

  // 清空 nodes（reactive 对象不能直接整体赋值，需逐个 delete）
  function clearNodes() {
    for (const id in state.nodes) {
      delete state.nodes[id];
    }
  }

  // 初始化（带头结点）
  function init(): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'init';

    steps.push({
      codeLine: 1,
      note: '开始创建单链表（带头结点）',
      action: () => {
        clearNodes();
        state.headId = null;
        state.firstDataId = null;
        state.length = 0;
        currentNote.value = '准备分配头结点...';
      },
    });

    steps.push({
      codeLine: 2,
      note: '分配头结点内存',
      action: () => {
        const head = createNode('head', null, true);
        state.nodes[head.id] = head;
        state.headId = head.id;
        currentNote.value = `L = malloc → 头结点 id=${head.id.slice(-5)}`;
      },
    });

    steps.push({
      codeLine: 3,
      note: '检查内存是否分配成功',
      action: () => {
        currentNote.value = state.headId ? '✅ 分配成功' : '❌ 分配失败';
      },
    });

    steps.push({
      codeLine: 4,
      note: '头结点 next 置为 NULL',
      action: () => {
        if (state.headId) {
          state.nodes[state.headId].nextId = null;
        }
        currentNote.value = 'L->next = NULL  空链表';
      },
    });

    steps.push({
      codeLine: 5,
      note: '初始化完成',
      action: () => {
        currentNote.value = '✅ 空链表初始化完成';
      },
    });

    return steps;
  }

  // 插入（1-based index, 0 = 头插即插到第一个数据节点之前）
  // 带头结点版本：index 0 插到 head 之后；index = length 是尾插
  function insert(index: number, value: number | string): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'insert';

    // 确保有头结点
    if (state.headId === null) {
      const head = createNode('head', null, true);
      state.nodes[head.id] = head;
      state.headId = head.id;
      state.hasHeadNode = true;
    }

    // 找到前驱节点（p）
    const pId = findPredecessor(index);
    const p = pId !== null ? state.nodes[pId] : null;

    steps.push({
      codeLine: 2,
      note: `从头结点开始，找第 ${index + 1} 个位置的前驱`,
      action: () => {
        resetStatuses();
        if (p) p.status = 'pointer';
        currentNote.value = `p 从头结点出发，目标位置 i=${index + 1}`;
      },
    });

    // 逐步走过去（动画）
    let walkId = state.headId!;
    for (let stepIdx = 0; stepIdx < index; stepIdx++) {
      const cur = state.nodes[walkId];
      if (!cur || cur.nextId === null) break;
      steps.push({
        codeLine: 4,
        note: `p 向后移动一步`,
        action: () => {
          resetStatuses();
          cur.status = 'pointer';
          if (cur.nextId && state.nodes[cur.nextId]) {
            state.nodes[cur.nextId].status = 'pointer';
          }
          currentNote.value = `p = p->next  (经过 ${cur.value})`;
        },
      });
      if (cur.nextId) walkId = cur.nextId;
    }

    steps.push({
      codeLine: 6,
      note: `找到前驱 p，检查位置合法`,
      action: () => {
        if (p) {
          resetStatuses();
          p.status = 'pointer';
          currentNote.value = `✅ p 已定位，位置合法`;
        } else {
          currentNote.value = `❌ 位置越界`;
        }
      },
    });

    // 创建新节点 s
    steps.push({
      codeLine: 7,
      note: '创建新节点',
      action: () => {
        resetStatuses();
        currentNote.value = `malloc → 创建新节点 s`;
      },
    });

    const s = createNode(value, null);
    const sId = s.id;

    steps.push({
      codeLine: 8,
      note: `新节点 data = ${value}`,
      action: () => {
        state.nodes[sId] = s;           // ← 新格子出现！
        state.nodes[sId].status = 'inserting';  // ← 绿色高亮！
        currentNote.value = `s->data = ${value}`;
      },
    });

    // s->next = p->next
    steps.push({
      codeLine: 9,
      note: 's 指向 p 的后继',
      action: () => {
        if (p) {
          state.nodes[sId].nextId = p.nextId;  // ← 箭头先指向原后继！
        }
        currentNote.value = `s->next = p->next  (保持后半段不断裂)`;
      },
    });

    // p->next = s
    steps.push({
      codeLine: 10,
      note: 'p 指向新节点 s',
      action: () => {
        if (p) {
          p.nextId = sId;                  // ← p 的箭头改指向 s！
        }
        resetStatuses();
        state.nodes[sId].status = 'active';
        state.length++;
        // 更新 firstDataId
        if (p && p.id === state.headId) {
          state.firstDataId = sId;
        }
        currentNote.value = `p->next = s  ✅ 插入完成`;
      },
    });

    return steps;
  }

  // 删除（1-based index）
  function remove(index: number): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'remove';

    // 找到前驱 p
    const pId = findPredecessor(index);
    const p = pId !== null ? state.nodes[pId] : null;
    const qId = p?.nextId ?? null;
    const q = qId !== null ? state.nodes[qId] : null;

    steps.push({
      codeLine: 2,
      note: `从头结点开始找第 ${index + 1} 个位置的前驱`,
      action: () => {
        resetStatuses();
        if (p) p.status = 'pointer';
        currentNote.value = `p 从头结点出发`;
      },
    });

    // 逐步走
    let walkId = state.headId!;
    for (let stepIdx = 0; stepIdx < index; stepIdx++) {
      const cur = state.nodes[walkId];
      if (!cur || cur.nextId === null) break;
      steps.push({
        codeLine: 4,
        note: `p 向后移动一步`,
        action: () => {
          resetStatuses();
          cur.status = 'pointer';
          currentNote.value = `p = p->next`;
        },
      });
      if (cur.nextId) walkId = cur.nextId;
    }

    steps.push({
      codeLine: 6,
      note: '找到 q = p->next（待删节点）',
      action: () => {
        resetStatuses();
        if (p) p.status = 'pointer';
        if (q) q.status = 'deleting';       // ← 红色标记待删除！
        currentNote.value = `q = p->next  (值: ${q?.value})`;
      },
    });

    // p->next = q->next
    steps.push({
      codeLine: 8,
      note: '绕过 q：p 指向 q 的后继',
      action: () => {
        if (p && q) {
          p.nextId = q.nextId;               // ← p 的箭头绕过 q！
        }
        currentNote.value = `p->next = q->next  绕过 ${q?.value}`;
      },
    });

    // free(q) — 从 Record 中移除
    steps.push({
      codeLine: 10,
      note: '释放 q 的内存',
      action: () => {
        if (qId) {
          delete state.nodes[qId];           // ← 节点消失！
          state.length--;
          // 更新 firstDataId
          if (state.headId) {
            state.firstDataId = state.nodes[state.headId]?.nextId ?? null;
          }
        }
        resetStatuses();
        currentNote.value = `free(q)  ✅ 删除完成`;
      },
    });

    return steps;
  }

  // 查找
  function find(value: number | string): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'find';

    let pId: string | null = state.headId;
    let found = false;

    steps.push({
      codeLine: 1,
      note: `开始查找值为 ${value} 的节点`,
      action: () => {
        resetStatuses();
        currentNote.value = `LocateElem(L, ${value})`;
      },
    });

    // 跳过头结点
    if (pId) pId = state.nodes[pId]?.nextId ?? null;

    while (pId) {
      const cur = state.nodes[pId];
      const matches = cur.value == value; // eslint-disable-line eqeqeq

      steps.push({
        codeLine: matches ? 3 : 4,
        note: `比较 p->data == ${value} ?  当前值: ${cur.value}`,
        action: () => {
          resetStatuses();
          cur.status = matches ? 'active' : 'pointer';
          currentNote.value = matches
            ? `✅ 命中！p 指向值为 ${cur.value} 的节点`
            : `data: ${cur.value} ≠ ${value}, p = p->next`;
        },
      });

      if (matches) {
        found = true;
        break;
      }
      pId = cur.nextId;
    }

    if (!found) {
      steps.push({
        codeLine: 6,
        note: '遍历结束，未找到',
        action: () => {
          resetStatuses();
          currentNote.value = `❌ 未找到值为 ${value} 的节点，返回 NULL`;
        },
      });
    }

    return steps;
  }

  // 随机/手动快速建表（无动画）
  function quickBuild(values: (number | string)[], hasHead = true): Step[] {
    clearNodes();
    state.headId = null;
    state.firstDataId = null;
    state.length = 0;
    state.hasHeadNode = hasHead;

    let prevId: string | null = null;

    if (hasHead) {
      const head: ListNode = {
        id: genId('head'),
        value: 'head',
        nextId: null,
        status: 'normal',
      };
      state.nodes[head.id] = head;
      state.headId = head.id;
      prevId = head.id;
    }

    for (const v of values) {
      const node: ListNode = {
        id: genId(),
        value: v,
        nextId: null,
        status: 'normal',
      };
      state.nodes[node.id] = node;
      if (prevId !== null && state.nodes[prevId]) {
        state.nodes[prevId].nextId = node.id;
      }
      if (state.firstDataId === null && (hasHead ? prevId === state.headId : prevId === null)) {
        state.firstDataId = node.id;
      }
      prevId = node.id;
      state.length++;
    }

    currentCode.value = 'init';
    currentNote.value = `已创建 ${state.length} 个数据节点${hasHead ? '（带头结点）' : ''}`;
    return [];
  }

  function clear(): Step[] {
    clearNodes();
    state.headId = null;
    state.firstDataId = null;
    state.length = 0;
    currentNote.value = '链表已清空';
    return [];
  }

  // ========== 辅助 ==========

  /**
   * 找到"在第 index 个位置插入/删除"时的前驱节点。
   * index=0 → 前驱是头结点（或第一个节点，如果不带头）
   */
  function findPredecessor(index: number): string | null {
    if (!state.hasHeadNode && state.headId === null) {
      return null;
    }
    if (state.hasHeadNode) {
      let cur = state.headId;
      for (let i = 0; i < index && cur; i++) {
        cur = state.nodes[cur]?.nextId ?? null;
      }
      return cur;
    }
    return null;
  }

  return {
    state,
    currentCode,
    currentNote,
    init,
    insert,
    remove,
    find,
    quickBuild,
    clear,
  };
}
