/**
 * types/application.ts — 栈的应用类型
 *   - 括号匹配
 *   - 中缀 → 后缀 / 前缀
 *   - 后缀 / 前缀 → 中缀
 */

/** 应用子类型 */
export type AppKind =
  | 'bracket'
  | 'postfix'
  | 'prefix'
  | 'postfixToInfix'
  | 'prefixToInfix';

// ==================== 括号匹配 ====================

export type BracketCharStatus = 'normal' | 'current' | 'matched' | 'error' | 'skipped';

export interface BracketChar {
  id: string;
  char: string;
  index: number;
  status: BracketCharStatus;
}

export type BracketStackStatus = 'normal' | 'pushing' | 'popping' | 'active';

export interface BracketStackItem {
  id: string;
  char: string;
  sourceIndex: number; // 该左括号在原串中的下标
  status: BracketStackStatus;
}

export type BracketResult = 'idle' | 'matched' | 'mismatch' | 'unclosed';

export interface BracketMatchState {
  input: string;
  chars: BracketChar[];
  stack: BracketStackItem[];
  currentIndex: number; // 当前扫描位置，-1 表示未开始
  result: BracketResult;
  resultText: string;
}

// ==================== 表达式转换（中缀 → 后缀 / 前缀） ====================

export type ConvertTarget = 'postfix' | 'prefix';

export type ConvertTokenStatus = 'normal' | 'current' | 'done';

export interface ConvertToken {
  id: string;
  char: string;
  index: number;
  status: ConvertTokenStatus;
}

export type ConvertStackStatus = 'normal' | 'pushing' | 'popping' | 'active';

export interface ConvertOpItem {
  id: string;
  op: string;
  status: ConvertStackStatus;
}

export interface ConvertOutputItem {
  id: string;
  char: string;
  status: 'normal' | 'active';
}

export interface ExprConvertState {
  input: string;
  target: ConvertTarget;
  tokens: ConvertToken[];
  opStack: ConvertOpItem[]; // 运算符栈 S
  output: ConvertOutputItem[]; // 输出序列（append 顺序）
  currentIndex: number;
  result: string;
  resultText: string;
  error: string | null;
}

// ==================== 波兰式 → 中缀 ====================

export type PolishTarget = 'postfixToInfix' | 'prefixToInfix';

export interface ExprStackItem {
  id: string;
  expr: string;
  status: 'normal' | 'pushing' | 'popping' | 'active';
}

/** 反向转换的运算区：暂存弹出的两个操作数与组合结果 */
export interface PolishWorkState {
  left: string | null; // 左操作数
  right: string | null; // 右操作数
  op: string | null; // 当前运算符
  combined: string | null; // 组合结果 (a op b)
}

export interface PolishInfixState {
  input: string;
  target: PolishTarget;
  tokens: ConvertToken[];
  stack: ExprStackItem[]; // 表达式栈
  work: PolishWorkState; // 运算区
  currentIndex: number;
  result: string;
  resultText: string;
  error: string | null;
}
