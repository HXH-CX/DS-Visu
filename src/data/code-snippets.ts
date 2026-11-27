/**
 * data/code-snippets.ts — C 语言伪代码（顺序表）
 * 所有行从 1 开始编号，与 Step.codeLine 对应
 */

export interface CodeSnippet {
  lines: string[];
  /** Python 版本：行数与 lines 严格保持一致，便于复用 Step.codeLine 高亮 */
  python?: string[];
}

// ========== 顺序表 - 插入 ==========
export const SEQ_INSERT: CodeSnippet = {
  lines: [
    'Status ListInsert(SqList &L, int i, ElemType e) {',          // 1
    '  if (L.length >= L.maxSize) return OVERFLOW;',                // 2  检查容量
    '  if (i < 1 || i > L.length + 1) return ERROR;',               // 3  检查位置
    '  for (int j = L.length; j >= i; j--) {',                      // 4  从后往前遍历
    '    L.data[j] = L.data[j - 1];',                               // 5  后移元素
    '  }',                                                          // 6
    '  L.data[i - 1] = e;',                                         // 7  填入新元素
    '  L.length++;',                                                 // 8  长度 +1
    '  return OK;',                                                  // 9
    '}',                                                             // 10
  ],
  python: [
    'def list_insert(L, i, e):                       # i 为 1 起始位序', // 1
    '    if L.length >= L.max_size: return OVERFLOW',                     // 2
    '    if i < 1 or i > L.length + 1: return ERROR',                     // 3
    '    for j in range(L.length, i - 1, -1):',                           // 4
    '        L.data[j] = L.data[j - 1]',                                  // 5
    '    # 后移结束',                                                     // 6
    '    L.data[i - 1] = e',                                              // 7
    '    L.length += 1',                                                  // 8
    '    return OK',                                                      // 9
    '    # 函数结束',                                                     // 10
  ],
};

// ========== 顺序表 - 删除 ==========
export const SEQ_REMOVE: CodeSnippet = {
  lines: [
    'Status ListDelete(SqList &L, int i, ElemType &e) {',          // 1
    '  if (L.length == 0) return ERROR;',                           // 2  检查空表
    '  if (i < 1 || i > L.length) return ERROR;',                   // 3  检查位置
    '  e = L.data[i - 1];',                                          // 4  取出待删元素
    '  for (int j = i; j < L.length; j++) {',                        // 5  从前往后遍历
    '    L.data[j - 1] = L.data[j];',                                // 6  前移元素
    '  }',                                                           // 7
    '  L.length--;',                                                 // 8  长度 -1
    '  return OK;',                                                  // 9
    '}',                                                             // 10
  ],
  python: [
    'def list_delete(L, i):',                                          // 1
    '    if L.length == 0: return ERROR',                               // 2
    '    if i < 1 or i > L.length: return ERROR',                       // 3
    '    e = L.data[i - 1]',                                            // 4
    '    for j in range(i, L.length):',                                 // 5
    '        L.data[j - 1] = L.data[j]',                                // 6
    '    # 前移结束',                                                   // 7
    '    L.length -= 1',                                                // 8
    '    return OK, e',                                                 // 9
    '    # 函数结束',                                                   // 10
  ],
};

// ========== 顺序表 - 查找 ==========
export const SEQ_FIND: CodeSnippet = {
  lines: [
    'int LocateElem(SqList L, ElemType e) {',                       // 1
    '  for (int i = 0; i < L.length; i++) {',                        // 2  遍历
    '    if (L.data[i] == e) {',                                     // 3  找到匹配
    '      return i + 1;',                                           // 4  返回位序
    '    }',                                                         // 5
    '  }',                                                           // 6
    '  return 0;',                                                   // 7  未找到
    '}',                                                             // 8
  ],
  python: [
    'def locate_elem(L, e):',                                          // 1
    '    for i in range(L.length):',                                    // 2
    '        if L.data[i] == e:',                                       // 3
    '            return i + 1',                                         // 4
    '        # if 结束',                                                 // 5
    '    # 遍历结束',                                                   // 6
    '    return 0',                                                     // 7
    '    # 函数结束',                                                   // 8
  ],
};

// ========== 顺序表 - 修改 ==========
export const SEQ_UPDATE: CodeSnippet = {
  lines: [
    'Status ListUpdate(SqList &L, int i, ElemType e) {',           // 1
    '  if (i < 1 || i > L.length) return ERROR;',                   // 2  检查位置
    '  L.data[i - 1] = e;',                                          // 3  直接赋值
    '  return OK;',                                                  // 4
    '}',                                                             // 5
  ],
  python: [
    'def list_update(L, i, e):',                                       // 1
    '    if i < 1 or i > L.length: return ERROR',                      // 2
    '    L.data[i - 1] = e',                                            // 3
    '    return OK',                                                    // 4
    '    # 函数结束',                                                   // 5
  ],
};

// ========== 顺序表 - 初始化 ==========
export const SEQ_INIT: CodeSnippet = {
  lines: [
    'Status InitList(SqList &L) {',                                  // 1
    '  L.data = (ElemType*)malloc(sizeof(ElemType) * MAXSIZE);',     // 2  分配内存
    '  L.length = 0;',                                               // 3  长度置 0
    '  L.maxSize = MAXSIZE;',                                        // 4  容量设置
    '  return OK;',                                                  // 5
    '}',                                                             // 6
  ],
  python: [
    'def init_list():',                                                // 1
    '    data = [None] * MAXSIZE',                                      // 2
    '    length = 0',                                                   // 3
    '    max_size = MAXSIZE',                                           // 4
    '    return OK',                                                    // 5
    '    # 函数结束',                                                   // 6
  ],
};

// ========== 预设演示场景 ==========
export interface PresetScene {
  id: string;
  name: string;
  description: string;
  operations: Array<{
    type: 'insert' | 'remove' | 'update' | 'find';
    index?: number;
    value?: number | string;
    findValue?: number | string;
  }>;
}

export const SEQ_PRESET_SCENES: PresetScene[] = [
  {
    id: 'basic',
    name: '基础操作演示',
    description: '创建 → 插入 5 个元素 → 在中间插入 → 删除 → 查找',
    operations: [
      { type: 'insert', value: 10 },
      { type: 'insert', value: 20 },
      { type: 'insert', value: 30 },
      { type: 'insert', value: 40 },
      { type: 'insert', value: 50 },
      { type: 'insert', index: 2, value: 99 },
      { type: 'remove', index: 0 },
      { type: 'find', findValue: 30 },
    ],
  },
  {
    id: 'head-tail',
    name: '头插与尾删',
    description: '尾插法建表 → 头插新元素 → 删除尾部 → 再删除头部',
    operations: [
      { type: 'insert', value: 'A' },
      { type: 'insert', value: 'B' },
      { type: 'insert', value: 'C' },
      { type: 'insert', value: 'D' },
      { type: 'insert', index: 0, value: 'HEAD' },
      { type: 'remove', index: 4 },
      { type: 'remove', index: 0 },
    ],
  },
];
