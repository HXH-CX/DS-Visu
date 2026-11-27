/**
 * data/code-snippets-stack.ts — C 语言伪代码（栈）
 * 行号从 1 开始，与 Step.codeLine 对应
 */
import type { CodeSnippet } from './code-snippets';

// ========== 顺序栈 ==========
export const STACK_SEQ_PUSH: CodeSnippet = {
  lines: [
    'Status Push(SqStack &S, ElemType e) {',          // 1
    '  if (S.top == MAXSIZE - 1) return OVERFLOW;',    // 2  检查栈满
    '  S.top++;',                                      // 3  栈顶上移
    '  S.data[S.top] = e;',                            // 4  写入新栈顶
    '  return OK;',                                    // 5
    '}',                                               // 6
  ],
  python: [
    'def push(S, e):',                                             // 1
    '    if S.top == MAXSIZE - 1: return OVERFLOW',                 // 2
    '    S.top += 1',                                               // 3
    '    S.data[S.top] = e',                                        // 4
    '    return OK',                                                // 5
    '    # 函数结束',                                               // 6
  ],
};

export const STACK_SEQ_POP: CodeSnippet = {
  lines: [
    'Status Pop(SqStack &S, ElemType &e) {',          // 1
    '  if (S.top == -1) return ERROR;',                // 2  检查空栈
    '  e = S.data[S.top];',                            // 3  取出栈顶
    '  S.top--;',                                      // 4  栈顶下移
    '  return OK;',                                    // 5
    '}',                                               // 6
  ],
  python: [
    'def pop(S):',                                                 // 1
    '    if S.top == -1: return ERROR',                             // 2
    '    e = S.data[S.top]',                                        // 3
    '    S.top -= 1',                                               // 4
    '    return OK, e',                                             // 5
    '    # 函数结束',                                               // 6
  ],
};

export const STACK_SEQ_PEEK: CodeSnippet = {
  lines: [
    'Status GetTop(SqStack S, ElemType &e) {',        // 1
    '  if (S.top == -1) return ERROR;',                // 2  检查空栈
    '  e = S.data[S.top];',                            // 3  读取栈顶
    '  return OK;',                                    // 4
    '}',                                               // 5
  ],
  python: [
    'def get_top(S):',                                             // 1
    '    if S.top == -1: return ERROR',                             // 2
    '    e = S.data[S.top]',                                        // 3
    '    return OK, e',                                             // 4
    '    # 函数结束',                                               // 5
  ],
};

export const STACK_SEQ_INIT: CodeSnippet = {
  lines: [
    'Status InitStack(SqStack &S) {',                 // 1
    '  S.top = -1;',                                   // 2  置空栈
    '  return OK;',                                    // 3
    '}',                                               // 4
  ],
  python: [
    'def init_stack(S):',                                          // 1
    '    S.top = -1',                                               // 2
    '    return OK',                                                // 3
    '    # 函数结束',                                               // 4
  ],
};

// ========== 链栈 ==========
export const STACK_LINK_PUSH: CodeSnippet = {
  lines: [
    'Status Push(LinkStack &S, ElemType e) {',                    // 1
    '  StackNode *s = (StackNode*)malloc(sizeof(StackNode));',    // 2  申请节点
    '  if (!s) return OVERFLOW;',                                  // 3  检查分配
    '  s->data = e;',                                              // 4  写入数据
    '  s->next = S;',                                              // 5  指向原栈顶
    '  S = s;',                                                    // 6  成为新栈顶
    '  return OK;',                                                // 7
    '}',                                                           // 8
  ],
  python: [
    'def push(S, e):',                                             // 1
    '    s = StackNode()',                                          // 2
    '    if s is None: return OVERFLOW',                            // 3
    '    s.data = e',                                               // 4
    '    s.next = S',                                               // 5
    '    S = s',                                                    // 6
    '    return OK',                                                // 7
    '    # 函数结束',                                               // 8
  ],
};

export const STACK_LINK_POP: CodeSnippet = {
  lines: [
    'Status Pop(LinkStack &S, ElemType &e) {',        // 1
    '  if (S == NULL) return ERROR;',                  // 2  检查空栈
    '  e = S->data;',                                  // 3  取出栈顶
    '  StackNode *p = S;',                             // 4  暂存栈顶
    '  S = S->next;',                                  // 5  栈顶下移
    '  free(p);',                                      // 6  释放原栈顶
    '  return OK;',                                    // 7
    '}',                                               // 8
  ],
  python: [
    'def pop(S):',                                                 // 1
    '    if S is None: return ERROR',                               // 2
    '    e = S.data',                                               // 3
    '    p = S',                                                    // 4
    '    S = S.next',                                               // 5
    '    del p',                                                    // 6
    '    return OK, e',                                             // 7
    '    # 函数结束',                                               // 8
  ],
};

export const STACK_LINK_PEEK: CodeSnippet = {
  lines: [
    'Status GetTop(LinkStack S, ElemType &e) {',      // 1
    '  if (S == NULL) return ERROR;',                  // 2  检查空栈
    '  e = S->data;',                                  // 3  读取栈顶
    '  return OK;',                                    // 4
    '}',                                               // 5
  ],
  python: [
    'def get_top(S):',                                             // 1
    '    if S is None: return ERROR',                               // 2
    '    e = S.data',                                               // 3
    '    return OK, e',                                             // 4
    '    # 函数结束',                                               // 5
  ],
};

export const STACK_LINK_INIT: CodeSnippet = {
  lines: [
    'Status InitStack(LinkStack &S) {',               // 1
    '  S = NULL;',                                     // 2  置空栈
    '  return OK;',                                    // 3
    '}',                                               // 4
  ],
  python: [
    'def init_stack():',                                           // 1
    '    S = None',                                                 // 2
    '    return OK',                                                // 3
    '    # 函数结束',                                               // 4
  ],
};

// ========== 预设演示场景 ==========
export interface StackPresetScene {
  id: string;
  name: string;
  description: string;
  operations: Array<{
    type: 'push' | 'pop' | 'peek';
    value?: number | string;
  }>;
}

export const STACK_PRESET_SCENES: StackPresetScene[] = [
  {
    id: 'basic',
    name: '入栈与出栈',
    description: '依次压入 10、20、30 → 取栈顶 → 弹出两次，观察 LIFO',
    operations: [
      { type: 'push', value: 10 },
      { type: 'push', value: 20 },
      { type: 'push', value: 30 },
      { type: 'peek' },
      { type: 'pop' },
      { type: 'pop' },
    ],
  },
  {
    id: 'reverse',
    name: '后进先出',
    description: '压入 A、B、C 后全部弹出，出栈顺序与入栈相反',
    operations: [
      { type: 'push', value: 'A' },
      { type: 'push', value: 'B' },
      { type: 'push', value: 'C' },
      { type: 'pop' },
      { type: 'pop' },
      { type: 'pop' },
    ],
  },
];
