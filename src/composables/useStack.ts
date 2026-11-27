/**
 * useStack.ts — 顺序栈 / 链栈统一实现
 *
 * 每个操作返回 Step[]，由 useAnimation 逐步播放。
 *   push / pop / peek
 *
 * 两种实现差异：
 *   - 顺序栈：top 下标上下移动，直接读写 elements
 *   - 链栈：  topId 指向栈顶节点，next 从栈顶指向栈底
 */
import { reactive, ref } from 'vue';
import type { StackState, StackNode, StackKind, Step } from '@/types';

let idCounter = 0;
function nextId(prefix = 'sn') {
  idCounter++;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

export function useStack(initialKind: StackKind = 'sequential') {
  const state = reactive<StackState>({
    kind: initialKind,
    capacity: 8,
    elements: [],
    top: -1,
    nodes: {},
    topId: null,
    length: 0,
  });

  const currentCode = ref<'init' | 'push' | 'pop' | 'peek'>('init');
  const currentNote = ref<string>('');

  const isSeq = () => state.kind === 'sequential';

  // ========== 辅助 ==========
  function resetStatuses() {
    state.elements.forEach((e) => (e.status = 'normal'));
    for (const id in state.nodes) state.nodes[id].status = 'normal';
  }

  function clearData() {
    state.elements = [];
    state.top = -1;
    state.length = 0;
    for (const id in state.nodes) delete state.nodes[id];
    state.topId = null;
  }

  /** 栈底 → 栈顶 的值列表 */
  function valuesBottomToTop(): (number | string)[] {
    if (isSeq()) return state.elements.map((e) => e.value);
    const out: (number | string)[] = [];
    let cur = state.topId;
    let guard = 0;
    while (cur && guard++ < 200) {
      const n = state.nodes[cur];
      if (!n) break;
      out.push(n.value);
      cur = n.nextId;
    }
    return out.reverse();
  }

  /** 切换实现方式，保留现有元素 */
  function setKind(kind: StackKind) {
    if (kind === state.kind) return;
    const vals = valuesBottomToTop();
    state.kind = kind;
    clearData();
    if (vals.length > 0) quickBuild(vals);
  }

  /** 无动画建栈（values：栈底 → 栈顶） */
  function quickBuild(values: (number | string)[]) {
    clearData();
    if (isSeq()) {
      state.capacity = Math.max(8, values.length);
      state.elements = values.map((v, i) => ({
        id: nextId('se'),
        value: v,
        index: i,
        status: 'normal',
      }));
      state.top = values.length - 1;
      state.length = values.length;
    } else {
      for (const v of values) {
        const node: StackNode = {
          id: nextId(),
          value: v,
          nextId: state.topId,
          status: 'normal',
        };
        state.nodes[node.id] = node;
        state.topId = node.id;
      }
      state.length = values.length;
    }
    currentCode.value = 'init';
    currentNote.value = values.length > 0 ? `已生成 ${values.length} 个元素的栈` : '空栈';
  }

  // ========== 入栈 ==========
  function push(value: number | string): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'push';

    if (isSeq()) {
      const full = state.top >= state.capacity - 1;
      steps.push({
        codeLine: 2,
        note: '检查栈是否已满',
        action: () => {
          resetStatuses();
          currentNote.value = full
            ? `❌ 栈满 (top = ${state.top})，无法入栈`
            : '✅ 栈未满，可以入栈';
        },
      });
      if (full) return steps;

      const newTop = state.top + 1;
      steps.push({
        codeLine: 3,
        note: '栈顶指针上移一位',
        action: () => {
          state.top = newTop;
          currentNote.value = `S.top = ${state.top}`;
        },
      });
      steps.push({
        codeLine: 4,
        note: `把元素写入栈顶 data[${newTop}]`,
        action: () => {
          state.elements.push({ id: nextId('se'), value, index: newTop, status: 'pushing' });
          state.length = state.elements.length;
          currentNote.value = `S.data[${newTop}] = ${value}  ✅ 入栈完成`;
        },
      });
      steps.push({
        codeLine: 5,
        note: '返回 OK',
        action: () => {
          currentNote.value = `✅ ${value} 已入栈，栈顶为 ${value}`;
        },
      });
      return steps;
    }

    // 链栈
    const sId = nextId();
    steps.push({
      codeLine: 2,
      note: '申请一个新节点 s',
      action: () => {
        resetStatuses();
        state.nodes[sId] = { id: sId, value: '', nextId: null, status: 'pushing' };
        currentNote.value = 'malloc 分配新节点 s';
      },
    });
    steps.push({
      codeLine: 3,
      note: '检查内存是否申请成功',
      action: () => {
        currentNote.value = '✅ 申请成功 (s != NULL)';
      },
    });
    steps.push({
      codeLine: 4,
      note: `s->data = ${value}`,
      action: () => {
        state.nodes[sId].value = value;
        currentNote.value = `s->data = ${value}`;
      },
    });
    const oldTopId = state.topId;
    steps.push({
      codeLine: 5,
      note: 's->next 指向原栈顶',
      action: () => {
        state.nodes[sId].nextId = oldTopId;
        if (oldTopId && state.nodes[oldTopId]) state.nodes[oldTopId].status = 'active';
        currentNote.value = oldTopId ? 's->next = S（原栈顶）' : 's->next = NULL（原栈为空）';
      },
    });
    steps.push({
      codeLine: 6,
      note: '栈顶指针指向新节点',
      action: () => {
        state.topId = sId;
        state.length++;
        if (oldTopId && state.nodes[oldTopId]) state.nodes[oldTopId].status = 'normal';
        currentNote.value = `S = s  ✅ ${value} 入栈，成为新栈顶`;
      },
    });
    return steps;
  }

  // ========== 出栈 ==========
  function pop(): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'pop';

    if (isSeq()) {
      const empty = state.top < 0;
      steps.push({
        codeLine: 2,
        note: '检查栈是否为空',
        action: () => {
          resetStatuses();
          currentNote.value = empty ? '❌ 空栈 (top = -1)，无法出栈' : '✅ 栈非空，可以出栈';
        },
      });
      if (empty) return steps;

      const idx = state.top;
      const val = state.elements[idx]?.value;
      steps.push({
        codeLine: 3,
        note: `取出栈顶 data[${idx}]`,
        action: () => {
          if (state.elements[idx]) state.elements[idx].status = 'popping';
          currentNote.value = `e = data[${idx}] = ${val}`;
        },
      });
      steps.push({
        codeLine: 4,
        note: '栈顶指针下移一位',
        action: () => {
          state.elements.splice(idx, 1);
          state.top = idx - 1;
          state.length = state.elements.length;
          currentNote.value = `S.top = ${state.top}  ✅ 弹出元素 ${val}`;
        },
      });
      steps.push({
        codeLine: 5,
        note: '返回 OK',
        action: () => {
          currentNote.value = `✅ ${val} 已出栈`;
        },
      });
      return steps;
    }

    // 链栈
    const empty = state.topId === null;
    steps.push({
      codeLine: 2,
      note: '检查栈是否为空',
      action: () => {
        resetStatuses();
        currentNote.value = empty ? '❌ 空栈 (S == NULL)，无法出栈' : '✅ 栈非空，可以出栈';
      },
    });
    if (empty) return steps;

    const topId = state.topId!;
    const topNode = state.nodes[topId];
    const val = topNode.value;
    const nextId2 = topNode.nextId;

    steps.push({
      codeLine: 3,
      note: '取出栈顶元素 e = S->data',
      action: () => {
        if (state.nodes[topId]) state.nodes[topId].status = 'popping';
        currentNote.value = `e = ${val}`;
      },
    });
    steps.push({
      codeLine: 4,
      note: 'p 暂存栈顶节点',
      action: () => {
        currentNote.value = 'p = S（准备释放）';
      },
    });
    steps.push({
      codeLine: 5,
      note: '栈顶指针下移',
      action: () => {
        state.topId = nextId2;
        state.length--;
        currentNote.value = 'S = S->next，栈顶下移';
      },
    });
    steps.push({
      codeLine: 6,
      note: '释放原栈顶节点',
      action: () => {
        delete state.nodes[topId];
        currentNote.value = `free(p)  ✅ ${val} 已出栈`;
      },
    });
    return steps;
  }

  // ========== 取栈顶 ==========
  function peek(): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'peek';
    const empty = isSeq() ? state.top < 0 : state.topId === null;

    steps.push({
      codeLine: 2,
      note: '检查栈是否为空',
      action: () => {
        resetStatuses();
        currentNote.value = empty ? '❌ 空栈，无法取栈顶' : '✅ 栈非空';
      },
    });
    if (empty) return steps;

    if (isSeq()) {
      const idx = state.top;
      steps.push({
        codeLine: 3,
        note: `读取 data[${idx}]`,
        action: () => {
          if (state.elements[idx]) state.elements[idx].status = 'active';
          currentNote.value = `✅ 栈顶元素为 ${state.elements[idx]?.value}`;
        },
      });
    } else {
      const id = state.topId!;
      steps.push({
        codeLine: 3,
        note: '读取 S->data',
        action: () => {
          if (state.nodes[id]) state.nodes[id].status = 'active';
          currentNote.value = `✅ 栈顶元素为 ${state.nodes[id]?.value}`;
        },
      });
    }
    steps.push({
      codeLine: 4,
      note: '返回 OK',
      action: () => {},
    });
    return steps;
  }

  // ========== 清空 ==========
  function clear(): Step[] {
    clearData();
    currentCode.value = 'init';
    currentNote.value = '栈已清空';
    return [];
  }

  return {
    state,
    currentCode,
    currentNote,
    push,
    pop,
    peek,
    clear,
    quickBuild,
    setKind,
  };
}
