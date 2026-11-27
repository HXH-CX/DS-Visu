/**
 * types/stack.ts — 栈相关类型
 *
 * 顺序栈：elements（下标 0 → 栈顶）+ top（栈顶下标，-1 表示空栈）
 * 链栈：  nodes + topId，next 从栈顶指向栈底
 */

export type StackKind = 'sequential' | 'linked';

export type StackStatus = 'normal' | 'active' | 'pushing' | 'popping' | 'disconnecting';

export interface StackElement {
  id: string;
  value: number | string;
  index: number;      // 顺序栈中的下标
  status: StackStatus;
}

export interface StackNode {
  id: string;
  value: number | string;
  nextId: string | null;
  status: StackStatus;
}

export interface StackState {
  kind: StackKind;
  capacity: number;                  // 顺序栈容量
  elements: StackElement[];          // 顺序栈：下标 0 → top
  top: number;                       // 顺序栈栈顶下标，-1 表示空栈
  nodes: Record<string, StackNode>;  // 链栈：Vue 深度响应式
  topId: string | null;              // 链栈栈顶节点 id
  length: number;                    // 元素个数
}

export type StackOpType = 'init' | 'push' | 'pop' | 'peek' | 'clear';
