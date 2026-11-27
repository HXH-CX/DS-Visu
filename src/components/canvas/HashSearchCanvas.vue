<script setup lang="ts">
/**
 * HashSearchCanvas.vue — 哈希表（链地址法）查找画布
 *
 * 左侧为桶下标，右侧为挂在该桶上的单链；
 * 查找时先高亮目标桶，再沿链逐个比较。
 */
import { computed } from 'vue';
import type { SearchState, SearchCellStatus } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{ state: SearchState }>();
const { theme } = useTheme();

// ========== 尺寸 ==========
const ROW_H = 48;
const TOP = 88;
const ENTRY_W = 46;
const ENTRY_H = 28;
const STEP = 66;

const buckets = computed(() => props.state.hash.buckets);
const bucketCount = computed(() => buckets.value.length);
const maxChain = computed(() =>
  buckets.value.reduce((m, b) => Math.max(m, b.entries.length), 0)
);

function rowY(i: number) {
  return TOP + i * ROW_H;
}
function entryX(j: number) {
  return 76 + j * STEP;
}

const svgWidth = computed(() =>
  Math.max(620, 76 + maxChain.value * STEP + 70)
);
const svgHeight = computed(() => TOP + bucketCount.value * ROW_H + 52);

const result = computed(() => {
  const d = theme.value === 'dark';
  const failColor = d ? '#F87171' : '#DC2626';
  const okColor = d ? '#34D399' : '#059669';
  const neutral = d ? '#64748B' : '#94A3B8';
  if (props.state.hash.found === null) {
    return { text: '尚未开始查找', color: neutral };
  }
  if (props.state.hash.found) {
    return { text: `查找成功：命中关键字 ${props.state.target ?? ''}`, color: okColor };
  }
  return { text: `查找失败：哈希表中不存在 ${props.state.target ?? ''}`, color: failColor };
});

// ========== 颜色 ==========
function cellColors(s: SearchCellStatus) {
  const d = theme.value === 'dark';
  switch (s) {
    case 'comparing':
      return d
        ? { f: '#78350F', o: '#FBBF24', t: '#FDE68A' }
        : { f: '#FEF3C7', o: '#D97706', t: '#78350F' };
    case 'found':
      return d
        ? { f: '#064E3B', o: '#34D399', t: '#A7F3D0' }
        : { f: '#D1FAE5', o: '#059669', t: '#064E3B' };
    case 'excluded':
      return d
        ? { f: '#1E293B', o: '#334155', t: '#475569' }
        : { f: '#F1F5F9', o: '#E2E8F0', t: '#CBD5E1' };
    default:
      return d
        ? { f: '#1E3A5F', o: '#60A5FA', t: '#DBEAFE' }
        : { f: '#DBEAFE', o: '#3B82F6', t: '#1E40AF' };
  }
}

const infoColor = computed(() => (theme.value === 'dark' ? '#94A3B8' : '#64748B'));
const targetColor = computed(() => (theme.value === 'dark' ? '#FBBF24' : '#B45309'));
const nullColor = computed(() => (theme.value === 'dark' ? '#64748B' : '#94A3B8'));
const arrowColor = computed(() => (theme.value === 'dark' ? '#64748B' : '#94A3B8'));
const emptyColor = computed(() => (theme.value === 'dark' ? '#64748B' : '#94A3B8'));
</script>

<template>
  <div class="w-full h-full overflow-auto p-4">
    <svg
      :width="svgWidth"
      :height="svgHeight"
      class="block mx-auto"
      :style="{ maxWidth: '100%' }"
    >
      <!-- 顶部信息 -->
      <text
        x="18"
        y="20"
        font-size="12"
        font-weight="600"
        font-family="JetBrains Mono, monospace"
        :fill="infoColor"
      >
        哈希表 · 链地址法 · 桶数 = {{ bucketCount }} · 比较 = {{ state.comparisons }}
      </text>
      <text x="18" y="40" font-size="12" font-family="JetBrains Mono, monospace" :fill="infoColor">
        哈希函数 h(key) = key % {{ bucketCount || 7 }}
      </text>
      <text
        x="18"
        y="62"
        font-size="13"
        font-weight="700"
        font-family="JetBrains Mono, monospace"
        :fill="targetColor"
      >
        查找目标 key = {{ state.target ?? '—' }}
      </text>

      <!-- 空状态 -->
      <text
        v-if="bucketCount === 0"
        :x="svgWidth / 2"
        :y="TOP + 40"
        text-anchor="middle"
        font-size="15"
        :fill="emptyColor"
      >
        暂无数据 · 请在左侧选择示例或随机生成
      </text>

      <!-- 桶 + 链 -->
      <g v-for="bucket in buckets" :key="bucket.index">
        <!-- 桶下标 -->
        <rect
          :x="30"
          :y="rowY(bucket.index) + 2"
          width="30"
          height="28"
          rx="7"
          :fill="cellColors(bucket.status).f"
          :stroke="cellColors(bucket.status).o"
          stroke-width="2"
          class="transition-all duration-300"
        />
        <text
          :x="45"
          :y="rowY(bucket.index) + 21"
          text-anchor="middle"
          font-size="12"
          font-weight="700"
          font-family="JetBrains Mono, monospace"
          :fill="cellColors(bucket.status).t"
          class="transition-all duration-300 select-none"
        >
          {{ bucket.index }}
        </text>

        <!-- 空桶 -->
        <text
          v-if="bucket.entries.length === 0"
          x="80"
          :y="rowY(bucket.index) + 21"
          font-size="12"
          font-family="JetBrains Mono, monospace"
          :fill="nullColor"
        >
          NULL
        </text>

        <!-- 链上的结点 -->
        <g v-for="(entry, j) in bucket.entries" :key="`${bucket.index}-${entry.key}`">
          <rect
            :x="entryX(j)"
            :y="rowY(bucket.index) + 2"
            :width="ENTRY_W"
            :height="ENTRY_H"
            rx="6"
            :fill="cellColors(entry.status).f"
            :stroke="cellColors(entry.status).o"
            stroke-width="2"
            class="transition-all duration-300"
          />
          <text
            :x="entryX(j) + ENTRY_W / 2"
            :y="rowY(bucket.index) + 21"
            text-anchor="middle"
            font-size="13"
            font-weight="700"
            font-family="JetBrains Mono, monospace"
            :fill="cellColors(entry.status).t"
            class="transition-all duration-300 select-none"
          >
            {{ entry.key }}
          </text>
          <text
            :x="entryX(j) + ENTRY_W + 10"
            :y="rowY(bucket.index) + 21"
            text-anchor="middle"
            font-size="12"
            font-family="JetBrains Mono, monospace"
            :fill="arrowColor"
          >
            →
          </text>
        </g>

        <!-- 链尾 NULL -->
        <text
          v-if="bucket.entries.length > 0"
          :x="entryX(bucket.entries.length - 1) + ENTRY_W + 20"
          :y="rowY(bucket.index) + 21"
          font-size="12"
          font-family="JetBrains Mono, monospace"
          :fill="nullColor"
        >
          NULL
        </text>
      </g>

      <!-- 结果 -->
      <text
        x="18"
        :y="TOP + bucketCount * ROW_H + 24"
        font-size="13"
        font-family="JetBrains Mono, monospace"
        :fill="result.color"
      >
        {{ result.text }}
      </text>
    </svg>
  </div>
</template>
