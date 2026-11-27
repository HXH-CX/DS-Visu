/**
 * usePolishConvert.ts — 后缀 / 前缀表达式转中缀（栈的经典应用）
 *
 * 后缀 → 中缀：从左到右扫描；操作数入栈；遇到运算符弹出 b、a，
 *   组合为 (a op b) 再压回，最终栈顶即中缀表达式。
 * 前缀 → 中缀：从右到左扫描；运算符先弹出 a、再弹出 b，组合为 (a op b)。
 *
 * 仅支持单个字母/数字作操作数，运算符 + - * /（波兰式不含括号）。
 * 每个操作返回 Step[]，由 useAnimation 逐步播放。
 */
import { reactive, ref } from 'vue';
import type {
  PolishInfixState,
  PolishTarget,
  ConvertTokenStatus,
  Step,
} from '@/types';

let idCounter = 0;
function nextId(prefix = 'pl') {
  idCounter++;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

const OPERAND = /[A-Za-z0-9]/;
const OPERATOR = /[+\-*\/]/;
const ALLOWED = /[A-Za-z0-9+\-*\/]/;

export function usePolishConvert() {
  const state = reactive<PolishInfixState>({
    input: '',
    target: 'postfixToInfix',
    tokens: [],
    stack: [],
    work: { left: null, right: null, op: null, combined: null },
    currentIndex: -1,
    result: '',
    resultText: '',
    error: null,
  });

  const currentCode = ref<PolishTarget>('postfixToInfix');
  const currentNote = ref<string>('');

  /** 载入波兰表达式（去掉空白，重置） */
  function setInput(input: string) {
    const clean = input.replace(/\s+/g, '');
    state.input = clean;
    state.tokens = clean.split('').map((ch, i) => ({
      id: nextId('tk'),
      char: ch,
      index: i,
      status: 'normal' as ConvertTokenStatus,
    }));
    state.stack = [];
    state.work = { left: null, right: null, op: null, combined: null };
    state.currentIndex = -1;
    state.result = '';
    state.resultText = '';
    let err: string | null = null;
    if (clean.includes('(') || clean.includes(')')) {
      err = '后缀 / 前缀表达式不应包含括号';
    } else {
      const invalid = clean.split('').find((c) => !ALLOWED.test(c));
      if (invalid) err = `不支持的字符 '${invalid}'（仅支持字母/数字与 + - * /）`;
    }
    state.error = err;
    currentNote.value = clean ? '准备开始转换' : '请输入后缀 / 前缀表达式';
  }

  function setTarget(target: PolishTarget) {
    state.target = target;
    currentCode.value = target;
    state.stack = [];
    state.work = { left: null, right: null, op: null, combined: null };
    state.currentIndex = -1;
    state.result = '';
    state.resultText = '';
    state.tokens.forEach((t) => (t.status = 'normal'));
    currentNote.value =
      target === 'prefixToInfix' ? '前缀 → 中缀（从右向左扫描）' : '后缀 → 中缀（从左向右扫描）';
  }

  function run(): Step[] {
    const steps: Step[] = [];
    const isPrefix = state.target === 'prefixToInfix';
    currentCode.value = state.target;
    state.result = '';
    state.resultText = '';

    if (state.error) {
      const msg = state.error;
      steps.push({
        codeLine: 1,
        note: msg,
        action: () => {
          currentNote.value = msg;
        },
      });
      return steps;
    }
    if (state.tokens.length === 0) {
      steps.push({
        codeLine: 1,
        note: '请输入表达式',
        action: () => {
          currentNote.value = '请输入表达式';
        },
      });
      return steps;
    }

    const tokens = state.tokens;
    const n = tokens.length;
    const sim: string[] = []; // 模拟表达式栈

    // Step: 初始化
    steps.push({
      codeLine: 2,
      note: '初始化表达式栈',
      action: () => {
        state.stack = [];
        state.work = { left: null, right: null, op: null, combined: null };
        state.currentIndex = -1;
        state.tokens.forEach((t) => (t.status = 'normal'));
        currentNote.value = '初始化表达式栈 S 与运算区';
      },
    });

    const order: number[] = [];
    if (isPrefix) {
      for (let i = n - 1; i >= 0; i--) order.push(i);
    } else {
      for (let i = 0; i < n; i++) order.push(i);
    }

    for (const i of order) {
      const ch = tokens[i].char;

      steps.push({
        codeLine: 3,
        note: `${isPrefix ? '从右向左' : '从左向右'}扫描字符 '${ch}'`,
        action: () => {
          state.tokens.forEach((t) => {
            if (t.status === 'current') t.status = 'normal';
          });
          state.stack.forEach((s) => {
            if (s.status !== 'normal') s.status = 'normal';
          });
          state.currentIndex = i;
          if (state.tokens[i]) state.tokens[i].status = 'current';
          currentNote.value = `扫描到 '${ch}'`;
        },
      });

      // 操作数：入栈
      if (OPERAND.test(ch)) {
        sim.push(ch);
        const itId = nextId('es');
        steps.push({
          codeLine: 6,
          note: `'${ch}' 是操作数，入栈`,
          action: () => {
            state.stack.push({ id: itId, expr: ch, status: 'pushing' });
            currentNote.value = `操作数 '${ch}' 入栈`;
          },
        });
        continue;
      }

      // 运算符：pop 两个 + 组合压回
      if (OPERATOR.test(ch)) {
        if (sim.length < 2) {
          steps.push({
            codeLine: 8,
            note: '操作数不足，表达式不合法',
            action: () => {
              state.resultText = '❌ 操作数不足，表达式不合法';
              currentNote.value = '操作数不足，无法组合运算';
            },
          });
          return steps;
        }
        // 后缀：先弹右 b、再弹左 a；前缀：先弹左 a、再弹右 b
        let a: string;
        let b: string;
        if (isPrefix) {
          a = sim.pop()!;
          b = sim.pop()!;
        } else {
          b = sim.pop()!;
          a = sim.pop()!;
        }
        const expr = `(${a}${ch}${b})`;

        // 1) 取出第一个操作数到运算区
        steps.push({
          codeLine: 8,
          note: isPrefix ? `先取出左操作数 '${a}'` : `先取出右操作数 '${b}'`,
          action: () => {
            state.stack.pop();
            if (isPrefix) state.work.left = a;
            else state.work.right = b;
            currentNote.value = isPrefix ? `取出左操作数 '${a}'` : `取出右操作数 '${b}'`;
          },
        });
        // 2) 取出第二个操作数到运算区
        steps.push({
          codeLine: 9,
          note: isPrefix ? `再取出右操作数 '${b}'` : `再取出左操作数 '${a}'`,
          action: () => {
            state.stack.pop();
            if (isPrefix) state.work.right = b;
            else state.work.left = a;
            currentNote.value = isPrefix ? `取出右操作数 '${b}'` : `取出左操作数 '${a}'`;
          },
        });
        // 3) 连接成一个子表达式
        steps.push({
          codeLine: 10,
          note: `连接 ${a} ${ch} ${b} = ${expr}`,
          action: () => {
            state.work.op = ch;
            state.work.combined = expr;
            currentNote.value = `${a} ${ch} ${b} 连接为 ${expr}`;
          },
        });
        // 4) 压回栈
        sim.push(expr);
        const itId = nextId('es');
        steps.push({
          codeLine: 10,
          note: `将 ${expr} 压回栈`,
          action: () => {
            state.stack.push({ id: itId, expr, status: 'active' });
            state.work.left = null;
            state.work.right = null;
            state.work.op = null;
            state.work.combined = null;
            currentNote.value = `${expr} 压回栈`;
          },
        });
        continue;
      }
    }

    // 收尾
    const finalExpr = sim.length === 1 ? sim[0] : '';
    steps.push({
      codeLine: 13,
      note: '栈顶表达式即为中缀表达式',
      action: () => {
        state.currentIndex = -1;
        state.tokens.forEach((t) => {
          if (t.status === 'current') t.status = 'done';
        });
        if (finalExpr) {
          state.result = finalExpr;
          state.resultText = `✅ 中缀表达式：${finalExpr}`;
          currentNote.value = `中缀表达式为 ${finalExpr}`;
        } else {
          state.result = '';
          state.resultText = '❌ 表达式不合法，无法还原';
          currentNote.value = '表达式不合法，无法还原';
        }
      },
    });

    return steps;
  }

  function clear() {
    setInput('');
    currentNote.value = '已清空';
    return [] as Step[];
  }

  return {
    state,
    currentCode,
    currentNote,
    setInput,
    setTarget,
    run,
    clear,
  };
}
