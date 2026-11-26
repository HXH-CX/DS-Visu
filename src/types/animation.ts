/**
 * types/animation.ts — 动画引擎相关类型
 */

export type SpeedKey = '0.5x' | '1x' | '1.5x' | '2x';

export const SPEED_MAP: Record<SpeedKey, number> = {
  '0.5x': 2000,
  '1x': 1000,
  '1.5x': 667,
  '2x': 500,
};

/**
 * 单个动画步骤
 * 每个 Step 对应 C 伪代码中的一行
 */
export interface Step {
  /** 执行该步骤：更新状态（被 Vue 响应式捕获，触发 SVG 过渡） */
  action: () => void;
  /** 对应的 C 伪代码行号（1-based，用于 CodePanel 高亮） */
  codeLine: number;
  /** 中文注释（显示在代码面板下方） */
  note: string;
}

export interface AnimationState {
  isPlaying: boolean;
  isPaused: boolean;
  currentStepIndex: number;
  speed: SpeedKey;
  totalSteps: number;
}
