/**
 * types/linked-list.ts — 单链表相关类型
 *
 * ⚠️ nodes 用 Record<string, ListNode> 而不是 Map：
 *    Vue 3 的 reactive() 会深度代理普通对象的所有属性变化，
 *    但 reactive(new Map()) 不会深度代理 Map 内的值对象。
 *    所以 Record 能正确追踪 nodes[id].status / .nextId 的变化。
 */

export type NodeStatus =
  | 'normal'
  | 'active'
  | 'deleting'
  | 'inserting'
  | 'pointer'
  | 'disconnecting';  // 视觉上"正在断开箭头"（链结构未变，仅视觉标记）

export interface ListNode {
  id: string;             // 唯一标识
  value: number | string;
  nextId: string | null;  // 下一节点 id；null = 尾部
  status: NodeStatus;
}

export interface LinkedListState {
  nodes: Record<string, ListNode>;  // 普通对象，保证 Vue 深度响应式
  headId: string | null;            // 头结点（带头结点时存在）或第一个数据节点
  firstDataId: string | null;       // 第一个数据节点（带头结点时 = head.next）
  hasHeadNode: boolean;             // 是否带头结点
  length: number;                   // 数据节点个数（不含头结点）
}

export type ListOpType = 'init' | 'insert' | 'remove' | 'find' | 'clear';
