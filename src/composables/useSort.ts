/**
 * useSort.ts — 5 种排序算法可视化
 *
 * 每个排序函数返回 Step[]，由 useAnimation 逐步播放：
 *   - comparing：正在比较的柱子
 *   - swapping：刚刚交换的柱子
 *   - pivot：当前枢轴 / 待插入元素 / 堆调整起点
 *   - sorted：已经归位
 *
 * 生成步骤时用局部数组 arr 模拟，action 中只改 reactive state。
 */
import { reactive, ref } from 'vue';
import type { SortState, SortBar, Step, SortAlgorithm, SortOpType } from '@/types';
import { SORT_PRESETS } from '@/data/code-snippets-sort';

let barSeq = 0;

export function useSort() {
  const state = reactive<SortState>({
    bars: [],
    algorithm: 'bubble',
    comparisons: 0,
    swaps: 0,
  });

  const currentCode = ref<SortOpType>('init');
  const currentNote = ref<string>('');

  // ========== 建数据 ==========
  function clearBars() {
    state.bars = [];
    state.comparisons = 0;
    state.swaps = 0;
  }

  function quickBuild(values: number[]) {
    clearBars();
    state.bars = values.map((v) => {
      barSeq++;
      const bar: SortBar = { id: `bar-${Date.now()}-${barSeq}`, value: v, status: 'normal' };
      return bar;
    });
    currentCode.value = 'init';
    currentNote.value = values.length > 0 ? `已生成 ${values.length} 个数据` : '';
  }

  function buildPreset(presetId: string) {
    const preset = SORT_PRESETS.find((p) => p.id === presetId) ?? SORT_PRESETS[0];
    quickBuild(preset.values);
    currentNote.value = `已加载示例「${preset.name}」`;
  }

  function randomData(count = 8) {
    const values = Array.from({ length: count }, () => Math.floor(Math.random() * 90) + 10);
    quickBuild(values);
    currentNote.value = `已随机生成 ${values.length} 个数据`;
  }

  function clear() {
    clearBars();
    currentCode.value = 'init';
    currentNote.value = '';
  }

  // ========== 状态辅助 ==========
  function resetAll() {
    for (const b of state.bars) b.status = 'normal';
  }

  /** 清掉比较 / 交换 / 枢轴，保留 sorted */
  function clearTransient() {
    for (const b of state.bars) {
      if (b.status === 'comparing' || b.status === 'swapping' || b.status === 'pivot') {
        b.status = 'normal';
      }
    }
  }

  /** 只清比较 / 交换，保留 pivot 与 sorted */
  function clearCompareSwap() {
    for (const b of state.bars) {
      if (b.status === 'comparing' || b.status === 'swapping') b.status = 'normal';
    }
  }

  // ========== Step 构造 ==========
  function pushStart(steps: Step[], note: string, algorithm: SortAlgorithm) {
    steps.push({
      codeLine: 1,
      note,
      action: () => {
        resetAll();
        state.comparisons = 0;
        state.swaps = 0;
        state.algorithm = algorithm;
        currentNote.value = note;
      },
    });
  }

  function pushCompare(
    steps: Step[],
    i: number,
    j: number,
    codeLine: number,
    note: string,
    pivotIndex?: number
  ) {
    steps.push({
      codeLine,
      note,
      action: () => {
        clearCompareSwap();
        if (state.bars[i]) state.bars[i].status = 'comparing';
        if (state.bars[j]) state.bars[j].status = 'comparing';
        if (pivotIndex !== undefined && state.bars[pivotIndex]) {
          state.bars[pivotIndex].status = 'pivot';
        }
        state.comparisons++;
        currentNote.value = note;
      },
    });
  }

  function pushSwap(
    steps: Step[],
    i: number,
    j: number,
    codeLine: number,
    note: string,
    pivotIndex?: number
  ) {
    steps.push({
      codeLine,
      note,
      action: () => {
        clearCompareSwap();
        const a = state.bars[i];
        const b = state.bars[j];
        if (a && b) {
          const tmp = a.value;
          a.value = b.value;
          b.value = tmp;
          a.status = 'swapping';
          b.status = 'swapping';
        }
        state.swaps++;
        if (pivotIndex !== undefined && state.bars[pivotIndex]) {
          state.bars[pivotIndex].status = 'pivot';
        }
        currentNote.value = note;
      },
    });
  }

  function pushMarkSorted(steps: Step[], index: number, codeLine: number, note: string) {
    steps.push({
      codeLine,
      note,
      action: () => {
        clearTransient();
        if (state.bars[index]) state.bars[index].status = 'sorted';
        currentNote.value = note;
      },
    });
  }

  function pushFinish(steps: Step[], codeLine: number, note: string) {
    steps.push({
      codeLine,
      note,
      action: () => {
        for (const b of state.bars) b.status = 'sorted';
        currentNote.value = `${note}：${state.bars.map((b) => b.value).join(' → ')}`;
      },
    });
  }

  // ========== 冒泡排序 ==========
  function bubble(): Step[] {
    currentCode.value = 'bubble';
    const steps: Step[] = [];
    const n = state.bars.length;
    const arr = state.bars.map((b) => b.value);

    pushStart(steps, '冒泡排序：相邻比较，较大值逐步后移', 'bubble');
    if (n === 0) {
      pushFinish(steps, 10, '冒泡排序完成');
      return steps;
    }

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        const x = arr[j];
        const y = arr[j + 1];
        pushCompare(steps, j, j + 1, 4, `比较 a[${j}]=${x} 与 a[${j + 1}]=${y}`);
        if (x > y) {
          pushSwap(steps, j, j + 1, 5, `${x} > ${y}，交换`);
          arr[j] = y;
          arr[j + 1] = x;
        }
      }
      pushMarkSorted(steps, n - 1 - i, 8, `第 ${i + 1} 轮结束，a[${n - 1 - i}]=${arr[n - 1 - i]} 已归位`);
    }
    if (n > 0) pushMarkSorted(steps, 0, 8, `a[0]=${arr[0]} 已归位`);
    pushFinish(steps, 10, '冒泡排序完成');
    return steps;
  }

  // ========== 选择排序 ==========
  function selection(): Step[] {
    currentCode.value = 'selection';
    const steps: Step[] = [];
    const n = state.bars.length;
    const arr = state.bars.map((b) => b.value);

    pushStart(steps, '选择排序：每轮选出最小值放到前面', 'selection');
    if (n === 0) {
      pushFinish(steps, 10, '选择排序完成');
      return steps;
    }

    for (let i = 0; i < n - 1; i++) {
      let min = i;
      steps.push({
        codeLine: 3,
        note: `第 ${i + 1} 轮，假定 a[${i}]=${arr[i]} 最小`,
        action: () => {
          clearTransient();
          if (state.bars[i]) state.bars[i].status = 'pivot';
          currentNote.value = `第 ${i + 1} 轮，假定 a[${i}]=${arr[i]} 最小`;
        },
      });

      for (let j = i + 1; j < n; j++) {
        const x = arr[j];
        const curMin = arr[min];
        pushCompare(steps, j, min, 5, `比较 a[${j}]=${x} 与当前最小 a[${min}]=${curMin}`);
        if (x < curMin) {
          const oldMin = min;
          min = j;
          steps.push({
            codeLine: 5,
            note: `发现更小值 a[${j}]=${x}，更新 min=${j}`,
            action: () => {
              clearCompareSwap();
              if (state.bars[oldMin] && state.bars[oldMin].status === 'pivot') {
                state.bars[oldMin].status = 'normal';
              }
              if (state.bars[j]) state.bars[j].status = 'pivot';
              currentNote.value = `发现更小值 a[${j}]=${x}，更新 min=${j}`;
            },
          });
        }
      }

      if (min !== i) {
        pushSwap(steps, i, min, 7, `把最小值 ${arr[min]} 换到 a[${i}]`);
        const tmp = arr[i];
        arr[i] = arr[min];
        arr[min] = tmp;
      }
      pushMarkSorted(steps, i, 8, `a[${i}]=${arr[i]} 已归位`);
    }

    pushMarkSorted(steps, n - 1, 8, `a[${n - 1}]=${arr[n - 1]} 已归位`);
    pushFinish(steps, 10, '选择排序完成');
    return steps;
  }

  // ========== 插入排序 ==========
  function insertion(): Step[] {
    currentCode.value = 'insertion';
    const steps: Step[] = [];
    const n = state.bars.length;
    const arr = state.bars.map((b) => b.value);

    pushStart(steps, '插入排序：把当前元素插入前面已有序的区间', 'insertion');
    if (n === 0) {
      pushFinish(steps, 11, '插入排序完成');
      return steps;
    }

    for (let i = 1; i < n; i++) {
      const key = arr[i];
      steps.push({
        codeLine: 3,
        note: `取出 a[${i}]=${key} 作为待插入元素`,
        action: () => {
          clearTransient();
          if (state.bars[i]) state.bars[i].status = 'pivot';
          currentNote.value = `取出 a[${i}]=${key} 作为待插入元素`;
        },
      });

      let j = i - 1;
      while (j >= 0 && arr[j] > key) {
        const cur = arr[j];
        const fromIdx = j;
        const toIdx = j + 1;
        pushCompare(steps, fromIdx, toIdx, 5, `比较 a[${fromIdx}]=${cur} 与 key=${key}`);
        steps.push({
          codeLine: 6,
          note: `a[${fromIdx}]=${cur} > ${key}，后移到 a[${toIdx}]`,
          action: () => {
            clearCompareSwap();
            const from = state.bars[fromIdx];
            const to = state.bars[toIdx];
            if (from && to) {
              to.value = from.value;
              to.status = 'swapping';
              from.status = 'comparing';
            }
            state.swaps++;
            currentNote.value = `a[${fromIdx}]=${cur} > key=${key}，后移到 a[${toIdx}]`;
          },
        });
        arr[j + 1] = arr[j];
        j--;
      }

      const pos = j + 1;
      if (pos !== i) {
        steps.push({
          codeLine: 9,
          note: `把 key=${key} 放入 a[${pos}]`,
          action: () => {
            clearTransient();
            const b = state.bars[pos];
            if (b) {
              b.value = key;
              b.status = 'comparing';
            }
            currentNote.value = `把 key=${key} 放入 a[${pos}]`;
          },
        });
      }
      arr[pos] = key;
    }

    pushFinish(steps, 11, '插入排序完成');
    return steps;
  }

  // ========== 快速排序 ==========
  function quick(): Step[] {
    currentCode.value = 'quick';
    const steps: Step[] = [];
    const n = state.bars.length;
    const arr = state.bars.map((b) => b.value);

    pushStart(steps, '快速排序：选枢轴，小于它的放左边，大于它的放右边', 'quick');
    if (n === 0) {
      pushFinish(steps, 14, '快速排序完成');
      return steps;
    }

    const partition = (low: number, high: number) => {
      if (low > high) return;
      if (low === high) {
        pushMarkSorted(steps, low, 2, `区间只剩 a[${low}]=${arr[low]}，已有序`);
        return;
      }

      const pivot = arr[high];
      steps.push({
        codeLine: 3,
        note: `以 a[${high}]=${pivot} 为枢轴`,
        action: () => {
          clearTransient();
          if (state.bars[high]) state.bars[high].status = 'pivot';
          currentNote.value = `以 a[${high}]=${pivot} 为枢轴`;
        },
      });

      let i = low;
      for (let j = low; j < high; j++) {
        const x = arr[j];
        pushCompare(steps, j, high, 5, `比较 a[${j}]=${x} 与枢轴 ${pivot}`, high);
        if (x < pivot) {
          if (i !== j) {
            pushSwap(steps, i, j, 6, `${x} < ${pivot}，换到左区 a[${i}]`, high);
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
          }
          i++;
        }
      }

      if (i !== high) {
        pushSwap(steps, i, high, 10, `枢轴 ${pivot} 换到 a[${i}]`, i);
        const tmp = arr[i];
        arr[i] = arr[high];
        arr[high] = tmp;
      }
      pushMarkSorted(steps, i, 11, `枢轴 ${pivot} 归位到 a[${i}]`);

      partition(low, i - 1);
      partition(i + 1, high);
    };

    partition(0, n - 1);
    pushFinish(steps, 14, '快速排序完成');
    return steps;
  }

  // ========== 堆排序 ==========
  function heap(): Step[] {
    currentCode.value = 'heap';
    const steps: Step[] = [];
    const n = state.bars.length;
    const arr = state.bars.map((b) => b.value);

    pushStart(steps, '堆排序：先建大根堆，再反复把堆顶换到末尾', 'heap');
    if (n === 0) {
      pushFinish(steps, 18, '堆排序完成');
      return steps;
    }

    const siftDown = (start: number, size: number) => {
      let i = start;
      while (2 * i + 1 < size) {
        let child = 2 * i + 1;
        if (child + 1 < size) {
          pushCompare(
            steps,
            child,
            child + 1,
            4,
            `比较左右孩子 a[${child}]=${arr[child]}、a[${child + 1}]=${arr[child + 1]}`
          );
          if (arr[child + 1] > arr[child]) child++;
        }
        const parent = arr[i];
        const childValue = arr[child];
        pushCompare(steps, i, child, 6, `比较父 a[${i}]=${parent} 与孩子 a[${child}]=${childValue}`);
        if (parent >= childValue) {
          steps.push({
            codeLine: 6,
            note: `a[${i}]=${parent} ≥ ${childValue}，满足大根堆，停止下沉`,
            action: () => {
              clearCompareSwap();
              currentNote.value = `a[${i}]=${parent} ≥ ${childValue}，满足大根堆，停止下沉`;
            },
          });
          break;
        }
        pushSwap(steps, i, child, 7, `a[${i}]=${parent} < ${childValue}，交换并继续下沉`);
        const tmp = arr[i];
        arr[i] = arr[child];
        arr[child] = tmp;
        i = child;
      }
    };

    // 建大根堆
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      steps.push({
        codeLine: 13,
        note: `从 a[${i}]=${arr[i]} 开始下沉，调整大根堆`,
        action: () => {
          clearCompareSwap();
          if (state.bars[i]) state.bars[i].status = 'pivot';
          currentNote.value = `从 a[${i}]=${arr[i]} 开始下沉，调整大根堆`;
        },
      });
      siftDown(i, n);
    }

    // 依次取出堆顶
    for (let end = n - 1; end > 0; end--) {
      pushSwap(steps, 0, end, 15, `堆顶 ${arr[0]} 与 a[${end}]=${arr[end]} 交换`);
      const tmp = arr[0];
      arr[0] = arr[end];
      arr[end] = tmp;
      pushMarkSorted(steps, end, 15, `最大值 ${arr[end]} 已归位到 a[${end}]`);
      if (end > 1) siftDown(0, end);
    }

    pushMarkSorted(steps, 0, 17, `a[0]=${arr[0]} 已归位`);
    pushFinish(steps, 17, '堆排序完成');
    return steps;
  }

  /** 按算法分发 */
  function run(algorithm: SortAlgorithm): Step[] {
    switch (algorithm) {
      case 'bubble':
        return bubble();
      case 'selection':
        return selection();
      case 'insertion':
        return insertion();
      case 'quick':
        return quick();
      default:
        return heap();
    }
  }

  return {
    state,
    currentCode,
    currentNote,
    quickBuild,
    buildPreset,
    randomData,
    clear,
    bubble,
    selection,
    insertion,
    quick,
    heap,
    run,
  };
}
