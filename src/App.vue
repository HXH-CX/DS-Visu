<script setup lang="ts">
/**
 * App.vue — 根组件
 * 负责首页 ↔ 工作台的切换
 */
import { ref } from 'vue';
import HomeView from '@/components/home/HomeView.vue';
import WorkspaceView from '@/components/workspace/WorkspaceView.vue';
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

  <!-- 顺序表工作台 -->
  <WorkspaceView
    v-else-if="workspaceType === 'sequence'"
    initial-tab="sequence"
    @back="goHome"
  />

  <!-- 链表占位工作台 -->
  <div
    v-else
    class="min-h-screen flex flex-col items-center justify-center text-center px-8 relative overflow-hidden transition-colors duration-500"
    :class="theme === 'dark'
      ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950'
      : 'bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100'"
  >
    <div
      class="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl"
      :class="theme === 'dark' ? 'bg-violet-500 opacity-20' : 'bg-violet-300 opacity-40'"
    />
    <div
      class="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl"
      :class="theme === 'dark' ? 'bg-fuchsia-500 opacity-20' : 'bg-fuchsia-300 opacity-40'"
    />

    <div class="relative z-10">
      <h2
        class="text-4xl font-black mb-3 transition-colors"
        :class="theme === 'dark' ? 'text-white' : 'text-slate-800'"
      >
        单链表工作台
      </h2>
      <p
        class="text-lg mb-8 transition-colors"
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
