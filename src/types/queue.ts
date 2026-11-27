/**
 * types/queue.ts — 队列相关类型
 *
 * 循环队列：elements（已占用槽位）+ front（队头下标）+ rear（队尾下一个空位下标）
 *   约定：front == rear 为空； (rear + 1) % capacity == front 为满（牺牲一个单元）
 * 链队列：  nodes + frontId/rearId，next 从队头指向队尾（不带头结点）
 */

export type QueueKind = 'circular' | 'linked';

export type QueueStatus = 'normal' | 'active' | 'enqueuing' | 'dequeuing' | 'disconnecting';

export interface QueueElement {
  id: string;
  value: number | string;
  index: number;      // 循环队列中的槽位下标
  status: QueueStatus;
}

export interface QueueNode {
  id: string;
  value: number | string;
  nextId: string | null;
  status: QueueStatus;
}

export interface QueueState {
  kind: QueueKind;
  capacity: number;                  // 循环队列容量
  elements: QueueElement[];          // 循环队列：已占用槽位
  front: number;                     // 队头下标
  rear: number;                      // 队尾下一个空位下标
  nodes: Record<string, QueueNode>;  // 链队列：Vue 深度响应式
  frontId: string | null;            // 链队列队头节点 id
  rearId: string | null;             // 链队列队尾节点 id
  length: number;                    // 元素个数
}

export type QueueOpType = 'init' | 'enqueue' | 'dequeue' | 'getFront' | 'clear';
