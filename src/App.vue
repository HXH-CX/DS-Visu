<script setup lang="ts">
/**
 * App.vue — 根组件
 * 负责首页 ↔ 工作台的切换
 */
import { ref } from 'vue';
import HomeView from '@/components/home/HomeView.vue';
import { useTheme } from '@/composables/useTheme';

type Page = 'home' | 'workspace';
type WorkspaceType = 'sequence' | 'linked' | null;

const { theme } = useTheme();
const currentPage = ref<Page>('home');
const workspaceType = ref<WorkspaceType>(null);

function goToWorkspace(type: 'sequence' | 'linked') {
  workspaceType.value = type;
  currentPage.value = 'workspace';
}

function goHome() {
  currentPage.value = 'home';
  workspaceType.value = null;
}
</script>

<template>
  <HomeView
    v-if="currentPage === 'home'"
    @enter="goToWorkspace"
  />

  <!-- 工作台占位页面 -->
  <div
    v-else
    class="min-h-screen flex flex-col items-center justify-center text-center px-8 relative overflow-hidden transition-colors duration-500"
    :class="theme === 'dark'
      ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950'
      : 'bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100'"
  >
    <div
      class="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl"
      :class="theme === 'dark' ? 'bg-blue-500 opacity-20' : 'bg-blue-300 opacity-40'"
    />
    <div
      class="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl"
      :class="theme === 'dark' ? 'bg-violet-500 opacity-20' : 'bg-indigo-300 opacity-40'"
    />

    <div class="relative z-10 mb-10">
      <div
        class="w-24 h-24 rounded-3xl mx-auto mb-8 flex items-center justify-center shadow-2xl"
        :class="workspaceType === 'sequence'
          ? 'bg-gradient-to-br from-blue-500 to-cyan-400 shadow-blue-500/30'
          : 'bg-gradient-to-br from-violet-500 to-fuchsia-400 shadow-violet-500/30'"
      >
        <svg v-if="workspaceType === 'sequence'" width="44" height="44" viewBox="0 0 32 32" fill="none">
          <rect x="1" y="4" width="9" height="24" rx="2" fill="white" fill-opacity="0.95" />
          <rect x="11.5" y="4" width="9" height="24" rx="2" fill="white" fill-opacity="0.75" />
          <rect x="22" y="4" width="9" height="24" rx="2" fill="white" fill-opacity="0.55" />
        </svg>
        <svg v-else width="44" height="44" viewBox="0 0 36 32" fill="none">
          <rect x="1" y="8" width="12" height="16" rx="2" fill="white" fill-opacity="0.95" />
          <rect x="23" y="8" width="12" height="16" rx="2" fill="white" fill-opacity="0.75" />
          <path d="M13 16 L23 16" stroke="white" stroke-width="2.5" marker-end="url(#warr2)" />
          <defs>
            <marker id="warr2" markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto">
              <path d="M0,0 L6,2.5 L0,5 Z" fill="white" />
            </marker>
          </defs>
        </svg>
      </div>

      <h2
        class="text-4xl font-black mb-3 transition-colors"
        :class="theme === 'dark' ? 'text-white' : 'text-slate-800'"
      >
        {{ workspaceType === 'sequence' ? '顺序表' : '单链表' }} 工作台
      </h2>
      <p
        class="text-lg mb-10 transition-colors"
        :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
      >
        正在开发中，下一个迭代实现 🔧
      </p>

      <button
        class="px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 via-violet-500 to-pink-500 text-white font-semibold shadow-xl shadow-violet-500/30 hover:shadow-violet-500/50 transition-all hover:-translate-y-0.5"
        @click="goHome"
      >
        ← 返回首页
      </button>
    </div>
  </div>
</template>
