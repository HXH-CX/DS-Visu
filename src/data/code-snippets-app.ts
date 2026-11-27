/**
 * data/code-snippets-app.ts — C 语言伪代码（栈的应用）
 * 行号从 1 开始，与 Step.codeLine 对应
 */
import type { CodeSnippet } from './code-snippets';

// ==================== 括号匹配 ====================
export const BRACKET_MATCH: CodeSnippet = {
  lines: [
    'bool BracketMatch(char str[]) {', // 1
    '  InitStack(S);', // 2  初始化空栈
    "  for (int i = 0; str[i] != '\\0'; i++) {", // 3  遍历字符串
    "    if (str[i] == '(' || str[i] == '[' || str[i] == '{') {", // 4  左括号
    '      Push(S, str[i]);', // 5  入栈
    "    } else if (str[i] == ')' || str[i] == ']' || str[i] == '}') {", // 6  右括号
    '      if (StackEmpty(S)) return false;', // 7  栈空 → 右括号多余
    '      e = Pop(S);', // 8  弹出栈顶
    '      if (!Match(e, str[i])) return false;', // 9  比对是否成对
    '    }', // 10
    '  }', // 11
    '  return StackEmpty(S);', // 12  栈空则完全匹配
    '}', // 13
  ],
  python: [
    'def bracket_match(s):',                                       // 1
    '    S = []                       # 初始化空栈',               // 2
    '    for c in s:',                                             // 3
    '        if c in "([{":',                                      // 4
    '            S.append(c)',                                     // 5
    '        elif c in ")]}":',                                    // 6
    '            if not S: return False',                          // 7
    '            e = S.pop()',                                     // 8
    '            if not match(e, c): return False',                // 9
    '        # 分支结束',                                          // 10
    '    # 遍历结束',                                              // 11
    '    return not S',                                            // 12
    '    # 函数结束',                                              // 13
  ],
};

// ==================== 中缀 → 后缀 ====================
export const INFIX_TO_POSTFIX: CodeSnippet = {
  lines: [
    'void InfixToPostfix(char str[], char out[]) {', // 1
    '  InitStack(S);', // 2  运算符栈
    '  int k = 0;', // 3  输出下标
    "  for (int i = 0; str[i] != '\\0'; i++) {", // 4  从左到右
    '    char c = str[i];', // 5
    '    if (isOperand(c)) out[k++] = c;', // 6  操作数直接输出
    "    else if (c == '(') Push(S, c);", // 7  左括号入栈
    "    else if (c == ')') {", // 8  右括号
    "      while (Top(S) != '(') out[k++] = Pop(S);", // 9  弹出到输出
    '      Pop(S);', // 10  丢弃 (
    '    } else {', // 11
    "      while (!StackEmpty(S) && Top(S) != '(' &&", // 12  比较优先级
    '             Priority(Top(S)) >= Priority(c))', // 13
    '        out[k++] = Pop(S);', // 14  先输出高优先级
    '      Push(S, c);', // 15  当前运算符入栈
    '    }', // 16
    '  }', // 17
    '  while (!StackEmpty(S)) out[k++] = Pop(S);', // 18  弹出剩余运算符
    "  out[k] = '\\0';", // 19
    '}', // 20
  ],
  python: [
    'def infix_to_postfix(s):',                                    // 1
    '    S = []                       # 运算符栈',                 // 2
    '    out = []; k = 0',                                         // 3
    '    for c in s:',                                             // 4
    '        # c = s[i]',                                          // 5
    '        if is_operand(c): out.append(c)',                     // 6
    '        elif c == "(": S.append(c)',                          // 7
    '        elif c == ")":',                                      // 8
    '            while S[-1] != "(": out.append(S.pop())',         // 9
    '            S.pop()',                                         // 10
    '        else:',                                               // 11
    '            while S and S[-1] != "(" and priority(S[-1]) >= priority(c):', // 12
    '                # 比较优先级',                                // 13
    '                out.append(S.pop())',                         // 14
    '            S.append(c)',                                     // 15
    '        # 分支结束',                                          // 16
    '    # 遍历结束',                                              // 17
    '    while S: out.append(S.pop())',                            // 18
    '    return "".join(out)',                                     // 19
    '    # 函数结束',                                              // 20
  ],
};

// ==================== 中缀 → 前缀 ====================
export const INFIX_TO_PREFIX: CodeSnippet = {
  lines: [
    'void InfixToPrefix(char str[], char out[]) {', // 1
    '  InitStack(S);', // 2  运算符栈
    '  int k = 0;', // 3  输出下标
    '  for (int i = len - 1; i >= 0; i--) {', // 4  从右到左
    '    char c = str[i];', // 5
    '    if (isOperand(c)) out[k++] = c;', // 6  操作数直接输出
    "    else if (c == ')') Push(S, c);", // 7  右括号入栈（反向视为左括号）
    "    else if (c == '(') {", // 8  左括号（反向视为右括号）
    "      while (Top(S) != ')') out[k++] = Pop(S);", // 9  弹出到输出
    '      Pop(S);', // 10  丢弃 )
    '    } else {', // 11
    "      while (!StackEmpty(S) && Top(S) != ')' &&", // 12  比较优先级
    '             Priority(Top(S)) > Priority(c))', // 13
    '        out[k++] = Pop(S);', // 14
    '      Push(S, c);', // 15  当前运算符入栈
    '    }', // 16
    '  }', // 17
    '  while (!StackEmpty(S)) out[k++] = Pop(S);', // 18  弹出剩余运算符
    '  Reverse(out, k);', // 19  反转得到前缀
    '}', // 20
  ],
  python: [
    'def infix_to_prefix(s):',                                     // 1
    '    S = []                       # 运算符栈',                 // 2
    '    out = []; k = 0',                                         // 3
    '    for c in reversed(s):',                                   // 4
    '        # c = s[i]',                                          // 5
    '        if is_operand(c): out.append(c)',                     // 6
    '        elif c == ")": S.append(c)',                          // 7
    '        elif c == "(":',                                      // 8
    '            while S[-1] != ")": out.append(S.pop())',         // 9
    '            S.pop()',                                         // 10
    '        else:',                                               // 11
    '            while S and S[-1] != ")" and priority(S[-1]) > priority(c):', // 12
    '                # 比较优先级',                                // 13
    '                out.append(S.pop())',                         // 14
    '            S.append(c)',                                     // 15
    '        # 分支结束',                                          // 16
    '    # 遍历结束',                                              // 17
    '    while S: out.append(S.pop())',                            // 18
    '    return "".join(reversed(out))',                           // 19
    '    # 函数结束',                                              // 20
  ],
};

// ==================== 后缀 → 中缀 ====================
export const POSTFIX_TO_INFIX: CodeSnippet = {
  lines: [
    'char* PostfixToInfix(char str[]) {', // 1
    '  InitStack(S);', // 2  表达式栈
    "  for (int i = 0; str[i] != '\\0'; i++) {", // 3  从左到右
    '    char c = str[i];', // 4
    '    if (isOperand(c)) {', // 5
    '      Push(S, c);', // 6  操作数入栈
    '    } else {', // 7  运算符
    '      b = Pop(S);', // 8  先弹出右操作数
    '      a = Pop(S);', // 9  再弹出左操作数
    "      Push(S, Join('(', a, c, b, ')'));", // 10  (a op b) 压回
    '    }', // 11
    '  }', // 12
    '  return Top(S);', // 13  栈顶即中缀表达式
    '}', // 14
  ],
  python: [
    'def postfix_to_infix(s):',                                    // 1
    '    S = []                       # 表达式栈',                 // 2
    '    for c in s:',                                             // 3
    '        # c = s[i]',                                          // 4
    '        if is_operand(c):',                                   // 5
    '            S.append(c)',                                     // 6
    '        else:',                                               // 7
    '            b = S.pop()',                                     // 8
    '            a = S.pop()',                                     // 9
    '            S.append("(" + a + c + b + ")")',                 // 10
    '        # 分支结束',                                          // 11
    '    # 遍历结束',                                              // 12
    '    return S[-1]',                                            // 13
    '    # 函数结束',                                              // 14
  ],
};

// ==================== 前缀 → 中缀 ====================
export const PREFIX_TO_INFIX: CodeSnippet = {
  lines: [
    'char* PrefixToInfix(char str[]) {', // 1
    '  InitStack(S);', // 2  表达式栈
    '  for (int i = len - 1; i >= 0; i--) {', // 3  从右到左
    '    char c = str[i];', // 4
    '    if (isOperand(c)) {', // 5
    '      Push(S, c);', // 6  操作数入栈
    '    } else {', // 7  运算符
    '      a = Pop(S);', // 8  先弹出左操作数
    '      b = Pop(S);', // 9  再弹出右操作数
    "      Push(S, Join('(', a, c, b, ')'));", // 10  (a op b) 压回
    '    }', // 11
    '  }', // 12
    '  return Top(S);', // 13  栈顶即中缀表达式
    '}', // 14
  ],
  python: [
    'def prefix_to_infix(s):',                                     // 1
    '    S = []                       # 表达式栈',                 // 2
    '    for c in reversed(s):',                                   // 3
    '        # c = s[i]',                                          // 4
    '        if is_operand(c):',                                   // 5
    '            S.append(c)',                                     // 6
    '        else:',                                               // 7
    '            a = S.pop()',                                     // 8
    '            b = S.pop()',                                     // 9
    '            S.append("(" + a + c + b + ")")',                 // 10
    '        # 分支结束',                                          // 11
    '    # 遍历结束',                                              // 12
    '    return S[-1]',                                            // 13
    '    # 函数结束',                                              // 14
  ],
};

// ==================== 预设示例 ====================
export interface AppPreset {
  id: string;
  name: string;
  description: string;
  input: string;
}

export const BRACKET_PRESETS: AppPreset[] = [
  {
    id: 'matched',
    name: '完全匹配',
    description: '{[()]} 逐层配对',
    input: '{[()]}',
  },
  {
    id: 'nested',
    name: '多层嵌套',
    description: '(([{}])) 层层入栈再弹出',
    input: '(([{}]))',
  },
  {
    id: 'mismatch',
    name: '类型不匹配',
    description: '([)] 交叉错误',
    input: '([)]',
  },
  {
    id: 'unclosed',
    name: '左括号多余',
    description: '{[()] 缺少一个 }',
    input: '{[()]',
  },
];

/** 中缀转前后缀共用的示例表达式 */
export const CONVERT_PRESETS: AppPreset[] = [
  {
    id: 'basic',
    name: '基础优先级',
    description: 'A+B*C',
    input: 'A+B*C',
  },
  {
    id: 'paren',
    name: '带括号',
    description: '(A+B)*C',
    input: '(A+B)*C',
  },
  {
    id: 'complex',
    name: '多层括号',
    description: 'A*(B+C)-D',
    input: 'A*(B+C)-D',
  },
  {
    id: 'same',
    name: '同级运算',
    description: 'A-B-C（左结合）',
    input: 'A-B-C',
  },
];

/** 后缀转中缀示例 */
export const POSTFIX_PRESETS: AppPreset[] = [
  { id: 'p1', name: '基础', description: 'ABC*+ → A+B*C', input: 'ABC*+' },
  { id: 'p2', name: '带括号', description: 'AB+C* → (A+B)*C', input: 'AB+C*' },
  { id: 'p3', name: '三个运算符', description: 'ABC*+D-', input: 'ABC*+D-' },
];

/** 前缀转中缀示例 */
export const PREFIX_PRESETS: AppPreset[] = [
  { id: 'q1', name: '基础', description: '+A*BC → A+B*C', input: '+A*BC' },
  { id: 'q2', name: '带括号', description: '*+ABC → (A+B)*C', input: '*+ABC' },
  { id: 'q3', name: '三个运算符', description: '-+A*BCD', input: '-+A*BCD' },
];
