/**
 * data/code-snippets-queue.ts — C 语言伪代码（队列）
 * 行号从 1 开始，与 Step.codeLine 对应
 */
import type { CodeSnippet } from './code-snippets';

// ========== 循环队列 ==========
export const QUEUE_SEQ_ENQUEUE: CodeSnippet = {
  lines: [
    'Status EnQueue(SqQueue &Q, ElemType e) {',               // 1
    '  if ((Q.rear + 1) % MAXSIZE == Q.front) return ERROR;', // 2  判满
    '  Q.data[Q.rear] = e;',                                   // 3  存入队尾
    '  Q.rear = (Q.rear + 1) % MAXSIZE;',                      // 4  队尾后移
    '  return OK;',                                            // 5
    '}',                                                       // 6
  ],
  python: [
    'def en_queue(Q, e):',                                         // 1
    '    if (Q.rear + 1) % MAXSIZE == Q.front: return ERROR',       // 2
    '    Q.data[Q.rear] = e',                                        // 3
    '    Q.rear = (Q.rear + 1) % MAXSIZE',                           // 4
    '    return OK',                                                 // 5
    '    # 函数结束',                                                // 6
  ],
};

export const QUEUE_SEQ_DEQUEUE: CodeSnippet = {
  lines: [
    'Status DeQueue(SqQueue &Q, ElemType &e) {',   // 1
    '  if (Q.front == Q.rear) return ERROR;',        // 2  判空
    '  e = Q.data[Q.front];',                         // 3  取出队头
    '  Q.front = (Q.front + 1) % MAXSIZE;',          // 4  队头后移
    '  return OK;',                                   // 5
    '}',                                              // 6
  ],
  python: [
    'def de_queue(Q):',                                            // 1
    '    if Q.front == Q.rear: return ERROR',                       // 2
    '    e = Q.data[Q.front]',                                       // 3
    '    Q.front = (Q.front + 1) % MAXSIZE',                         // 4
    '    return OK, e',                                              // 5
    '    # 函数结束',                                                // 6
  ],
};

export const QUEUE_SEQ_GETFRONT: CodeSnippet = {
  lines: [
    'Status GetHead(SqQueue Q, ElemType &e) {',    // 1
    '  if (Q.front == Q.rear) return ERROR;',        // 2  判空
    '  e = Q.data[Q.front];',                         // 3  读取队头
    '  return OK;',                                   // 4
    '}',                                              // 5
  ],
  python: [
    'def get_head(Q):',                                            // 1
    '    if Q.front == Q.rear: return ERROR',                       // 2
    '    e = Q.data[Q.front]',                                       // 3
    '    return OK, e',                                              // 4
    '    # 函数结束',                                                // 5
  ],
};

export const QUEUE_SEQ_INIT: CodeSnippet = {
  lines: [
    'Status InitQueue(SqQueue &Q) {',   // 1
    '  Q.front = Q.rear = 0;',           // 2  置空队列
    '  return OK;',                       // 3
    '}',                                  // 4
  ],
  python: [
    'def init_queue(Q):',                                          // 1
    '    Q.front = Q.rear = 0',                                      // 2
    '    return OK',                                                 // 3
    '    # 函数结束',                                                // 4
  ],
};

// ========== 链队列（不带头结点） ==========
export const QUEUE_LINK_ENQUEUE: CodeSnippet = {
  lines: [
    'Status EnQueue(LinkQueue &Q, ElemType e) {',               // 1
    '  QueueNode *p = (QueueNode*)malloc(sizeof(QueueNode));',   // 2  申请节点
    '  if (!p) return OVERFLOW;',                                 // 3  检查分配
    '  p->data = e; p->next = NULL;',                             // 4  写入数据
    '  if (Q.front == NULL) Q.front = p;',                        // 5  空队列：队头指向 p
    '  else Q.rear->next = p;',                                   // 6  否则接到队尾
    '  Q.rear = p;',                                              // 7  rear 指向新的队尾
    '  return OK;',                                               // 8
    '}',                                                          // 9
  ],
  python: [
    'def en_queue(Q, e):',                                         // 1
    '    p = QueueNode()',                                           // 2
    '    if p is None: return OVERFLOW',                             // 3
    '    p.data = e; p.next = None',                                 // 4
    '    if Q.front is None: Q.front = p',                           // 5
    '    else: Q.rear.next = p',                                     // 6
    '    Q.rear = p',                                                // 7
    '    return OK',                                                 // 8
    '    # 函数结束',                                                // 9
  ],
};

export const QUEUE_LINK_DEQUEUE: CodeSnippet = {
  lines: [
    'Status DeQueue(LinkQueue &Q, ElemType &e) {',  // 1
    '  if (Q.front == NULL) return ERROR;',           // 2  判空
    '  QueueNode *p = Q.front;',                       // 3  暂存队头
    '  e = p->data;',                                   // 4  取出数据
    '  Q.front = p->next;',                             // 5  队头后移
    '  if (Q.front == NULL) Q.rear = NULL;',            // 6  队列已空
    '  free(p);',                                        // 7  释放原队头
    '  return OK;',                                      // 8
    '}',                                                 // 9
  ],
  python: [
    'def de_queue(Q):',                                            // 1
    '    if Q.front is None: return ERROR',                         // 2
    '    p = Q.front',                                               // 3
    '    e = p.data',                                                // 4
    '    Q.front = p.next',                                          // 5
    '    if Q.front is None: Q.rear = None',                         // 6
    '    del p',                                                     // 7
    '    return OK, e',                                              // 8
    '    # 函数结束',                                                // 9
  ],
};

export const QUEUE_LINK_GETFRONT: CodeSnippet = {
  lines: [
    'Status GetHead(LinkQueue Q, ElemType &e) {',  // 1
    '  if (Q.front == NULL) return ERROR;',          // 2  判空
    '  e = Q.front->data;',                           // 3  读取队头
    '  return OK;',                                    // 4
    '}',                                               // 5
  ],
  python: [
    'def get_head(Q):',                                            // 1
    '    if Q.front is None: return ERROR',                         // 2
    '    e = Q.front.data',                                          // 3
    '    return OK, e',                                              // 4
    '    # 函数结束',                                                // 5
  ],
};

export const QUEUE_LINK_INIT: CodeSnippet = {
  lines: [
    'Status InitQueue(LinkQueue &Q) {',  // 1
    '  Q.front = Q.rear = NULL;',         // 2  置空队列
    '  return OK;',                        // 3
    '}',                                   // 4
  ],
  python: [
    'def init_queue():',                                           // 1
    '    Q.front = Q.rear = None',                                   // 2
    '    return OK',                                                 // 3
    '    # 函数结束',                                                // 4
  ],
};

// ========== 预设演示场景 ==========
export interface QueuePresetScene {
  id: string;
  name: string;
  description: string;
  operations: Array<{
    type: 'enqueue' | 'dequeue' | 'getFront';
    value?: number | string;
  }>;
}

export const QUEUE_PRESET_SCENES: QueuePresetScene[] = [
  {
    id: 'basic',
    name: '入队与出队',
    description: '依次入队 10、20、30 → 取队头 → 出队两次，观察 FIFO',
    operations: [
      { type: 'enqueue', value: 10 },
      { type: 'enqueue', value: 20 },
      { type: 'enqueue', value: 30 },
      { type: 'getFront' },
      { type: 'dequeue' },
      { type: 'dequeue' },
    ],
  },
  {
    id: 'fifo',
    name: '先进先出',
    description: '入队 A、B、C 后全部出队，出队顺序与入队相同',
    operations: [
      { type: 'enqueue', value: 'A' },
      { type: 'enqueue', value: 'B' },
      { type: 'enqueue', value: 'C' },
      { type: 'dequeue' },
      { type: 'dequeue' },
      { type: 'dequeue' },
    ],
  },
];
