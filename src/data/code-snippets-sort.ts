/**
 * data/code-snippets-sort.ts — C 语言伪代码（5 种排序）+ 示例数据
 * 行号从 1 开始，与 Step.codeLine 对应
 */
import type { CodeSnippet } from './code-snippets';

// ========== 冒泡排序 ==========
export const SORT_BUBBLE: CodeSnippet = {
  lines: [
    'void BubbleSort(int a[], int n) {',                // 1
    '  for (int i = 0; i < n - 1; i++) {',                // 2
    '    for (int j = 0; j < n - 1 - i; j++) {',          // 3
    '      if (a[j] > a[j + 1]) {',                       // 4  相邻比较
    '        swap(a[j], a[j + 1]);',                      // 5  逆序则交换
    '      }',                                            // 6
    '    }',                                              // 7
    '    // a[n-1-i] 已归位',                             // 8
    '  }',                                                // 9
    '}',                                                  // 10
  ],
  python: [
    'def bubble_sort(a):',                                         // 1
    '    for i in range(len(a) - 1):',                              // 2
    '        for j in range(len(a) - 1 - i):',                      // 3
    '            if a[j] > a[j + 1]:',                              // 4
    '                a[j], a[j + 1] = a[j + 1], a[j]',              // 5
    '            # if 结束',                                         // 6
    '        # 内层结束',                                            // 7
    '        # a[n-1-i] 已归位',                                     // 8
    '    # 外层结束',                                                // 9
    '    # 函数结束',                                                // 10
  ],
};

// ========== 选择排序 ==========
export const SORT_SELECTION: CodeSnippet = {
  lines: [
    'void SelectionSort(int a[], int n) {',              // 1
    '  for (int i = 0; i < n - 1; i++) {',                // 2
    '    int min = i;',                                    // 3  假定最小值下标
    '    for (int j = i + 1; j < n; j++) {',               // 4
    '      if (a[j] < a[min]) min = j;',                   // 5  找到更小值
    '    }',                                               // 6
    '    if (min != i) swap(a[i], a[min]);',               // 7  换到第 i 位
    '    // a[i] 已归位',                                  // 8
    '  }',                                                 // 9
    '}',                                                   // 10
  ],
  python: [
    'def selection_sort(a):',                                      // 1
    '    for i in range(len(a) - 1):',                              // 2
    '        min_idx = i',                                          // 3
    '        for j in range(i + 1, len(a)):',                       // 4
    '            if a[j] < a[min_idx]: min_idx = j',                // 5
    '        # 内层结束',                                            // 6
    '        if min_idx != i: a[i], a[min_idx] = a[min_idx], a[i]', // 7
    '        # a[i] 已归位',                                         // 8
    '    # 外层结束',                                                // 9
    '    # 函数结束',                                                // 10
  ],
};

// ========== 插入排序 ==========
export const SORT_INSERTION: CodeSnippet = {
  lines: [
    'void InsertionSort(int a[], int n) {',              // 1
    '  for (int i = 1; i < n; i++) {',                     // 2
    '    int key = a[i];',                                 // 3  取出待插入元素
    '    int j = i - 1;',                                  // 4
    '    while (j >= 0 && a[j] > key) {',                  // 5  向前比较
    '      a[j + 1] = a[j];',                              // 6  后移
    '      j--;',                                          // 7
    '    }',                                               // 8
    '    a[j + 1] = key;',                                 // 9  放入正确位置
    '  }',                                                 // 10
    '}',                                                   // 11
  ],
  python: [
    'def insertion_sort(a):',                                      // 1
    '    for i in range(1, len(a)):',                               // 2
    '        key = a[i]',                                           // 3
    '        j = i - 1',                                            // 4
    '        while j >= 0 and a[j] > key:',                         // 5
    '            a[j + 1] = a[j]',                                  // 6
    '            j -= 1',                                           // 7
    '        # while 结束',                                          // 8
    '        a[j + 1] = key',                                       // 9
    '    # 外层结束',                                                // 10
    '    # 函数结束',                                                // 11
  ],
};

// ========== 快速排序（Lomuto 划分） ==========
export const SORT_QUICK: CodeSnippet = {
  lines: [
    'void QuickSort(int a[], int low, int high) {',      // 1
    '  if (low >= high) return;',                          // 2  区间为空或单元素
    '  int pivot = a[high], i = low;',                     // 3  取枢轴
    '  for (int j = low; j < high; j++) {',                // 4
    '    if (a[j] < pivot) {',                             // 5  小于枢轴
    '      swap(a[i], a[j]);',                             // 6  换到左区
    '      i++;',                                          // 7
    '    }',                                               // 8
    '  }',                                                 // 9
    '  swap(a[i], a[high]);',                              // 10 枢轴归位
    '  // a[i] = pivot，已归位',                           // 11
    '  QuickSort(a, low, i - 1);',                         // 12
    '  QuickSort(a, i + 1, high);',                        // 13
    '}',                                                   // 14
  ],
  python: [
    'def quick_sort(a, low, high):',                               // 1
    '    if low >= high: return',                                   // 2
    '    pivot = a[high]; i = low',                                 // 3
    '    for j in range(low, high):',                               // 4
    '        if a[j] < pivot:',                                     // 5
    '            a[i], a[j] = a[j], a[i]',                          // 6
    '            i += 1',                                           // 7
    '        # if 结束',                                             // 8
    '    # 遍历结束',                                                // 9
    '    a[i], a[high] = a[high], a[i]',                            // 10
    '    # 枢轴已归位',                                              // 11
    '    quick_sort(a, low, i - 1)',                                // 12
    '    quick_sort(a, i + 1, high)',                               // 13
    '    # 函数结束',                                                // 14
  ],
};

// ========== 堆排序 ==========
export const SORT_HEAP: CodeSnippet = {
  lines: [
    'void SiftDown(int a[], int i, int n) {',            // 1
    '  while (2 * i + 1 < n) {',                          // 2
    '    int child = 2 * i + 1;',                          // 3  左孩子
    '    if (child + 1 < n && a[child + 1] > a[child])',   // 4  选较大孩子
    '      child++;',                                      // 5
    '    if (a[i] >= a[child]) break;',                    // 6  满足大根堆
    '    swap(a[i], a[child]);',                           // 7  下沉
    '    i = child;',                                      // 8
    '  }',                                                 // 9
    '}',                                                   // 10
    '',                                                    // 11
    'void HeapSort(int a[], int n) {',                     // 12
    '  for (int i = n / 2 - 1; i >= 0; i--) SiftDown(a, i, n);', // 13 建堆
    '  for (int i = n - 1; i > 0; i--) {',                  // 14
    '    swap(a[0], a[i]);',                               // 15 堆顶换到末尾
    '    SiftDown(a, 0, i);',                              // 16 恢复大根堆
    '  }',                                                 // 17
    '}',                                                   // 18
  ],
  python: [
    'def sift_down(a, i, n):',                                     // 1
    '    while 2 * i + 1 < n:',                                     // 2
    '        child = 2 * i + 1',                                    // 3
    '        if child + 1 < n and a[child + 1] > a[child]:',        // 4
    '            child += 1',                                       // 5
    '        if a[i] >= a[child]: break',                           // 6
    '        a[i], a[child] = a[child], a[i]',                      // 7
    '        i = child',                                            // 8
    '    # while 结束',                                              // 9
    '    # sift_down 结束',                                          // 10
    '',                                                             // 11
    'def heap_sort(a):',                                            // 12
    '    for i in range(len(a) // 2 - 1, -1, -1): sift_down(a, i, len(a))', // 13
    '    for i in range(len(a) - 1, 0, -1):',                       // 14
    '        a[0], a[i] = a[i], a[0]',                              // 15
    '        sift_down(a, 0, i)',                                   // 16
    '    # 外层结束',                                                // 17
    '    # 函数结束',                                                // 18
  ],
};

// ========== 示例数据 ==========
export interface SortPreset {
  id: string;
  name: string;
  description: string;
  values: number[];
}

export const SORT_PRESETS: SortPreset[] = [
  {
    id: 'sample',
    name: '示例数据',
    description: '8 个乱序数字，适合快速观察完整排序过程',
    values: [56, 24, 78, 12, 90, 35, 68, 47],
  },
  {
    id: 'reverse',
    name: '逆序数据',
    description: '完全逆序，冒泡 / 插入的交换次数最多',
    values: [90, 78, 68, 56, 47, 35, 24, 12],
  },
  {
    id: 'nearly',
    name: '近乎有序',
    description: '只有少量逆序，适合观察不同算法的效率差异',
    values: [12, 24, 35, 47, 56, 68, 90, 78],
  },
];
