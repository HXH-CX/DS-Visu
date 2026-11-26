/**
 * types/linked-list.ts — 链表相关类型（v6 四种链表统一）
 *
 * 支持四种链表：
 *   - single          单向链表
 *   - circular        单向循环链表（尾部 next → head）
 *   - double          双向链表（有 prev + next）
 *   - doubleCircular  双向循环链表（尾部 next → head，head prev → 尾部）
 *
 * ⚠️ nodes 用 Record<string, ListNode>：
 *    Vue 3 reactive() 会深度代理普通对象的所有属性变化，
 *    但 reactive(new Map()) 不会深度代理 Map 内的值对象。
 */

export type ListType = 'single' | 'circular' | 'double' | 'doubleCircular';

export type NodeStatus =
  | 'normal'
  | 'active'
  | 'deleting'
  | 'inserting'
  | 'pointer'
  | 'disconnecting';

export interface ListNode {
  id: string;
  value: number | string;
  nextId: string | null;
  prevId: string | null;  // 只有双向链表才使用；单向链表中永远为 null
  status: NodeStatus;
}

export interface LinkedListState {
  listType: ListType;                 // 链表类型
  nodes: Record<string, ListNode>;    // Vue 深度响应式
  headId: string | null;              // 头结点 id
  firstDataId: string | null;         // 第一个数据节点（带头结点时 = head.next）
  hasHeadNode: boolean;               // 是否带头结点
  length: number;                     // 数据节点个数（不含头结点）
}

export type ListOpType = 'init' | 'insert' | 'remove' | 'find' | 'clear';
