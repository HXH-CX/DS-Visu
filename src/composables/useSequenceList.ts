/**
 * useSequenceList.ts — 顺序表数据结构
 *
 * 每个操作（insert / remove / find / update）返回 Step[]，
 * 由 useAnimation 逐个播放。
 */
import { reactive, ref } from 'vue';
import type { SequenceListState, SeqElement, Step } from '@/types';
let idCounter = 0;
function nextId() {
  idCounter++;
  return `seq-${Date.now()}-${idCounter}`;
}

export function useSequenceList() {
  const state = reactive<SequenceListState>({
    elements: [],
    capacity: 10,
    length: 0,
  });

  const activeElementIndex = ref<number>(-1);
  const currentCode = ref<'init' | 'insert' | 'remove' | 'find' | 'update'>('init');
  const currentNote = ref<string>('');

  // ========== 辅助 ==========
  function makeElement(value: number | string, index: number, status: SeqElement['status'] = 'normal'): SeqElement {
    return { id: nextId(), value, index, status };
  }

  function setAllNormal() {
    state.elements.forEach((el) => (el.status = 'normal'));
    activeElementIndex.value = -1;
  }

  // ========== 初始化 ==========
  function init(capacity = 10): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'init';

    steps.push({
      codeLine: 1,
      note: '开始初始化顺序表',
      action: () => {
        state.elements = [];
        state.capacity = capacity;
        state.length = 0;
        currentNote.value = '分配内存...';
      },
    });
    steps.push({
      codeLine: 2,
      note: `分配 ${capacity} 个存储单元`,
      action: () => {
        currentNote.value = `L.data 分配成功`;
      },
    });
    steps.push({
      codeLine: 3,
      note: '表长置为 0',
      action: () => {
        state.length = 0;
        currentNote.value = 'L.length = 0';
      },
    });
    steps.push({
      codeLine: 4,
      note: '容量设置',
      action: () => {
        state.capacity = capacity;
        currentNote.value = `L.maxSize = ${capacity}`;
      },
    });
    steps.push({
      codeLine: 5,
      note: '初始化完成',
      action: () => {
        currentNote.value = '顺序表初始化成功 ✅';
      },
    });

    return steps;
  }

  // ========== 插入 ==========
  // index: 0-based（0 = 头插，length = 尾插）
  function insert(index: number, value: number | string): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'insert';

    // 深拷贝当前元素数组，操作过程中逐步修改
    const newElements: SeqElement[] = state.elements.map((e) => ({ ...e }));
    const newLength = state.length + 1;

    // Step 1: 检查容量
    steps.push({
      codeLine: 2,
      note: `检查容量: L.length(${state.length}) >= L.maxSize(${state.capacity})?`,
      action: () => {
        currentNote.value = state.length >= state.capacity ? '❌ 表满，无法插入' : '✅ 容量充足';
      },
    });

    // Step 2: 检查位置
    steps.push({
      codeLine: 3,
      note: `检查位置: i=${index + 1} (1-based)`,
      action: () => {
        currentNote.value = `i=${index + 1}, 合法范围 [1, ${state.length + 1}]`;
      },
    });

    // Step 3: 高亮要插入的位置
    steps.push({
      codeLine: 4,
      note: `准备在位置 ${index + 1} 插入元素 ${value}`,
      action: () => {
        // 高亮最后一个元素，开始准备后移
        if (newElements.length > 0) {
          newElements[newElements.length - 1].status = 'active';
          state.elements = [...newElements];
        }
        currentNote.value = '开始后移元素...';
      },
    });

    // Step 4: 从后往前逐个后移
    // L.data[j] = L.data[j-1], j 从 length 到 index+1 (1-based)
    // 对应 0-based: j 从 length-1 到 index
    for (let j = state.length - 1; j >= index; j--) {
      const fromIdx = j;
      const toIdx = j + 1;
      const movingVal = newElements[fromIdx].value;

      steps.push({
        codeLine: 5,
        note: `将下标 ${fromIdx} 的元素移到下标 ${toIdx}`,
        action: () => {
          // 复制元素到新位置
          newElements[toIdx] = { ...newElements[fromIdx], index: toIdx, status: 'moving' };
          // 原位置先留空标记
          if (fromIdx !== index) {
            newElements[fromIdx] = { ...newElements[fromIdx], status: 'normal' };
          }
          state.elements = [...newElements];
          currentNote.value = `data[${toIdx}] = data[${fromIdx}]  (值: ${movingVal})`;
        },
      });
    }

    // Step 5: 填入新元素
    steps.push({
      codeLine: 7,
      note: `在位置 ${index + 1} 填入元素 ${value}`,
      action: () => {
        newElements[index] = makeElement(value, index, 'inserting');
        state.elements = [...newElements];
        currentNote.value = `data[${index}] = ${value}`;
      },
    });

    // Step 6: 长度 +1，恢复所有状态
    steps.push({
      codeLine: 8,
      note: '表长 +1',
      action: () => {
        newElements.forEach((e) => (e.status = 'normal'));
        state.elements = [...newElements];
        state.length = newLength;
        currentNote.value = `L.length = ${newLength}  ✅ 插入完成`;
      },
    });

    return steps;
  }

  // ========== 删除 ==========
  function remove(index: number): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'remove';

    const newElements: SeqElement[] = state.elements.map((e) => ({ ...e }));
    const removedValue = newElements[index]?.value;
    const newLength = state.length - 1;

    // Step 1: 检查空表
    steps.push({
      codeLine: 2,
      note: `检查是否空表: L.length = ${state.length}`,
      action: () => {
        currentNote.value = state.length === 0 ? '❌ 表空，无法删除' : '✅ 表非空';
      },
    });

    // Step 2: 检查位置
    steps.push({
      codeLine: 3,
      note: `检查位置: i=${index + 1}`,
      action: () => {
        currentNote.value = `i=${index + 1}, 合法范围 [1, ${state.length}]`;
      },
    });

    // Step 3: 标记待删元素 + 取出值
    steps.push({
      codeLine: 4,
      note: `取出下标 ${index} 的元素`,
      action: () => {
        if (newElements[index]) {
          newElements[index].status = 'deleting';
          state.elements = [...newElements];
        }
        currentNote.value = `e = data[${index}] = ${removedValue}`;
      },
    });

    // Step 4: 逐个前移 (0-based 从 index 到 length-2)
    for (let j = index; j < state.length - 1; j++) {
      const fromIdx = j + 1;
      const toIdx = j;
      const movingVal = newElements[fromIdx]?.value;

      steps.push({
        codeLine: 6,
        note: `将下标 ${fromIdx} 的元素移到下标 ${toIdx}`,
        action: () => {
          newElements[toIdx] = { ...newElements[fromIdx], index: toIdx, status: 'moving' };
          state.elements = [...newElements];
          currentNote.value = `data[${toIdx}] = data[${fromIdx}]  (值: ${movingVal})`;
        },
      });
    }

    // Step 5: 移除最后一个位置（缩短表）
    steps.push({
      codeLine: 8,
      note: '表长 -1',
      action: () => {
        const trimmed = newElements.slice(0, newLength);
        trimmed.forEach((e) => (e.status = 'normal'));
        state.elements = trimmed;
        state.length = newLength;
        currentNote.value = `L.length = ${newLength}  ✅ 删除完成 (被删值: ${removedValue})`;
      },
    });

    return steps;
  }

  // ========== 查找 ==========
  function find(value: number | string): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'find';

    steps.push({
      codeLine: 1,
      note: `开始查找值为 ${value} 的元素`,
      action: () => {
        currentNote.value = `LocateElem(L, ${value})`;
        setAllNormal();
      },
    });

    let found = false;
    for (let i = 0; i < state.length; i++) {
      const currentVal = state.elements[i].value;
      const matches = currentVal == value; // eslint-disable-line eqeqeq

      steps.push({
        codeLine: matches ? 4 : 3,
        note: `比较 data[${i}] == ${value} ?  (当前值: ${currentVal})`,
        action: () => {
          setAllNormal();
          if (state.elements[i]) {
            state.elements[i].status = 'active';
          }
          currentNote.value = matches
            ? `✅ data[${i}] = ${currentVal}, 命中! 返回位序 ${i + 1}`
            : `data[${i}] = ${currentVal}, 继续...`;
        },
      });

      if (matches) {
        found = true;
        break;
      }
    }

    if (!found) {
      steps.push({
        codeLine: 7,
        note: '遍历完毕，未找到',
        action: () => {
          setAllNormal();
          currentNote.value = `❌ 未找到值为 ${value} 的元素，返回 0`;
        },
      });
    }

    return steps;
  }

  // ========== 修改 ==========
  function update(index: number, value: number | string): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'update';

    steps.push({
      codeLine: 2,
      note: `检查位置: i=${index + 1}`,
      action: () => {
        currentNote.value = `i=${index + 1}, 合法范围 [1, ${state.length}]`;
      },
    });

    const oldValue = state.elements[index]?.value;

    steps.push({
      codeLine: 3,
      note: `更新 data[${index}] = ${value}`,
      action: () => {
        if (state.elements[index]) {
          state.elements[index].status = 'active';
          state.elements[index].value = value;
        }
        currentNote.value = `data[${index}] : ${oldValue} → ${value}`;
      },
    });

    steps.push({
      codeLine: 4,
      note: '修改完成',
      action: () => {
        setAllNormal();
        currentNote.value = '✅ 修改完成';
      },
    });

    return steps;
  }

  // ========== 随机填充（无动画，用于快速建表） ==========
  function randomFill(count: number, capacity = 10, range = [10, 99]): Step[] {
    const elements: SeqElement[] = [];
    for (let i = 0; i < count; i++) {
      const v = Math.floor(Math.random() * (range[1] - range[0] + 1)) + range[0];
      elements.push(makeElement(v, i));
    }
    state.elements = elements;
    state.length = count;
    state.capacity = capacity;
    currentCode.value = 'init';
    currentNote.value = `已随机生成 ${count} 个元素`;
    return [];
  }

  // ========== 清空 ==========
  function clear(): Step[] {
    state.elements = [];
    state.length = 0;
    currentNote.value = '顺序表已清空';
    return [];
  }

  return {
    state,
    currentCode,
    currentNote,
    // 操作
    init,
    insert,
    remove,
    update,
    find,
    randomFill,
    clear,
  };
}
