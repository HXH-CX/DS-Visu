/**
 * data/code-snippets-search.ts — 查找模块伪代码 + 预设数据
 * 行号从 1 开始，与 Step.codeLine 对应
 */
import type { CodeSnippet } from './code-snippets';

// ========== 顺序查找 ==========
export const SEARCH_SEQUENTIAL: CodeSnippet = {
  lines: [
    'int SeqSearch(int a[], int n, int key) {',        // 1
    '  for (int i = 0; i < n; i++) {',                  // 2  从头扫描
    '    if (a[i] == key)',                             // 3  逐个比较
    '      return i;',                                  // 4  查找成功
    '  }',                                              // 5
    '  return -1;',                                     // 6  查找失败
    '}',                                                // 7
  ],
  python: [
    'def seq_search(a, key):',                                     // 1
    '    for i in range(len(a)):',                                   // 2
    '        if a[i] == key:',                                       // 3
    '            return i',                                          // 4
    '    # 遍历结束',                                                // 5
    '    return -1',                                                 // 6
    '    # 函数结束',                                                // 7
  ],
};

// ========== 二分查找（有序表） ==========
export const SEARCH_BINARY: CodeSnippet = {
  lines: [
    'int BinarySearch(int a[], int n, int key) {',      // 1
    '  int low = 0, high = n - 1;',                      // 2  初始化区间
    '  while (low <= high) {',                           // 3
    '    int mid = (low + high) / 2;',                   // 4  取中间位置
    '    if (a[mid] == key) return mid;',                // 5  查找成功
    '    else if (a[mid] < key) low = mid + 1;',         // 6  去右半区
    '    else high = mid - 1;',                          // 7  去左半区
    '  }',                                               // 8
    '  return -1;',                                      // 9  查找失败
    '}',                                                 // 10
  ],
  python: [
    'def binary_search(a, key):',                                  // 1
    '    low = 0; high = len(a) - 1',                                // 2
    '    while low <= high:',                                        // 3
    '        mid = (low + high) // 2',                               // 4
    '        if a[mid] == key: return mid',                          // 5
    '        elif a[mid] < key: low = mid + 1',                      // 6
    '        else: high = mid - 1',                                  // 7
    '    # 区间为空则结束',                                          // 8
    '    return -1',                                                 // 9
    '    # 函数结束',                                                // 10
  ],
};

// ========== 二叉搜索树查找 ==========
export const BST_SEARCH: CodeSnippet = {
  lines: [
    'BSTNode* BSTSearch(BSTNode* T, int key) {',        // 1
    '  while (T != NULL) {',                             // 2
    '    if (key == T->data)',                           // 3  比较当前结点
    '      return T;',                                   // 4  查找成功
    '    else if (key < T->data) T = T->lchild;',        // 5  去左子树
    '    else T = T->rchild;',                           // 6  去右子树
    '  }',                                               // 7
    '  return NULL;',                                    // 8  查找失败
    '}',                                                 // 9
  ],
  python: [
    'def bst_search(T, key):',                                     // 1
    '    while T is not None:',                                     // 2
    '        if key == T.data:',                                    // 3
    '            return T',                                          // 4
    '        elif key < T.data: T = T.lchild',                       // 5
    '        else: T = T.rchild',                                    // 6
    '    # 遍历结束',                                                // 7
    '    return None',                                               // 8
    '    # 函数结束',                                                // 9
  ],
};

// ========== 哈希表查找（链地址法） ==========
export const HASH_SEARCH: CodeSnippet = {
  lines: [
    'Node* HashSearch(HashTable H, int key) {',         // 1
    '  int r = key % H.size;',                           // 2  计算哈希地址
    '  Node* p = H.buckets[r].first;',                   // 3  定位到桶
    '  while (p != NULL) {',                             // 4
    '    if (p->key == key)',                            // 5  比较链上结点
    '      return p;',                                   // 6  查找成功
    '    p = p->next;',                                  // 7  继续沿链
    '  }',                                               // 8
    '  return NULL;',                                    // 9  查找失败
    '}',                                                 // 10
  ],
  python: [
    'def hash_search(H, key):',                                    // 1
    '    r = key % H.size',                                          // 2
    '    p = H.buckets[r].first',                                    // 3
    '    while p is not None:',                                      // 4
    '        if p.key == key:',                                      // 5
    '            return p',                                          // 6
    '        p = p.next',                                            // 7
    '    # 遍历结束',                                                // 8
    '    return None',                                               // 9
    '    # 函数结束',                                                // 10
  ],
};

// ========== 预设数据 ==========
export interface SearchPreset {
  id: string;
  name: string;
  description: string;
  values: number[];
  target: number;
}

export const SEARCH_PRESETS: SearchPreset[] = [
  {
    id: 'sorted',
    name: '有序数组',
    description: '10 个升序整数，适合观察二分查找区间收缩',
    values: [7, 12, 19, 25, 31, 38, 44, 52, 60, 68],
    target: 38,
  },
  {
    id: 'unordered',
    name: '无序数组',
    description: '顺序查找可直接使用；切到二分会自动升序排序',
    values: [56, 24, 78, 12, 90, 35, 68, 47],
    target: 35,
  },
  {
    id: 'miss',
    name: '查找失败',
    description: '目标值不在数组中，观察完整比较与失败返回',
    values: [7, 12, 19, 25, 31, 38, 44, 52, 60, 68],
    target: 50,
  },
];

export const BST_PRESETS: SearchPreset[] = [
  {
    id: 'balanced',
    name: '平衡二叉搜索树',
    description: '按层交叉插入，左右子树高度接近',
    values: [50, 30, 70, 20, 40, 60, 80],
    target: 40,
  },
  {
    id: 'skewed',
    name: '右斜树',
    description: '按升序依次插入，退化为单支树',
    values: [10, 20, 30, 40, 50, 60, 70],
    target: 60,
  },
];

export interface HashPreset {
  id: string;
  name: string;
  description: string;
  keys: number[];
  target: number;
}

export const HASH_PRESETS: HashPreset[] = [
  {
    id: 'chain',
    name: '链地址法示例',
    description: '7 个桶，h(key) = key % 7，部分桶形成短链',
    keys: [12, 25, 37, 44, 58, 61, 73],
    target: 44,
  },
  {
    id: 'collision',
    name: '冲突较多',
    description: '5 个关键字落在同一个桶，观察沿链逐个比较',
    keys: [10, 17, 24, 31, 38],
    target: 31,
  },
];
