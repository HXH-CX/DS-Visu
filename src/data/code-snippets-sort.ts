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
