/**
 * useExpressionConvert.ts — 中缀表达式转后缀 / 前缀（栈的经典应用）
 *
 * 中缀 → 后缀：从左到右扫描，运算符栈暂存；操作数直接输出，
 *   遇到 ) 弹出到 ( 为止，遇到运算符按优先级弹出后再入栈，最后弹出剩余运算符。
 * 中缀 → 前缀：从右到左扫描（把 ) 当作左括号、 ( 当作右括号），
 *   过程同上（同级运算符用严格大于），最后反转输出序列。
 *
 * 仅支持单个字母/数字作操作数，运算符 + - * / 与括号，便于逐字符可视化。
 * 每个操作返回 Step[]，由 useAnimation 逐步播放。
 */
import { reactive, ref } from 'vue';
import type {
  ExprConvertState,
  ConvertTarget,
  ConvertTokenStatus,
  Step,
} from '@/types';

let idCounter = 0;
function nextId(prefix = 'cv') {
  idCounter++;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

const ALLOWED = /[A-Za-z0-9+\-*\/()]/;
const OPERAND = /[A-Za-z0-9]/;

function precedence(op: string): number {
  return op === '*' || op === '/' ? 2 : 1;
}

export function useExpressionConvert() {
  const state = reactive<ExprConvertState>({
    input: '',
    target: 'postfix',
    tokens: [],
    opStack: [],
    output: [],
    currentIndex: -1,
    result: '',
    resultText: '',
    error: null,
  });

  const currentCode = ref<ConvertTarget>('postfix');
  const currentNote = ref<string>('');

  /** 载入中缀表达式（去掉空白，重置输出与栈，保留当前 target） */
  function setInput(input: string) {
    const clean = input.replace(/\s+/g, '');
    state.input = clean;
    state.tokens = clean.split('').map((ch, i) => ({
      id: nextId('tk'),
      char: ch,
      index: i,
      status: 'normal' as ConvertTokenStatus,
    }));
    state.opStack = [];
    state.output = [];
    state.currentIndex = -1;
    state.result = '';
    state.resultText = '';
    const invalid = clean.split('').find((c) => !ALLOWED.test(c));
    state.error = invalid
      ? `不支持的字符 '${invalid}'（仅支持字母/数字与 + - * / ( )）`
      : null;
    currentNote.value = clean ? '准备开始转换' : '请输入表达式';
  }

  /** 切换目标（保留当前表达式） */
  function setTarget(target: ConvertTarget) {
    state.target = target;
    currentCode.value = target;
    state.opStack = [];
    state.output = [];
    state.currentIndex = -1;
    state.result = '';
    state.resultText = '';
    state.tokens.forEach((t) => (t.status = 'normal'));
    currentNote.value =
      target === 'prefix' ? '中缀 → 前缀（从右向左扫描）' : '中缀 → 后缀（从左向右扫描）';
  }

  /** 生成转换动画步骤 */
  function run(): Step[] {
    const steps: Step[] = [];
    const isPrefix = state.target === 'prefix';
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

    const open = isPrefix ? ')' : '(';
    const close = isPrefix ? '(' : ')';
    const tokens = state.tokens;
    const n = tokens.length;
    const sim: string[] = []; // 模拟运算符栈

    // Step: 初始化
    steps.push({
      codeLine: 2,
      note: '初始化运算符栈与输出序列',
      action: () => {
        state.opStack = [];
        state.output = [];
        state.currentIndex = -1;
        state.tokens.forEach((t) => (t.status = 'normal'));
        currentNote.value = '初始化运算符栈 S 与输出序列';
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

      // Step: 扫描当前字符
      steps.push({
        codeLine: 4,
        note: `${isPrefix ? '从右向左' : '从左向右'}扫描字符 '${ch}'`,
        action: () => {
          state.tokens.forEach((t) => {
            if (t.status === 'current') t.status = 'normal';
          });
          state.opStack.forEach((o) => {
            if (o.status === 'active') o.status = 'normal';
          });
          state.output.forEach((o) => {
            if (o.status === 'active') o.status = 'normal';
          });
          state.currentIndex = i;
          if (state.tokens[i]) state.tokens[i].status = 'current';
          currentNote.value = `扫描到 '${ch}'`;
        },
      });

      // 操作数：直接输出
      if (OPERAND.test(ch)) {
        const outId = nextId('out');
        steps.push({
          codeLine: 6,
          note: `'${ch}' 是操作数，直接输出`,
          action: () => {
            state.output.push({ id: outId, char: ch, status: 'active' });
            currentNote.value = `操作数 '${ch}' 加入输出`;
          },
        });
        continue;
      }

      // 开括号：入栈
      if (ch === open) {
        sim.push(ch);
        const opId = nextId('os');
        steps.push({
          codeLine: 7,
          note: isPrefix
            ? "右括号 ')' 入栈（从右向左视为左括号）"
            : "左括号 '(' 入栈",
          action: () => {
            state.opStack.push({ id: opId, op: ch, status: 'pushing' });
            currentNote.value = `'${ch}' 入运算符栈`;
          },
        });
        continue;
      }

      // 闭括号：弹出到开括号
      if (ch === close) {
        steps.push({
          codeLine: 8,
          note: isPrefix
            ? "遇到左括号 '('，弹出到 ')' 为止"
            : "遇到右括号 ')'，弹出到 '(' 为止",
          action: () => {
            currentNote.value = `处理 '${ch}'，弹出运算符`;
          },
        });
        let guard = 0;
        while (sim.length > 0 && sim[sim.length - 1] !== open && guard++ < 1000) {
          const popped = sim.pop()!;
          const outId = nextId('out');
          steps.push({
            codeLine: 9,
            note: `弹出 '${popped}' 输出`,
            action: () => {
              state.opStack.pop();
              state.output.push({ id: outId, char: popped, status: 'active' });
              currentNote.value = `'${popped}' 出栈并加入输出`;
            },
          });
        }
        const hadOpen = sim.length > 0 && sim[sim.length - 1] === open;
        if (hadOpen) sim.pop();
        steps.push({
          codeLine: 10,
          note: `丢弃括号 '${open}'`,
          action: () => {
            state.opStack.pop();
            currentNote.value = `丢弃括号 '${open}'`;
          },
        });
        continue;
      }

      // 运算符：按优先级弹出高优先级运算符
      steps.push({
        codeLine: 12,
        note: `运算符 '${ch}'，比较栈顶优先级`,
        action: () => {
          currentNote.value = `运算符 '${ch}'：栈顶优先级${
            isPrefix ? '更高' : '不低于'
          }则先输出`;
        },
      });
      let guard = 0;
      while (
        sim.length > 0 &&
        sim[sim.length - 1] !== open &&
        (isPrefix
          ? precedence(sim[sim.length - 1]) > precedence(ch)
          : precedence(sim[sim.length - 1]) >= precedence(ch)) &&
        guard++ < 1000
      ) {
        const popped = sim.pop()!;
        const outId = nextId('out');
        steps.push({
          codeLine: 14,
          note: `弹出 '${popped}' 输出`,
          action: () => {
            state.opStack.pop();
            state.output.push({ id: outId, char: popped, status: 'active' });
            currentNote.value = `'${popped}' 出栈并加入输出`;
          },
        });
      }
      sim.push(ch);
      const opId = nextId('os');
      steps.push({
        codeLine: 15,
        note: `运算符 '${ch}' 入栈`,
        action: () => {
          state.opStack.push({ id: opId, op: ch, status: 'pushing' });
          currentNote.value = `'${ch}' 入运算符栈`;
        },
      });
    }

    // 弹出剩余运算符
    steps.push({
      codeLine: 18,
      note: '扫描结束，弹出剩余运算符',
      action: () => {
        currentNote.value = '弹出栈中剩余运算符';
      },
    });
    while (sim.length > 0) {
      const popped = sim.pop()!;
      const outId = nextId('out');
      steps.push({
        codeLine: 18,
        note: `弹出 '${popped}' 输出`,
        action: () => {
          state.opStack.pop();
          state.output.push({ id: outId, char: popped, status: 'active' });
          currentNote.value = `'${popped}' 出栈并加入输出`;
        },
      });
    }

    // 收尾：前缀需反转输出
    if (isPrefix) {
      steps.push({
        codeLine: 19,
        note: '反转输出序列，得到前缀表达式',
        action: () => {
          state.output.reverse();
          state.output.forEach((o) => (o.status = 'normal'));
          const res = state.output.map((o) => o.char).join('');
          state.result = res;
          state.resultText = `✅ 前缀表达式：${res}`;
          state.currentIndex = -1;
          state.tokens.forEach((t) => {
            if (t.status === 'current') t.status = 'done';
          });
          currentNote.value = `反转输出，得到前缀表达式 ${res}`;
        },
      });
    } else {
      steps.push({
        codeLine: 19,
        note: '输出序列即为后缀表达式',
        action: () => {
          const res = state.output.map((o) => o.char).join('');
          state.result = res;
          state.resultText = `✅ 后缀表达式：${res}`;
          state.currentIndex = -1;
          state.tokens.forEach((t) => {
            if (t.status === 'current') t.status = 'done';
          });
          currentNote.value = `后缀表达式为 ${res}`;
        },
      });
    }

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
