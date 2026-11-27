/**
 * useQueue.ts — 循环队列 / 链队列统一实现
 *
 * 每个操作返回 Step[]，由 useAnimation 逐步播放。
 *   enqueue / dequeue / getFront
 *
 * 两种实现差异：
 *   - 循环队列：front/rear 下标循环移动，牺牲一个单元判满
 *   - 链队列：  frontId 指队头、rearId 指队尾，next 从队头指向队尾（不带头结点）
 */
import { reactive, ref } from 'vue';
import type { QueueState, QueueNode, QueueKind, Step } from '@/types';

let idCounter = 0;
function nextId(prefix = 'qn') {
  idCounter++;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

export function useQueue(initialKind: QueueKind = 'circular') {
  const state = reactive<QueueState>({
    kind: initialKind,
    capacity: 8,
    elements: [],
    front: 0,
    rear: 0,
    nodes: {},
    frontId: null,
    rearId: null,
    length: 0,
  });

  const currentCode = ref<'init' | 'enqueue' | 'dequeue' | 'getFront'>('init');
  const currentNote = ref<string>('');

  const isCircular = () => state.kind === 'circular';

  // ========== 辅助 ==========
  function resetStatuses() {
    state.elements.forEach((e) => (e.status = 'normal'));
    for (const id in state.nodes) state.nodes[id].status = 'normal';
  }

  function clearData() {
    state.elements = [];
    state.front = 0;
    state.rear = 0;
    state.length = 0;
    for (const id in state.nodes) delete state.nodes[id];
    state.frontId = null;
    state.rearId = null;
  }

  /** 循环队列的队头在 front，length = (rear - front + capacity) % capacity */
  function recomputeLength() {
    state.length = (state.rear - state.front + state.capacity) % state.capacity;
  }

  /** 队头 → 队尾 的值列表 */
  function valuesFrontToRear(): (number | string)[] {
    const out: (number | string)[] = [];
    if (isCircular()) {
      for (let i = 0; i < state.length; i++) {
        const idx = (state.front + i) % state.capacity;
        const el = state.elements.find((e) => e.index === idx);
        if (el) out.push(el.value);
      }
      return out;
    }
    let cur = state.frontId;
    let guard = 0;
    while (cur && guard++ < 200) {
      const n = state.nodes[cur];
      if (!n) break;
      out.push(n.value);
      cur = n.nextId;
    }
    return out;
  }

  /** 切换实现方式，保留现有元素 */
  function setKind(kind: QueueKind) {
    if (kind === state.kind) return;
    const vals = valuesFrontToRear();
    state.kind = kind;
    clearData();
    if (vals.length > 0) quickBuild(vals);
  }

  /** 无动画建队（values：队头 → 队尾） */
  function quickBuild(values: (number | string)[]) {
    clearData();
    if (isCircular()) {
      // 牺牲一个单元判满，因此容量至少比元素多 1
      state.capacity = Math.max(8, values.length + 1);
      state.front = 0;
      state.elements = values.map((v, i) => ({
        id: nextId('qe'),
        value: v,
        index: i,
        status: 'normal',
      }));
      state.rear = values.length % state.capacity;
      recomputeLength();
    } else {
      for (const v of values) {
        const node: QueueNode = { id: nextId(), value: v, nextId: null, status: 'normal' };
        state.nodes[node.id] = node;
        if (state.frontId === null) {
          state.frontId = node.id;
          state.rearId = node.id;
        } else {
          const rear = state.nodes[state.rearId!];
          if (rear) rear.nextId = node.id;
          state.rearId = node.id;
        }
      }
      state.length = values.length;
    }
    currentCode.value = 'init';
    currentNote.value = values.length > 0 ? `已生成 ${values.length} 个元素的队列` : '空队列';
  }

  // ========== 入队 ==========
  function enqueue(value: number | string): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'enqueue';

    if (isCircular()) {
      const full = (state.rear + 1) % state.capacity === state.front;
      steps.push({
        codeLine: 2,
        note: '检查队列是否已满',
        action: () => {
          resetStatuses();
          currentNote.value = full
            ? '❌ 队列已满（牺牲一个单元判满），无法入队'
            : '✅ 队列未满，可以入队';
        },
      });
      if (full) return steps;

      const rear = state.rear;
      steps.push({
        codeLine: 3,
        note: `把元素写入队尾 Q.data[${rear}]`,
        action: () => {
          state.elements.push({ id: nextId('qe'), value, index: rear, status: 'enqueuing' });
          currentNote.value = `Q.data[${rear}] = ${value}`;
        },
      });
      steps.push({
        codeLine: 4,
        note: '队尾指针后移（循环）',
        action: () => {
          state.rear = (state.rear + 1) % state.capacity;
          recomputeLength();
          currentNote.value = `Q.rear = ${state.rear}  ✅ ${value} 已入队`;
        },
      });
      steps.push({
        codeLine: 5,
        note: '返回 OK',
        action: () => {
          currentNote.value = `✅ ${value} 已入队`;
        },
      });
      return steps;
    }

    // 链队列
    const pId = nextId('qn');
    steps.push({
      codeLine: 2,
      note: '申请一个新节点 p',
      action: () => {
        resetStatuses();
        state.nodes[pId] = { id: pId, value: '', nextId: null, status: 'enqueuing' };
        currentNote.value = 'malloc 分配新节点 p';
      },
    });
    steps.push({
      codeLine: 3,
      note: '检查分配是否成功',
      action: () => {
        currentNote.value = '✅ 申请成功 (p != NULL)';
      },
    });
    steps.push({
      codeLine: 4,
      note: `p->data = ${value}，p->next = NULL`,
      action: () => {
        state.nodes[pId].value = value;
        currentNote.value = `p->data = ${value}，p->next = NULL`;
      },
    });
    const wasEmpty = state.frontId === null;
    const oldRearId = state.rearId;
    steps.push({
      codeLine: wasEmpty ? 5 : 6,
      note: wasEmpty ? '空队列：队头也指向 p' : '把 p 接到队尾',
      action: () => {
        if (wasEmpty) {
          state.frontId = pId;
          currentNote.value = '队列为空，Q.front = p';
        } else if (oldRearId && state.nodes[oldRearId]) {
          state.nodes[oldRearId].nextId = pId;
          state.nodes[oldRearId].status = 'active';
          currentNote.value = 'Q.rear->next = p，新节点接到队尾';
        }
      },
    });
    steps.push({
      codeLine: 7,
      note: 'rear 指向新的队尾',
      action: () => {
        state.rearId = pId;
        state.length++;
        if (oldRearId && state.nodes[oldRearId]) state.nodes[oldRearId].status = 'normal';
        currentNote.value = `Q.rear = p  ✅ ${value} 已入队`;
      },
    });
    steps.push({
      codeLine: 8,
      note: '返回 OK',
      action: () => {},
    });
    return steps;
  }

  // ========== 出队 ==========
  function dequeue(): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'dequeue';

    if (isCircular()) {
      const empty = state.front === state.rear;
      steps.push({
        codeLine: 2,
        note: '检查队列是否为空',
        action: () => {
          resetStatuses();
          currentNote.value = empty
            ? '❌ 空队列 (front == rear)，无法出队'
            : '✅ 队列非空，可以出队';
        },
      });
      if (empty) return steps;

      const front = state.front;
      const el = state.elements.find((e) => e.index === front);
      const val = el?.value;
      steps.push({
        codeLine: 3,
        note: `取出队头 Q.data[${front}]`,
        action: () => {
          if (el) el.status = 'dequeuing';
          currentNote.value = `e = Q.data[${front}] = ${val}`;
        },
      });
      steps.push({
        codeLine: 4,
        note: '队头指针后移（循环）',
        action: () => {
          state.elements = state.elements.filter((e) => e.index !== front);
          state.front = (front + 1) % state.capacity;
          recomputeLength();
          currentNote.value = `Q.front = ${state.front}  ✅ 出队元素 ${val}`;
        },
      });
      steps.push({
        codeLine: 5,
        note: '返回 OK',
        action: () => {
          currentNote.value = `✅ ${val} 已出队`;
        },
      });
      return steps;
    }

    // 链队列
    const empty = state.frontId === null;
    steps.push({
      codeLine: 2,
      note: '检查队列是否为空',
      action: () => {
        resetStatuses();
        currentNote.value = empty
          ? '❌ 空队列 (Q.front == NULL)，无法出队'
          : '✅ 队列非空，可以出队';
      },
    });
    if (empty) return steps;

    const fId = state.frontId!;
    const fNode = state.nodes[fId];
    const val = fNode.value;
    const nextId2 = fNode.nextId;

    steps.push({
      codeLine: 3,
      note: 'p 暂存队头节点',
      action: () => {
        if (state.nodes[fId]) state.nodes[fId].status = 'dequeuing';
        currentNote.value = 'p = Q.front';
      },
    });
    steps.push({
      codeLine: 4,
      note: '取出队头数据 e = p->data',
      action: () => {
        currentNote.value = `e = ${val}`;
      },
    });
    steps.push({
      codeLine: 5,
      note: '队头指针后移，原队头脱离队列',
      action: () => {
        state.frontId = nextId2;
        state.length--;
        // 同步移除原队头节点：否则它会变成“游离节点”被渲染到队尾，
        // 而它的 next 仍指向新队头，就会出现从队尾穿插到队头的错误箭头。
        delete state.nodes[fId];
        currentNote.value = 'Q.front = p->next';
      },
    });
    steps.push({
      codeLine: 6,
      note: '队列变空时 rear 也要置空',
      action: () => {
        if (state.frontId === null) {
          state.rearId = null;
          currentNote.value = '队列已空，Q.rear = NULL';
        } else {
          currentNote.value = 'Q.front 已前移';
        }
      },
    });
    steps.push({
      codeLine: 7,
      note: '释放原队头节点',
      action: () => {
        currentNote.value = `free(p)  ✅ ${val} 已出队`;
      },
    });
    steps.push({
      codeLine: 8,
      note: '返回 OK',
      action: () => {},
    });
    return steps;
  }

  // ========== 取队头 ==========
  function getFront(): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'getFront';
    const empty = isCircular() ? state.front === state.rear : state.frontId === null;

    steps.push({
      codeLine: 2,
      note: '检查队列是否为空',
      action: () => {
        resetStatuses();
        currentNote.value = empty ? '❌ 空队列，无法取队头' : '✅ 队列非空';
      },
    });
    if (empty) return steps;

    if (isCircular()) {
      const front = state.front;
      const el = state.elements.find((e) => e.index === front);
      steps.push({
        codeLine: 3,
        note: `读取 Q.data[${front}]`,
        action: () => {
          if (el) el.status = 'active';
          currentNote.value = `✅ 队头元素为 ${el?.value}`;
        },
      });
    } else {
      const id = state.frontId!;
      steps.push({
        codeLine: 3,
        note: '读取 Q.front->data',
        action: () => {
          if (state.nodes[id]) state.nodes[id].status = 'active';
          currentNote.value = `✅ 队头元素为 ${state.nodes[id]?.value}`;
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
    currentNote.value = '队列已清空';
    return [];
  }

  return {
    state,
    currentCode,
    currentNote,
    enqueue,
    dequeue,
    getFront,
    clear,
    quickBuild,
    setKind,
  };
}
