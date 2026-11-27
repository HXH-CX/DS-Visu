/**
 * useBracketMatch.ts — 括号匹配（栈的经典应用）
 *
 * 扫描字符串：左括号入栈，右括号与栈顶比对并弹栈；
 * 扫描结束后栈空 → 完全匹配，否则有左括号未闭合。
 *
 * 每个操作返回 Step[]，由 useAnimation 逐步播放。
 * 生成步骤时用本地 sim 模拟栈，从而能预知每一步的栈顶。
 */
import { reactive, ref } from 'vue';
import type { BracketMatchState, BracketCharStatus, Step } from '@/types';

let idCounter = 0;
function nextId(prefix = 'bk') {
  idCounter++;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

const OPEN = new Set(['(', '[', '{']);
const PAIR: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
const BRACKETS = new Set(['(', '[', '{', ')', ']', '}']);

export function useBracketMatch() {
  const state = reactive<BracketMatchState>({
    input: '',
    chars: [],
    stack: [],
    currentIndex: -1,
    result: 'idle',
    resultText: '',
  });

  const currentCode = ref<'bracket'>('bracket');
  const currentNote = ref<string>('');

  /** 载入待匹配的字符串（无动画，重置为初始态） */
  function setInput(input: string) {
    state.input = input;
    state.chars = input.split('').map((ch, i) => ({
      id: nextId('bc'),
      char: ch,
      index: i,
      status: 'normal' as BracketCharStatus,
    }));
    state.stack = [];
    state.currentIndex = -1;
    state.result = 'idle';
    state.resultText = '';
    currentCode.value = 'bracket';
    currentNote.value = input ? '准备开始扫描' : '请输入括号串';
  }

  /** 生成括号匹配的动画步骤 */
  function run(): Step[] {
    const steps: Step[] = [];
    currentCode.value = 'bracket';
    state.result = 'idle';
    state.resultText = '';
    state.currentIndex = -1;

    // 本地模拟栈，便于生成步骤时预知栈顶
    const sim: { char: string; sourceIndex: number; id: string }[] = [];
    const chars = state.chars;

    // Step: 初始化空栈
    steps.push({
      codeLine: 2,
      note: '初始化一个空栈',
      action: () => {
        state.stack = [];
        state.currentIndex = -1;
        state.chars.forEach((c) => (c.status = 'normal'));
        currentNote.value = '初始化空栈 S';
      },
    });

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i].char;

      // 非括号字符：跳过
      if (!BRACKETS.has(ch)) {
        steps.push({
          codeLine: 3,
          note: `字符 '${ch}' 不是括号，跳过`,
          action: () => {
            state.chars.forEach((c) => {
              if (c.status === 'current') c.status = 'normal';
            });
            state.currentIndex = i;
            if (state.chars[i] && state.chars[i].status === 'normal') {
              state.chars[i].status = 'skipped';
            }
            currentNote.value = `'${ch}' 不是括号，跳过`;
          },
        });
        continue;
      }

      // Step: 扫描到当前字符
      steps.push({
        codeLine: 3,
        note: `扫描第 ${i + 1} 个字符 '${ch}'`,
        action: () => {
          state.chars.forEach((c) => {
            if (c.status === 'current') c.status = 'normal';
          });
          state.stack.forEach((s) => {
            if (s.status !== 'normal') s.status = 'normal';
          });
          state.currentIndex = i;
          if (state.chars[i] && state.chars[i].status === 'normal') {
            state.chars[i].status = 'current';
          }
          currentNote.value = `扫描到 '${ch}'`;
        },
      });

      // 左括号：入栈
      if (OPEN.has(ch)) {
        const itemId = nextId('bs');
        sim.push({ char: ch, sourceIndex: i, id: itemId });
        steps.push({
          codeLine: 5,
          note: `'${ch}' 是左括号，入栈`,
          action: () => {
            state.stack.push({ id: itemId, char: ch, sourceIndex: i, status: 'pushing' });
            currentNote.value = `左括号 '${ch}' 入栈`;
          },
        });
        continue;
      }

      // 右括号：先看栈是否为空
      steps.push({
        codeLine: 6,
        note: `'${ch}' 是右括号，准备与栈顶比对`,
        action: () => {
          currentNote.value = `'${ch}' 是右括号，检查栈顶`;
        },
      });

      if (sim.length === 0) {
        steps.push({
          codeLine: 7,
          note: '栈为空，右括号多余，匹配失败',
          action: () => {
            if (state.chars[i]) state.chars[i].status = 'error';
            state.result = 'mismatch';
            state.resultText = `❌ 第 ${i + 1} 个字符 '${ch}' 多余：栈中已无左括号`;
            currentNote.value = '栈为空，出现多余的右括号，匹配失败';
          },
        });
        return steps;
      }

      const top = sim[sim.length - 1];
      const topChar = top.char;
      const matched = PAIR[ch] === topChar;

      // Step: 弹出栈顶
      steps.push({
        codeLine: 8,
        note: `弹出栈顶 '${topChar}'`,
        action: () => {
          const popped = state.stack[state.stack.length - 1];
          if (popped) popped.status = 'popping';
          currentNote.value = `弹出栈顶 '${topChar}'`;
        },
      });

      sim.pop();

      if (!matched) {
        steps.push({
          codeLine: 9,
          note: `'${topChar}' 与 '${ch}' 不匹配`,
          action: () => {
            state.stack.pop();
            if (state.chars[i]) state.chars[i].status = 'error';
            if (state.chars[top.sourceIndex]) state.chars[top.sourceIndex].status = 'error';
            state.result = 'mismatch';
            state.resultText = `❌ '${topChar}' 与 '${ch}' 类型不匹配`;
            currentNote.value = `'${topChar}' 与 '${ch}' 不匹配，匹配失败`;
          },
        });
        return steps;
      }

      steps.push({
        codeLine: 9,
        note: `'${topChar}' 与 '${ch}' 匹配成功`,
        action: () => {
          state.stack.pop();
          if (state.chars[i]) state.chars[i].status = 'matched';
          if (state.chars[top.sourceIndex]) state.chars[top.sourceIndex].status = 'matched';
          currentNote.value = `✅ '${topChar}' 与 '${ch}' 匹配`;
        },
      });
    }

    // 收尾：扫描结束检查栈是否为空
    steps.push({
      codeLine: 12,
      note: '扫描结束，检查栈是否为空',
      action: () => {
        state.currentIndex = -1;
        state.chars.forEach((c) => {
          if (c.status === 'current') c.status = 'normal';
        });
        if (state.stack.length === 0) {
          state.result = 'matched';
          state.resultText = '✅ 括号完全匹配';
          currentNote.value = '栈为空，括号完全匹配';
        } else {
          state.result = 'unclosed';
          state.resultText = `❌ 还有 ${state.stack.length} 个左括号未闭合`;
          state.stack.forEach((s) => (s.status = 'active'));
          currentNote.value = `栈中仍有 ${state.stack.length} 个左括号，匹配失败`;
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
    run,
    clear,
  };
}
