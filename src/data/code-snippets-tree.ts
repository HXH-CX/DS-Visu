/**
 * data/code-snippets-tree.ts — C 语言伪代码（二叉树遍历）+ 预设树
 * 行号从 1 开始，与 Step.codeLine 对应
 */
import type { CodeSnippet } from './code-snippets';

// ========== 前序遍历：根 → 左 → 右 ==========
export const TREE_PREORDER: CodeSnippet = {
  lines: [
    'void PreOrder(BiTree T) {',          // 1
    '  if (T == NULL) return;',            // 2  空树直接返回
    '  visit(T);',                         // 3  访问根结点
    '  PreOrder(T->lchild);',              // 4  递归遍历左子树
    '  PreOrder(T->rchild);',              // 5  递归遍历右子树
    '}',                                   // 6
  ],
  python: [
    'def pre_order(T):',                                           // 1
    '    if T is None: return',                                     // 2
    '    visit(T)',                                                  // 3
    '    pre_order(T.lchild)',                                       // 4
    '    pre_order(T.rchild)',                                       // 5
    '    # 函数结束',                                                // 6
  ],
};

// ========== 中序遍历：左 → 根 → 右 ==========
export const TREE_INORDER: CodeSnippet = {
  lines: [
    'void InOrder(BiTree T) {',           // 1
    '  if (T == NULL) return;',            // 2  空树直接返回
    '  InOrder(T->lchild);',               // 3  递归遍历左子树
    '  visit(T);',                         // 4  访问根结点
    '  InOrder(T->rchild);',               // 5  递归遍历右子树
    '}',                                   // 6
  ],
  python: [
    'def in_order(T):',                                            // 1
    '    if T is None: return',                                     // 2
    '    in_order(T.lchild)',                                        // 3
    '    visit(T)',                                                  // 4
    '    in_order(T.rchild)',                                        // 5
    '    # 函数结束',                                                // 6
  ],
};

// ========== 后序遍历：左 → 右 → 根 ==========
export const TREE_POSTORDER: CodeSnippet = {
  lines: [
    'void PostOrder(BiTree T) {',          // 1
    '  if (T == NULL) return;',             // 2  空树直接返回
    '  PostOrder(T->lchild);',              // 3  递归遍历左子树
    '  PostOrder(T->rchild);',              // 4  递归遍历右子树
    '  visit(T);',                           // 5  访问根结点
    '}',                                     // 6
  ],
  python: [
    'def post_order(T):',                                          // 1
    '    if T is None: return',                                     // 2
    '    post_order(T.lchild)',                                      // 3
    '    post_order(T.rchild)',                                      // 4
    '    visit(T)',                                                  // 5
    '    # 函数结束',                                                // 6
  ],
};

// ========== 层次遍历：借助队列，逐层访问 ==========
export const TREE_LEVELORDER: CodeSnippet = {
  lines: [
    'void LevelOrder(BiTree T) {',                        // 1
    '  InitQueue(Q);',                                     // 2  初始化辅助队列
    '  if (T != NULL) EnQueue(Q, T);',                     // 3  根结点入队
    '  while (!IsEmpty(Q)) {',                             // 4  队列非空则循环
    '    DeQueue(Q, p);',                                  // 5  出队一个结点
    '    visit(p);',                                       // 6  访问该结点
    '    if (p->lchild) EnQueue(Q, p->lchild);',           // 7  左孩子入队
    '    if (p->rchild) EnQueue(Q, p->rchild);',           // 8  右孩子入队
    '  }',                                                 // 9
    '}',                                                   // 10
  ],
  python: [
    'def level_order(T):',                                         // 1
    '    Q = []                       # 辅助队列',                 // 2
    '    if T: Q.append(T)',                                        // 3
    '    while Q:',                                                 // 4
    '        p = Q.pop(0)',                                          // 5
    '        visit(p)',                                              // 6
    '        if p.lchild: Q.append(p.lchild)',                       // 7
    '        if p.rchild: Q.append(p.rchild)',                       // 8
    '    # 队列空则结束',                                            // 9
    '    # 函数结束',                                                // 10
  ],
};

// ========== 预设树 ==========
export interface TreePreset {
  id: string;
  name: string;
  description: string;
  /** 按完全二叉树的层序排列，null 表示该位置为空 */
  values: (number | null)[];
}

export const TREE_PRESETS: TreePreset[] = [
  {
    id: 'full',
    name: '满二叉树',
    description: '1 ~ 7 共 7 个结点，四种遍历顺序对比最直观',
    values: [1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: 'general',
    name: '一般二叉树',
    description: '部分位置为空，观察空子树如何跳过',
    values: [1, 2, 3, null, 4, 5, null],
  },
  {
    id: 'skew',
    name: '斜树',
    description: '每个结点只有左孩子，退化成一条链',
    values: [1, 2, null, 3],
  },
];
