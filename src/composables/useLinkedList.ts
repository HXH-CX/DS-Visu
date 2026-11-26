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
  //
  // 动画流程（v5 版本 — 更真实）：
  //   1. p 从头出发，一步步走到前驱（紫色 pointer）
  //   2. p 变 disconnecting（红色闪烁）— 视觉上"正在断开箭头"
  //      此时链结构还没变！p.nextId 还是原后继
  //   3. 创建新节点 s — s.nextId = p 的原后继，但 s 还没被任何节点引用
  //      → s 作为"游离节点"渲染在主链上方（y=10），标着"游离"
  //   4. s 确认指向正确（提示）
  //   5. p.nextId = s — s 进入主链！CSS transition 驱动
  //      s 从 y=10 滑到 y=70，所有节点重排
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

    const pId = findPredecessor(index);
    const p = pId !== null ? state.nodes[pId] : null;
    const pOriginalNextId = p?.nextId ?? null;  // 记住 p 的原后继

    // Step 1: p 从头出发
    steps.push({
      codeLine: 2,
      note: `从头结点开始，找第 ${index + 1} 个位置的前驱`,
      action: () => {
        resetStatuses();
        if (p) p.status = 'pointer';
        currentNote.value = `p 从头结点出发，目标位置 i=${index + 1}`;
      },
    });

    // Step 2..N: p 一步步走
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

    // Step N+1: 找到前驱，p 保持 pointer 高亮
    steps.push({
      codeLine: 6,
      note: `找到前驱 p`,
      action: () => {
        if (p) {
          resetStatuses();
          p.status = 'pointer';
          currentNote.value = `✅ p 已定位，准备断开 p->next`;
        }
      },
    });

    // Step N+2: p 变 disconnecting — 视觉上断开箭头（红色闪烁）
    // 注意：链结构没变！p.nextId 还是原后继
    steps.push({
      codeLine: 7,
      note: `断开 p 的指针（视觉上）`,
      action: () => {
        resetStatuses();
        if (p) {
          p.status = 'disconnecting';  // 红色闪烁 + 断开光波
        }
        currentNote.value = `p 正在断开原箭头（视觉上）...`;
      },
    });

    // Step N+3: 分配新节点 s — 先指向 p 的原后继
    // s 还没被 p 引用，所以是游离状态
    const s = createNode(value, pOriginalNextId);
    const sId = s.id;

    steps.push({
      codeLine: 8,
      note: `分配新节点 s，data = ${value}`,
      action: () => {
        resetStatuses();
        if (p) p.status = 'disconnecting';  // 保持 p 为断开状态
        state.nodes[sId] = s;                // s 创建！游离在主链上方
        state.nodes[sId].status = 'inserting';  // 绿色高亮
        currentNote.value = `malloc → s 节点创建（游离在主链上方）`;
      },
    });

    // Step N+4: s->next = p->next — 提示箭头已接好（实际已在 create 时设好）
    steps.push({
      codeLine: 9,
      note: `s 先指向 p 的原后继`,
      action: () => {
        currentNote.value = `s->next = p->next  ✅ s 已指向${pOriginalNextId ? state.nodes[pOriginalNextId]?.value : 'NULL'}`;
      },
    });

    // Step N+5: p->next = s — s 进入主链！
    // CSS transition 驱动 y 从 10 → 70，实现滑入主链效果
    steps.push({
      codeLine: 10,
      note: `p 的箭头接上新节点 s`,
      action: () => {
        if (p) {
          p.nextId = sId;                       // ← s 进入主链！
        }
        resetStatuses();
        state.nodes[sId].status = 'active';
        state.length++;
        if (p && p.id === state.headId) {
          state.firstDataId = sId;
        }
        currentNote.value = `p->next = s  ✅ 插入完成`;
      },
    });

    return steps;
  }

  // 删除（1-based index）
  //
  // 动画流程（v5 版本 — 更真实）：
  //   1. p 从头出发，一步步走到前驱（紫色 pointer）
  //   2. q 找到（红色 deleting）
  //   3. p 变 disconnecting（红色闪烁）— 视觉上"正在断开箭头"
  //   4. p.nextId = q.nextId — p 绕过 q
  //      此时 q 没人引用了，变成游离节点 → 渲染在它原后继的正上方
  //   5. free(q) — q 消失，后面的节点左移填补
  function remove(index: number): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'remove';

    const pId = findPredecessor(index);
    const p = pId !== null ? state.nodes[pId] : null;
    const qId = p?.nextId ?? null;
    const q = qId !== null ? state.nodes[qId] : null;

    // Step 1: p 从头出发
    steps.push({
      codeLine: 2,
      note: `从头结点开始找第 ${index + 1} 个位置的前驱`,
      action: () => {
        resetStatuses();
        if (p) p.status = 'pointer';
        currentNote.value = `p 从头结点出发`;
      },
    });

    // Step 2..N: p 一步步走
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

    // Step N+1: 找到 q = p->next（待删节点）
    steps.push({
      codeLine: 6,
      note: '找到 q = p->next（待删节点）',
      action: () => {
        resetStatuses();
        if (p) p.status = 'pointer';
        if (q) q.status = 'deleting';  // 红色高亮待删除
        currentNote.value = `q = p->next  (值: ${q?.value})`;
      },
    });

    // Step N+2: p 变 disconnecting — 视觉断开
    steps.push({
      codeLine: 7,
      note: 'p 断开指向 q 的箭头（视觉上）',
      action: () => {
        resetStatuses();
        if (p) p.status = 'disconnecting';  // 红色闪烁断开光波
        if (q) q.status = 'deleting';
        currentNote.value = `p 正在断开指向 q 的箭头（视觉上）...`;
      },
    });

    // Step N+3: p->next = q->next — p 绕过 q
    // q 还在 nodes 里，但没人引用它了 → 变成游离节点
    // 根据 Canvas 的游离节点定位逻辑，q 会渲染在它原后继的正上方
    steps.push({
      codeLine: 8,
      note: 'p 绕过 q，指向 q 的后继',
      action: () => {
        if (p && q) {
          p.nextId = q.nextId;              // p 绕过 q！
        }
        resetStatuses();
        if (q) q.status = 'deleting';        // q 还是 deleting，但已经游离了
        currentNote.value = `p->next = q->next  ✅ p 已绕过 ${q?.value}，q 暂时游离在上方`;
      },
    });

    // Step N+4: free(q) — q 消失，后面的节点左移填补
    steps.push({
      codeLine: 10,
      note: '释放 q 的内存',
      action: () => {
        if (qId) {
          delete state.nodes[qId];           // q 消失！
          state.length--;
          if (state.headId) {
            state.firstDataId = state.nodes[state.headId]?.nextId ?? null;
          }
        }
        resetStatuses();
        currentNote.value = `free(q)  ✅ ${q?.value} 已删除，链表整体左移填补`;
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
