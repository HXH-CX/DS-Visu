/**
 * types/linked-list.ts — 单链表相关类型
 */

export type NodeStatus = 'normal' | 'active' | 'deleting' | 'inserting' | 'pointer';

export interface ListNode {
  id: string;         // 唯一标识
  value: number | string;
  nextId: string | null;  // 下一节点 id；null = 尾部
  status: NodeStatus;
  // 布局坐标（由布局算法计算）
  x: number;
  y: number;
}

export interface LinkedListState {
  nodes: Map<string, ListNode>;
  headId: string | null;      // 头结点（带头结点时存在）或第一个数据节点
  firstDataId: string | null; // 第一个数据节点（带头结点时 = head.next）
  hasHeadNode: boolean;       // 是否带头结点
  length: number;             // 数据节点个数（不含头结点）
}

export type ListOpType =
  | 'init'
  | 'insert'
  | 'remove'
  | 'find'
  | 'clear';
