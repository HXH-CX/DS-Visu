/**
 * useLinkedList.ts — 四种链表统一实现
 *
 * 支持：单向链表 / 单向循环链表 / 双向链表 / 双向循环链表
 *
 * 所有差异点通过 state.listType 统一分支处理：
 *   - 循环链表：尾部 nextId → head；插入/删除尾部时需维护这个指针
 *   - 双向链表：每个节点有 prevId；插入/删除需同时更新前后指针
 *
 * 动画步骤框架统一（p 走 → 断开 → 新节点游离 → 接入），
 * 差异只在"接入时怎么写指针"。
 */
import { reactive, ref } from 'vue';
import type { LinkedListState, ListNode, ListType, Step } from '@/types';

let idCounter = 0;
function genId(prefix = 'n') {
  idCounter++;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

function createNode(
  value: number | string,
  opts: { nextId?: string | null; prevId?: string | null; isHead?: boolean } = {}
): ListNode {
  return {
    id: opts.isHead ? genId('head') : genId(),
    value,
    nextId: opts.nextId ?? null,
    prevId: opts.prevId ?? null,
    status: 'normal',
  };
}

export function useLinkedList(initialType: ListType = 'single') {
  const state = reactive<LinkedListState>({
    listType: initialType,
    nodes: {},
    headId: null,
    firstDataId: null,
    hasHeadNode: true,
    length: 0,
  });

  const currentCode = ref<'init' | 'insert' | 'remove' | 'find'>('init');
  const currentNote = ref<string>('');

  const isCircular = () => state.listType === 'circular' || state.listType === 'doubleCircular';
  const isDouble = () => state.listType === 'double' || state.listType === 'doubleCircular';

  function forEachNode(fn: (node: ListNode) => void) {
    for (const id in state.nodes) fn(state.nodes[id]);
  }
  function resetStatuses() { forEachNode((n) => (n.status = 'normal')); }
  function clearNodes() {
    for (const id in state.nodes) delete state.nodes[id];
  }

  /** 找到前驱：单向从头走 index 步；双向可走尾部 */
  function findPredecessor(index: number): string | null {
    if (!state.headId) return null;
    let cur: string | null = state.headId;
    const bound = isCircular() ? index : Math.min(index, Math.max(0, state.length - 1));
    for (let i = 0; i < bound && cur; i++) {
      cur = state.nodes[cur]?.nextId ?? null;
      if (!isCircular() && cur === null) break;
      if (isCircular() && cur === state.headId) break;
    }
    return cur;
  }

  // ========== 辅助 ==========
  /** 同步确保头结点存在 —— 不要等 steps 执行，必须立即有 */
  function ensureHead() {
    if (state.headId !== null) return;
    const head = createNode('head', {
      nextId: isCircular() ? 'PLACEHOLDER' : null,
      prevId: isDouble() ? 'PLACEHOLDER' : null,
      isHead: true,
    });
    // 修正：循环/双向循环 → 指向自己
    if (isCircular()) head.nextId = head.id;
    if (isDouble() && isCircular()) head.prevId = head.id;
    state.nodes[head.id] = head;
    state.headId = head.id;
  }

  // ========== init（返回 Step[]，用于预设场景演示初始化过程） ==========
  function init(): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'init';
    const tLabel: Record<ListType, string> = {
      single: '单向链表', circular: '单向循环链表', double: '双向链表', doubleCircular: '双向循环链表',
    };
    steps.push({
      codeLine: 1, note: `开始创建${tLabel[state.listType]}（带头结点）`,
      action: () => {
        clearNodes(); state.headId = null; state.firstDataId = null; state.length = 0;
        currentNote.value = `准备分配头结点...`;
      },
    });
    steps.push({
      codeLine: 2, note: '分配头结点内存',
      action: () => {
        const head = createNode('head', {
          nextId: isCircular() ? 'PLACEHOLDER' : null,
          prevId: isDouble() ? 'PLACEHOLDER' : null,
          isHead: true,
        });
        if (isCircular()) head.nextId = head.id;
        if (isDouble() && isCircular()) head.prevId = head.id;
        state.nodes[head.id] = head;
        state.headId = head.id;
        currentNote.value = `L = malloc → 头结点`;
      },
    });
    steps.push({
      codeLine: 3, note: '初始化完成',
      action: () => { currentNote.value = `✅ 空${tLabel[state.listType]}初始化完成`; },
    });
    return steps;
  }

  // ========== insert ==========
  function insert(index: number, value: number | string): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'insert';

    // 同步确保头结点存在（不要等 steps 执行！）
    ensureHead();

    // 找到前驱 p
    const pId = findPredecessor(index);
    const p = pId !== null ? state.nodes[pId] : null;
    const pOriginalNextId = p?.nextId ?? null;
    // 在双向链表中，插入点的"后继"（p 的原 next）也需要更新 prev 指针
    const originalNext = pOriginalNextId ? state.nodes[pOriginalNextId] : null;

    // Step 1: p 从头出发
    steps.push({
      codeLine: 2, note: `从头结点开始找前驱`,
      action: () => {
        resetStatuses();
        if (p) p.status = 'pointer';
        currentNote.value = `p 出发，目标位置 i=${index + 1}`;
      },
    });

    // Step 2..N: 一步步走
    let walkId = state.headId!;
    for (let stepIdx = 0; stepIdx < index; stepIdx++) {
      const cur = state.nodes[walkId];
      if (!cur) break;
      // 循环链表：不要绕回 head
      if (isCircular() && cur.nextId === state.headId) break;
      if (!isCircular() && cur.nextId === null) break;
      steps.push({
        codeLine: 4, note: `p 向后移动一步`,
        action: () => {
          resetStatuses(); cur.status = 'pointer';
          currentNote.value = `p = p->next  (经过 ${cur.value})`;
        },
      });
      walkId = cur.nextId!;
    }

    // Step N+1: p 变 disconnecting
    steps.push({
      codeLine: 7, note: `断开 p 的指针（视觉上）`,
      action: () => {
        resetStatuses();
        if (p) p.status = 'disconnecting';
        currentNote.value = `p 正在断开原箭头（视觉上）...`;
      },
    });

    // Step N+2: 创建 s — 先指向 p 的原后继（游离在上方）
    const s = createNode(value, {
      nextId: pOriginalNextId,
      prevId: pId,  // 记录前驱：插入预览箭头用（单链渲染不使用 prev 弧线）
    });
    const sId = s.id;

    steps.push({
      codeLine: 8, note: `malloc → s 节点创建，data=${value}`,
      action: () => {
        resetStatuses();
        if (p) p.status = 'disconnecting';
        state.nodes[sId] = s;
        state.nodes[sId].status = 'inserting';
        currentNote.value = `s 节点创建（游离）${isDouble() ? '，s->prev = p' : ''}`;
      },
    });

    // Step N+3: s->next = p->next（已在 create 时设好）
    steps.push({
      codeLine: 9, note: `s 先指向 p 的原后继`,
      action: () => {
        currentNote.value = `s->next = p->next  ✅`;
      },
    });

    // Step N+4: 更新插入点后继的 prev（双向；循环链表尾插时后继就是 head）
    if (isDouble() && originalNext) {
      steps.push({
        codeLine: 9, note: `s->next->prev = s`,
        action: () => {
          originalNext.prevId = sId;
          // head 不染绿，避免看起来像新节点；普通节点高亮便于看到 prev 指向新节点
          const isHeadNode = originalNext.id === state.headId;
          if (!isHeadNode) originalNext.status = 'inserting';
          currentNote.value = `s->next->prev = s  ✅ ${isHeadNode ? 'head' : '后继节点'}的 prev 已指向新节点`;
        },
      });
    }

    // Step N+5: 前驱的 next 箭头指向新节点（预览，尚未真正接入）
    steps.push({
      codeLine: 10, note: `p->next 指向新节点 s`,
      action: () => {
        if (p) p.status = 'inserting';   // 前驱箭头变绿，指向游离的 s
        state.nodes[sId].status = 'inserting';
        currentNote.value = `p->next  →  s  （前驱箭头指向新节点）`;
      },
    });

    // Step N+6: p->next = s（s 进入主链）
    steps.push({
      codeLine: 10, note: `p 的箭头接上新节点 s`,
      action: () => {
        if (p) {
          p.nextId = sId;
          p.status = 'inserting';   // 前驱箭头变绿，凸显"前驱指向新节点"
        }

        // 双向循环：如果 s 插在尾部且 s.next 指向 head，更新 head.prev
        if (isDouble() && isCircular() && s.nextId === state.headId) {
          state.nodes[state.headId!].prevId = sId;
        }
        // 单向循环：如果 s 插在尾部，更新尾部→head 的箭头（已在 p.nextId=sId 时维护好结构）

        state.nodes[sId].status = 'inserting';
        state.length++;
        if (p && p.id === state.headId) state.firstDataId = sId;
        currentNote.value = `p->next = s  ✅ 前驱箭头已指向新节点`;
      },
    });

    // 收尾：清除高亮
    steps.push({
      codeLine: 10, note: '插入完成',
      action: () => {
        resetStatuses();
        currentNote.value = `✅ 插入完成`;
      },
    });

    return steps;
  }

  // ========== remove ==========
  function remove(index: number): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'remove';

    ensureHead();  // 同步确保头结点存在

    const pId = findPredecessor(index);
    const p = pId !== null ? state.nodes[pId] : null;
    const qId = p?.nextId ?? null;
    const q = qId !== null ? state.nodes[qId] : null;
    const qNextId = q?.nextId ?? null;

    if (!q) {
      steps.push({ codeLine: 1, note: '位置越界', action: () => { currentNote.value = '❌ 位置越界'; } });
      return steps;
    }

    // Step 1: p 从头出发
    steps.push({
      codeLine: 2, note: `找第 ${index + 1} 个位置的前驱`,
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
      if (isCircular() && cur.nextId === state.headId) break;
      steps.push({
        codeLine: 4, note: `p 向后移动一步`,
        action: () => { resetStatuses(); cur.status = 'pointer'; currentNote.value = `p = p->next`; },
      });
      walkId = cur.nextId!;
    }

    // Step N+1: 标记 q
    steps.push({
      codeLine: 6, note: '找到 q = p->next（待删节点）',
      action: () => {
        resetStatuses();
        if (p) p.status = 'pointer';
        if (q) q.status = 'deleting';
        currentNote.value = `q = p->next  (值: ${q?.value})`;
      },
    });

    // Step N+2: p 和 q 同时 disconnecting —— 入边(p→q) 和出边(q→next) 一起闪红
    steps.push({
      codeLine: 7, note: '断开 q 的入边和出边（红色闪烁）',
      action: () => {
        resetStatuses();
        if (p) p.status = 'disconnecting';
        if (q) q.status = 'disconnecting';
        currentNote.value = `p->next 与 q->next 两条箭头同时断开（红色闪烁）...`;
      },
    });

    // Step N+3: p.nextId = q.nextId — p 绕过 q，新连线高亮
    steps.push({
      codeLine: 8, note: 'p 绕过 q，指向 q 的后继',
      action: () => {
        if (p && q) p.nextId = q.nextId;
        // 双向链表：q.next 的 prev 更新为 p（如果 q.next 存在）
        if (isDouble() && qNextId && state.nodes[qNextId]) {
          // 如果 qNextId 是 head（循环链表尾部删除），跳过
          if (qNextId !== state.headId) {
            state.nodes[qNextId].prevId = pId;
          }
        }
        resetStatuses();
        if (p) p.status = 'inserting';   // 新连线高亮，看清"前驱改指向"
        currentNote.value = `p->next = q->next  ✅ p 已绕过 ${q?.value}`;
      },
    });

    // Step N+4: free(q) — q 消失
    steps.push({
      codeLine: 10, note: '释放 q 的内存',
      action: () => {
        if (qId) {
          // 双向循环删尾：head.prev 必须先改指新的尾部 p，再删 q
          // （否则 delete 之后 head.prev 还指向已删除的 q，访问会抛错导致动画卡死）
          if (isDouble() && isCircular() && state.headId && p) {
            const head = state.nodes[state.headId];
            if (head && head.prevId === qId) head.prevId = p.id;
          }
          delete state.nodes[qId];
          state.length--;
          // 更新 firstDataId
          if (state.headId) {
            state.firstDataId = state.nodes[state.headId]?.nextId ?? null;
          }
        }
        resetStatuses();
        currentNote.value = `free(q)  ✅ ${q?.value} 已删除`;
      },
    });

    return steps;
  }

  // ========== find ==========
  function find(value: number | string): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'find';
    let pId: string | null = state.headId;
    let found = false;

    steps.push({
      codeLine: 1, note: `开始查找值为 ${value} 的节点`,
      action: () => { resetStatuses(); currentNote.value = `LocateElem(L, ${value})`; },
    });

    if (pId) pId = state.nodes[pId]?.nextId ?? null;

    const seen = new Set<string>();
    while (pId && !seen.has(pId)) {
      seen.add(pId);
      if (isCircular() && pId === state.headId) break;
      const cur = state.nodes[pId];
      if (!cur) break;
      const matches = cur.value == value; // eslint-disable-line eqeqeq

      steps.push({
        codeLine: matches ? 3 : 4, note: `比较 p->data == ${value} ?`,
        action: () => {
          resetStatuses(); cur.status = matches ? 'active' : 'pointer';
          currentNote.value = matches
            ? `✅ 命中！值为 ${cur.value}`
            : `${cur.value} ≠ ${value}, p = p->next`;
        },
      });

      if (matches) { found = true; break; }
      pId = cur.nextId;
    }

    if (!found) {
      steps.push({
        codeLine: 6, note: '遍历结束，未找到',
        action: () => { resetStatuses(); currentNote.value = `❌ 未找到值为 ${value} 的节点`; },
      });
    }
    return steps;
  }

  // ========== quickBuild（无动画） ==========
  function quickBuild(values: (number | string)[]): Step[] {
    clearNodes();
    state.headId = null; state.firstDataId = null; state.length = 0;

    // 头结点
    const head = createNode('head', {
      nextId: isCircular() ? genId('head') : null,  // 先占位
      prevId: isDouble() ? genId('head') : null,
      isHead: true,
    });
    // 修正：先都设 null，后面统一建链
    head.nextId = null;
    head.prevId = null;
    state.nodes[head.id] = head;
    state.headId = head.id;

    let prevId: string | null = head.id;
    let lastId: string | null = null;

    for (const v of values) {
      const node = createNode(v, {
        nextId: null,
        prevId: isDouble() ? prevId : null,
      });
      state.nodes[node.id] = node;
      if (prevId !== null) state.nodes[prevId].nextId = node.id;
      if (prevId === head.id) state.firstDataId = node.id;
      prevId = node.id;
      lastId = node.id;
      state.length++;
    }

    // 循环链表：尾部接回 head
    if (isCircular() && lastId) {
      state.nodes[lastId].nextId = head.id;
      if (isDouble()) state.nodes[head.id].prevId = lastId;
    } else if (isDouble() && lastId) {
      // 双向非循环：head.prev 保持 null
    }

    currentCode.value = 'init';
    currentNote.value = `已创建 ${state.length} 个数据节点`;
    return [];
  }

  function clear(): Step[] {
    clearNodes();
    state.headId = null; state.firstDataId = null; state.length = 0;
    currentNote.value = '链表已清空';
    return [];
  }

  /** 切换链表类型（清空数据） */
  function setListType(t: ListType) {
    state.listType = t;
    clear();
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
    setListType,
    isCircular,
    isDouble,
  };
}
