/**
 * useSearch.ts — 顺序查找 / 二分查找 / 二叉搜索树 / 哈希表
 *
 * 每种查找返回 Step[]，由 useAnimation 逐步播放：
 *   顺序查找：逐个比较，命中变绿，扫过的元素变灰
 *   二分查找：维护 low / high / mid，区间外的元素变灰
 *   二叉搜索树：沿比较路径深入，路径结点变黄，命中变绿
 *   哈希表：先算哈希地址定位桶，再沿链逐个比较
 *
 * 生成步骤时用局部变量模拟，action 中只改 reactive state。
 */
import { reactive, ref } from 'vue';
import type {
  SearchState,
  SearchCell,
  Step,
  SearchKind,
  SearchOpType,
  BstNode,
  HashBucket,
} from '@/types';
import {
  SEARCH_PRESETS,
  BST_PRESETS,
  HASH_PRESETS,
} from '@/data/code-snippets-search';

const HASH_BUCKET_COUNT = 7;

let cellSeq = 0;
let bstSeq = 0;

function nextCellId() {
  cellSeq++;
  return `sc-${Date.now()}-${cellSeq}`;
}
function nextBstId() {
  bstSeq++;
  return `bs-${Date.now()}-${bstSeq}`;
}

export function useSearch() {
  const state = reactive<SearchState>({
    kind: 'sequential',
    cells: [],
    target: null,
    foundIndex: null,
    low: -1,
    high: -1,
    mid: -1,
    comparisons: 0,
    bst: { rootId: null, nodes: {}, searchPath: [], foundId: null },
    hash: { buckets: [], found: null },
  });

  const currentCode = ref<SearchOpType>('sequential');
  const currentNote = ref<string>('');

  // ========== 状态重置 ==========
  function resetArrayVisuals() {
    for (const c of state.cells) c.status = 'normal';
    state.foundIndex = null;
    state.low = -1;
    state.high = -1;
    state.mid = -1;
    state.comparisons = 0;
  }

  function resetBstVisuals() {
    for (const id in state.bst.nodes) state.bst.nodes[id].status = 'normal';
    state.bst.searchPath = [];
    state.bst.foundId = null;
    state.comparisons = 0;
  }

  function resetHashVisuals() {
    for (const b of state.hash.buckets) {
      b.status = 'normal';
      for (const e of b.entries) e.status = 'normal';
    }
    state.hash.found = null;
    state.comparisons = 0;
  }

  function resetAllVisuals() {
    resetArrayVisuals();
    resetBstVisuals();
    resetHashVisuals();
  }

  // ========== 建数据 ==========
  function makeCells(values: number[]) {
    state.cells = values.map((v) => {
      const cell: SearchCell = { id: nextCellId(), value: v, status: 'normal' };
      return cell;
    });
  }

  function buildArrayPreset(presetId: string) {
    const preset = SEARCH_PRESETS.find((p) => p.id === presetId) ?? SEARCH_PRESETS[0];
    const values = state.kind === 'binary' ? [...preset.values].sort((a, b) => a - b) : preset.values;
    makeCells(values);
    state.target = preset.target;
    resetArrayVisuals();
    state.target = preset.target;
    currentCode.value = state.kind;
    currentNote.value = `已加载示例「${preset.name}」`;
  }

  function buildBst(values: number[]) {
    state.bst = { rootId: null, nodes: {}, searchPath: [], foundId: null };
    for (const v of values) insertBstValue(v);
  }

  function insertBstValue(value: number) {
    const node: BstNode = {
      id: nextBstId(),
      value,
      leftId: null,
      rightId: null,
      status: 'normal',
    };
    state.bst.nodes[node.id] = node;
    if (!state.bst.rootId) {
      state.bst.rootId = node.id;
      return;
    }
    let cur = state.bst.rootId;
    while (cur) {
      const c = state.bst.nodes[cur];
      if (value < c.value) {
        if (c.leftId) cur = c.leftId;
        else {
          c.leftId = node.id;
          return;
        }
      } else if (value > c.value) {
        if (c.rightId) cur = c.rightId;
        else {
          c.rightId = node.id;
          return;
        }
      } else {
        // 重复值不插入
        delete state.bst.nodes[node.id];
        return;
      }
    }
  }

  function buildBstPreset(presetId: string) {
    const preset = BST_PRESETS.find((p) => p.id === presetId) ?? BST_PRESETS[0];
    buildBst(preset.values);
    state.target = preset.target;
    resetBstVisuals();
    state.target = preset.target;
    currentCode.value = 'bst';
    currentNote.value = `已加载示例「${preset.name}」`;
  }

  function buildHash(keys: number[]) {
    const buckets: HashBucket[] = Array.from({ length: HASH_BUCKET_COUNT }, (_, i) => ({
      index: i,
      entries: [],
      status: 'normal',
    }));
    for (const key of keys) {
      const r = ((key % HASH_BUCKET_COUNT) + HASH_BUCKET_COUNT) % HASH_BUCKET_COUNT;
      if (buckets[r].entries.some((e) => e.key === key)) continue;
      buckets[r].entries.push({ key, status: 'normal' });
    }
    state.hash = { buckets, found: null };
  }

  function buildHashPreset(presetId: string) {
    const preset = HASH_PRESETS.find((p) => p.id === presetId) ?? HASH_PRESETS[0];
    buildHash(preset.keys);
    state.target = preset.target;
    resetHashVisuals();
    state.target = preset.target;
    currentCode.value = 'hash';
    currentNote.value = `已加载示例「${preset.name}」`;
  }

  function buildPreset(presetId: string) {
    if (state.kind === 'sequential' || state.kind === 'binary') buildArrayPreset(presetId);
    else if (state.kind === 'bst') buildBstPreset(presetId);
    else buildHashPreset(presetId);
  }

  function setKind(kind: SearchKind) {
    if (kind === state.kind) return;
    state.kind = kind;

    if (kind === 'sequential' || kind === 'binary') {
      if (state.cells.length === 0) {
        buildArrayPreset(SEARCH_PRESETS[0].id);
      } else {
        if (kind === 'binary') state.cells = [...state.cells].sort((a, b) => a.value - b.value);
        resetArrayVisuals();
      }
    } else if (kind === 'bst') {
      if (!state.bst.rootId) buildBstPreset(BST_PRESETS[0].id);
      else resetBstVisuals();
    } else {
      if (state.hash.buckets.length === 0) buildHashPreset(HASH_PRESETS[0].id);
      else resetHashVisuals();
    }

    currentCode.value = kind;
    currentNote.value = `已切换到${kindLabel(kind)}`;
  }

  function kindLabel(kind: SearchKind): string {
    const map: Record<SearchKind, string> = {
      sequential: '顺序查找',
      binary: '二分查找',
      bst: '二叉搜索树',
      hash: '哈希表',
    };
    return map[kind];
  }

  function setTarget(value: number) {
    state.target = value;
    resetAllVisuals();
    if (state.kind === 'sequential' || state.kind === 'binary') {
      currentCode.value = state.kind;
    }
    currentNote.value = `查找目标 key = ${value}`;
  }

  function randomData() {
    const unique = new Set<number>();
    const need = state.kind === 'bst' ? 7 : 8;
    while (unique.size < need) unique.add(Math.floor(Math.random() * 90) + 10);
    const values = [...unique];

    if (state.kind === 'sequential' || state.kind === 'binary') {
      const sorted = state.kind === 'binary' ? [...values].sort((a, b) => a - b) : values;
      makeCells(sorted);
      state.target = Math.random() < 0.7 ? sorted[Math.floor(Math.random() * sorted.length)] : Math.floor(Math.random() * 99) + 1;
      resetArrayVisuals();
      currentCode.value = state.kind;
      currentNote.value = '已随机生成数组';
      return;
    }

    if (state.kind === 'bst') {
      // 打乱插入顺序，得到随机形态的二叉搜索树
      const shuffled = [...values].sort(() => Math.random() - 0.5);
      buildBst(shuffled);
      state.target = Math.random() < 0.7 ? values[Math.floor(Math.random() * values.length)] : Math.floor(Math.random() * 99) + 1;
      resetBstVisuals();
      currentCode.value = 'bst';
      currentNote.value = '已随机生成二叉搜索树';
      return;
    }

    buildHash(values);
    state.target = Math.random() < 0.7 ? values[Math.floor(Math.random() * values.length)] : Math.floor(Math.random() * 99) + 1;
    resetHashVisuals();
    currentCode.value = 'hash';
    currentNote.value = '已随机生成哈希表数据';
  }

  function clear() {
    state.cells = [];
    state.target = null;
    state.bst = { rootId: null, nodes: {}, searchPath: [], foundId: null };
    state.hash = { buckets: [], found: null };
    resetAllVisuals();
    currentCode.value = 'init';
    currentNote.value = '';
  }

  // ========== 顺序查找 ==========
  function sequentialSearch(target: number): Step[] {
    currentCode.value = 'sequential';
    const steps: Step[] = [];

    steps.push({
      codeLine: 1,
      note: '从数组第一个元素开始顺序扫描',
      action: () => {
        resetArrayVisuals();
        currentNote.value = `准备顺序查找 key = ${target}`;
      },
    });

    if (state.cells.length === 0) {
      steps.push({
        codeLine: 6,
        note: '数组为空，查找失败',
        action: () => {
          state.foundIndex = -1;
          currentNote.value = '数组为空，查找失败';
        },
      });
      return steps;
    }

    let found = false;
    for (let i = 0; i < state.cells.length; i++) {
      const idx = i;
      const value = state.cells[i].value;

      steps.push({
        codeLine: 3,
        note: `比较 a[${idx}] = ${value} 与 key = ${target}`,
        action: () => {
          for (const c of state.cells) if (c.status === 'comparing') c.status = 'normal';
          const cell = state.cells[idx];
          if (cell) cell.status = 'comparing';
          state.comparisons++;
          currentNote.value = `比较 a[${idx}] = ${value} 与 key = ${target}`;
        },
      });

      if (value === target) {
        steps.push({
          codeLine: 4,
          note: `a[${idx}] = ${value} 等于 key，查找成功，返回下标 ${idx}`,
          action: () => {
            const cell = state.cells[idx];
            if (cell) cell.status = 'found';
            state.foundIndex = idx;
            currentNote.value = `查找成功：a[${idx}] = ${value}`;
          },
        });
        found = true;
        break;
      }

      steps.push({
        codeLine: 2,
        note: `a[${idx}] = ${value} ≠ key，继续向后扫描`,
        action: () => {
          const cell = state.cells[idx];
          if (cell) cell.status = 'excluded';
          currentNote.value = `a[${idx}] ≠ ${target}，继续向后扫描`;
        },
      });
    }

    if (!found) {
      steps.push({
        codeLine: 6,
        note: '扫描结束仍未找到，返回 -1',
        action: () => {
          state.foundIndex = -1;
          currentNote.value = `查找失败：数组中不存在 ${target}`;
        },
      });
    }
    return steps;
  }

  // ========== 二分查找 ==========
  function binarySearch(target: number): Step[] {
    currentCode.value = 'binary';
    const steps: Step[] = [];

    steps.push({
      codeLine: 2,
      note: '初始化查找区间 low = 0，high = n - 1',
      action: () => {
        resetArrayVisuals();
        currentNote.value = `准备二分查找 key = ${target}`;
      },
    });

    if (state.cells.length === 0) {
      steps.push({
        codeLine: 9,
        note: '数组为空，查找失败',
        action: () => {
          state.foundIndex = -1;
          currentNote.value = '数组为空，查找失败';
        },
      });
      return steps;
    }

    let low = 0;
    let high = state.cells.length - 1;
    let found = false;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const l = low;
      const h = high;
      const m = mid;
      const midValue = state.cells[mid].value;

      steps.push({
        codeLine: 4,
        note: `mid = (${l} + ${h}) / 2 = ${m}`,
        action: () => {
          state.low = l;
          state.high = h;
          state.mid = m;
          for (let k = 0; k < state.cells.length; k++) {
            state.cells[k].status = k < l || k > h ? 'excluded' : 'normal';
          }
          const cell = state.cells[m];
          if (cell) cell.status = 'comparing';
          currentNote.value = `区间 [${l}, ${h}]，mid = ${m}，a[mid] = ${midValue}`;
        },
      });

      steps.push({
        codeLine: 5,
        note: `比较 a[${m}] = ${midValue} 与 key = ${target}`,
        action: () => {
          state.comparisons++;
          const cell = state.cells[m];
          if (cell) cell.status = 'comparing';
          currentNote.value = `比较 a[${m}] = ${midValue} 与 key = ${target}`;
        },
      });

      if (midValue === target) {
        steps.push({
          codeLine: 5,
          note: `a[${m}] = ${midValue} 等于 key，查找成功`,
          action: () => {
            const cell = state.cells[m];
            if (cell) cell.status = 'found';
            state.foundIndex = m;
            currentNote.value = `查找成功：a[${m}] = ${midValue}`;
          },
        });
        found = true;
        break;
      }

      if (midValue < target) {
        steps.push({
          codeLine: 6,
          note: `a[${m}] = ${midValue} < key，目标在右半区，low = mid + 1`,
          action: () => {
            const cell = state.cells[m];
            if (cell) cell.status = 'excluded';
            state.low = m + 1;
            currentNote.value = `${midValue} < ${target}，舍弃左半区，low = ${m + 1}`;
          },
        });
        low = mid + 1;
      } else {
        steps.push({
          codeLine: 7,
          note: `a[${m}] = ${midValue} > key，目标在左半区，high = mid - 1`,
          action: () => {
            const cell = state.cells[m];
            if (cell) cell.status = 'excluded';
            state.high = m - 1;
            currentNote.value = `${midValue} > ${target}，舍弃右半区，high = ${m - 1}`;
          },
        });
        high = mid - 1;
      }
    }

    if (!found) {
      steps.push({
        codeLine: 9,
        note: '区间为空，查找失败，返回 -1',
        action: () => {
          state.foundIndex = -1;
          state.low = -1;
          state.high = -1;
          state.mid = -1;
          currentNote.value = `查找失败：数组中不存在 ${target}`;
        },
      });
    }
    return steps;
  }

  // ========== 二叉搜索树查找 ==========
  function bstSearch(target: number): Step[] {
    currentCode.value = 'bst';
    const steps: Step[] = [];

    steps.push({
      codeLine: 1,
      note: '从根结点开始，利用 BST 左小右大的性质查找',
      action: () => {
        resetBstVisuals();
        currentNote.value = `准备在二叉搜索树中查找 key = ${target}`;
      },
    });

    if (!state.bst.rootId) {
      steps.push({
        codeLine: 8,
        note: '树为空，查找失败',
        action: () => {
          state.bst.foundId = null;
          currentNote.value = '树为空，查找失败';
        },
      });
      return steps;
    }

    let cur: string | null = state.bst.rootId;
    let found = false;

    while (cur) {
      const id: string = cur;
      const node: BstNode = state.bst.nodes[id];
      const value = node.value;

      steps.push({
        codeLine: 3,
        note: `比较 key = ${target} 与结点 ${value}`,
        action: () => {
          const n = state.bst.nodes[id];
          if (n) n.status = 'visiting';
          state.bst.searchPath.push(value);
          state.comparisons++;
          currentNote.value = `比较 key = ${target} 与结点 ${value}`;
        },
      });

      if (value === target) {
        steps.push({
          codeLine: 4,
          note: `结点 ${value} 等于 key，查找成功`,
          action: () => {
            const n = state.bst.nodes[id];
            if (n) n.status = 'found';
            state.bst.foundId = id;
            currentNote.value = `查找成功：命中结点 ${value}`;
          },
        });
        found = true;
        break;
      }

      if (target < value) {
        steps.push({
          codeLine: 5,
          note: `key = ${target} < ${value}，进入左子树`,
          action: () => {
            currentNote.value = `${target} < ${value}，进入左子树`;
          },
        });
        cur = node.leftId;
      } else {
        steps.push({
          codeLine: 6,
          note: `key = ${target} > ${value}，进入右子树`,
          action: () => {
            currentNote.value = `${target} > ${value}，进入右子树`;
          },
        });
        cur = node.rightId;
      }
    }

    if (!found) {
      steps.push({
        codeLine: 8,
        note: '子树为空，查找失败，返回 NULL',
        action: () => {
          state.bst.foundId = null;
          currentNote.value = `查找失败：树中不存在 ${target}`;
        },
      });
    }
    return steps;
  }

  // ========== 哈希表查找 ==========
  function hashSearch(target: number): Step[] {
    currentCode.value = 'hash';
    const steps: Step[] = [];
    const n = state.hash.buckets.length;

    steps.push({
      codeLine: 1,
      note: '准备在哈希表中查找，采用链地址法处理冲突',
      action: () => {
        resetHashVisuals();
        currentNote.value = `准备查找 key = ${target}`;
      },
    });

    if (n === 0) {
      steps.push({
        codeLine: 9,
        note: '哈希表为空，查找失败',
        action: () => {
          state.hash.found = false;
          currentNote.value = '哈希表为空，查找失败';
        },
      });
      return steps;
    }

    const r = ((target % n) + n) % n;

    steps.push({
      codeLine: 2,
      note: `计算哈希地址 h(${target}) = ${target} % ${n} = ${r}`,
      action: () => {
        currentNote.value = `计算哈希地址 h(${target}) = ${target} % ${n} = ${r}`;
      },
    });

    steps.push({
      codeLine: 3,
      note: `定位到第 ${r} 号桶，沿链开始比较`,
      action: () => {
        const b = state.hash.buckets[r];
        if (b) b.status = 'comparing';
        currentNote.value = `定位到第 ${r} 号桶`;
      },
    });

    const entries = state.hash.buckets[r].entries;
    if (entries.length === 0) {
      steps.push({
        codeLine: 9,
        note: `第 ${r} 号桶为空，查找失败`,
        action: () => {
          state.hash.found = false;
          currentNote.value = `第 ${r} 号桶为空，查找失败`;
        },
      });
      return steps;
    }

    let found = false;
    for (let i = 0; i < entries.length; i++) {
      const idx = i;
      const key = entries[i].key;

      steps.push({
        codeLine: 5,
        note: `比较链上第 ${idx + 1} 个结点 ${key} 与 key = ${target}`,
        action: () => {
          const b = state.hash.buckets[r];
          if (!b) return;
          const e = b.entries[idx];
          if (e) e.status = 'comparing';
          if (b.status !== 'found') b.status = 'comparing';
          state.comparisons++;
          currentNote.value = `比较链上结点 ${key} 与 key = ${target}`;
        },
      });

      if (key === target) {
        steps.push({
          codeLine: 6,
          note: `结点 ${key} 等于 key，查找成功`,
          action: () => {
            const b = state.hash.buckets[r];
            if (!b) return;
            const e = b.entries[idx];
            if (e) e.status = 'found';
            b.status = 'found';
            state.hash.found = true;
            currentNote.value = `查找成功：命中关键字 ${key}`;
          },
        });
        found = true;
        break;
      }

      steps.push({
        codeLine: 7,
        note: `结点 ${key} ≠ ${target}，沿链继续`,
        action: () => {
          const b = state.hash.buckets[r];
          const e = b?.entries[idx];
          if (e) e.status = 'excluded';
          if (b && b.status !== 'found') b.status = 'comparing';
          currentNote.value = `${key} ≠ ${target}，继续沿链查找`;
        },
      });
    }

    if (!found) {
      steps.push({
        codeLine: 9,
        note: '链扫描结束仍未命中，查找失败',
        action: () => {
          state.hash.found = false;
          currentNote.value = `查找失败：哈希表中不存在 ${target}`;
        },
      });
    }
    return steps;
  }

  function run(): Step[] {
    const target = state.target;
    if (target === null) {
      currentCode.value = 'init';
      return [
        {
          codeLine: 1,
          note: '请先设置查找目标',
          action: () => {
            currentNote.value = '请先设置查找目标';
          },
        },
      ];
    }
    switch (state.kind) {
      case 'binary':
        return binarySearch(target);
      case 'bst':
        return bstSearch(target);
      case 'hash':
        return hashSearch(target);
      default:
        return sequentialSearch(target);
    }
  }

  return {
    state,
    currentCode,
    currentNote,
    buildPreset,
    setKind,
    setTarget,
    randomData,
    clear,
    run,
    sequentialSearch,
    binarySearch,
    bstSearch,
    hashSearch,
  };
}
