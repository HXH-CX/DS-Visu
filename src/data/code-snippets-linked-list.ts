/**
 * data/code-snippets-linked-list.ts — C 语言伪代码（单链表，带头结点）
 */

export interface CodeSnippet {
  lines: string[];
  /** Python 版本：行数与 lines 严格保持一致，便于复用 Step.codeLine 高亮 */
  python?: string[];
}

// ========== 链表初始化（带头结点） ==========
export const LL_INIT: CodeSnippet = {
  lines: [
    'Status InitList(LinkList &L) {',                                 // 1
    '  L = (LNode*)malloc(sizeof(LNode));',                          // 2  分配头结点
    '  if (L == NULL) return OVERFLOW;',                              // 3
    '  L->next = NULL;',                                              // 4  头结点 next 置空
    '  return OK;',                                                   // 5
    '}',                                                              // 6
  ],
  python: [
    'def init_list():',                                             // 1
    '    L = LNode()                    # 分配头结点',              // 2
    '    if L is None: return OVERFLOW',                             // 3
    '    L.next = None',                                             // 4
    '    return OK',                                                 // 5
    '    # 函数结束',                                                // 6
  ],
};

// ========== 链表插入（带头结点，后插法找前驱） ==========
// ListInsert(L, i, e) — 在第 i 个位置插入（1-based）
export const LL_INSERT: CodeSnippet = {
  lines: [
    'Status ListInsert(LinkList &L, int i, ElemType e) {',            // 1
    '  LNode *p = L; int j = 0;',                                     // 2  p 从头结点开始
    '  while (p != NULL && j < i - 1) {',                             // 3  找第 i-1 个位置
    '    p = p->next; j++;',                                          // 4
    '  }',                                                            // 5
    '  if (p == NULL || j > i - 1) return ERROR;',                    // 6  位置不合法
    '  LNode *s = (LNode*)malloc(sizeof(LNode));',                    // 7  创建新节点
    '  s->data = e;',                                                 // 8  填入值
    '  s->next = p->next;',                                           // 9  新节点指向 p 的后一个
    '  p->next = s;',                                                 // 10 p 指向新节点
    '  return OK;',                                                   // 11
    '}',                                                              // 12
  ],
  python: [
    'def list_insert(L, i, e):',                                   // 1
    '    p = L; j = 0',                                             // 2
    '    while p and j < i - 1:',                                   // 3
    '        p = p.next; j += 1',                                   // 4
    '    # 寻找前驱结束',                                           // 5
    '    if p is None or j > i - 1: return ERROR',                   // 6
    '    s = LNode()',                                              // 7
    '    s.data = e',                                               // 8
    '    s.next = p.next',                                          // 9
    '    p.next = s',                                               // 10
    '    return OK',                                                // 11
    '    # 函数结束',                                               // 12
  ],
};

// ========== 链表删除（带头结点） ==========
export const LL_REMOVE: CodeSnippet = {
  lines: [
    'Status ListDelete(LinkList &L, int i, ElemType &e) {',           // 1
    '  LNode *p = L; int j = 0;',                                     // 2
    '  while (p->next != NULL && j < i - 1) {',                       // 3  找第 i-1 个位置
    '    p = p->next; j++;',                                          // 4
    '  }',                                                            // 5
    '  if (p->next == NULL || j > i - 1) return ERROR;',              // 6
    '  LNode *q = p->next;',                                          // 7  q 指向待删节点
    '  p->next = q->next;',                                           // 8  绕过 q
    '  e = q->data;',                                                 // 9  取出值
    '  free(q);',                                                     // 10 释放内存
    '  return OK;',                                                   // 11
    '}',                                                              // 12
  ],
  python: [
    'def list_delete(L, i):',                                     // 1
    '    p = L; j = 0',                                            // 2
    '    while p.next and j < i - 1:',                             // 3
    '        p = p.next; j += 1',                                  // 4
    '    # 寻找前驱结束',                                          // 5
    '    if p.next is None or j > i - 1: return ERROR',            // 6
    '    q = p.next',                                              // 7
    '    p.next = q.next',                                         // 8
    '    e = q.data',                                              // 9
    '    del q',                                                   // 10
    '    return OK, e',                                            // 11
    '    # 函数结束',                                              // 12
  ],
};

// ========== 链表查找 ==========
export const LL_FIND: CodeSnippet = {
  lines: [
    'LNode* LocateElem(LinkList L, ElemType e) {',                    // 1
    '  LNode *p = L->next;',                                          // 2  从第一个数据节点开始
    '  while (p != NULL && p->data != e) {',                           // 3  遍历 + 比较
    '    p = p->next;',                                                // 4
    '  }',                                                            // 5
    '  return p;',                                                     // 6  返回指针（或 NULL）
    '}',                                                              // 7
  ],
  python: [
    'def locate_elem(L, e):',                                     // 1
    '    p = L.next',                                             // 2
    '    while p and p.data != e:',                               // 3
    '        p = p.next',                                         // 4
    '    # 遍历结束',                                             // 5
    '    return p',                                               // 6
    '    # 函数结束',                                             // 7
  ],
};

// ========== 链表预设场景 ==========
export interface PresetScene {
  id: string;
  name: string;
  description: string;
  operations: Array<{
    type: 'insert' | 'remove' | 'find';
    index?: number;
    value?: number | string;
    findValue?: number | string;
  }>;
}

export const LL_PRESET_SCENES: PresetScene[] = [
  {
    id: 'head-insert',
    name: '头插法创建 + 头删',
    description: '依次头插 3,7,1,5 → 删除头节点 → 再头插 99',
    operations: [
      { type: 'insert', index: 0, value: 3 },
      { type: 'insert', index: 0, value: 7 },
      { type: 'insert', index: 0, value: 1 },
      { type: 'insert', index: 0, value: 5 },
      { type: 'remove', index: 0 },
      { type: 'insert', index: 0, value: 99 },
    ],
  },
  {
    id: 'tail-insert',
    name: '尾插法 + 中间操作',
    description: '依次尾插 A,B,C,D → 位置 1 插 X → 删除尾部 → 查找 B',
    operations: [
      { type: 'insert', value: 'A' },
      { type: 'insert', value: 'B' },
      { type: 'insert', value: 'C' },
      { type: 'insert', value: 'D' },
      { type: 'insert', index: 1, value: 'X' },
      { type: 'remove', index: 4 },
      { type: 'find', findValue: 'B' },
    ],
  },
];
