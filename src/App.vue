<script setup lang="ts">
/**
 * App.vue — 根组件
 * 负责首页 ↔ 工作台的切换
 */
import { ref } from 'vue';
import HomeView from '@/components/home/HomeView.vue';
import WorkspaceView from '@/components/workspace/WorkspaceView.vue';

type Page = 'home' | 'workspace';
type WorkspaceType = 'sequence' | 'linked' | 'stack' | 'queue' | 'app' | 'tree' | 'sort' | 'graph' | 'search' | null;

const currentPage = ref<Page>('home');
const workspaceType = ref<WorkspaceType>(null);

function goToWorkspace(type: 'sequence' | 'linked' | 'stack' | 'queue' | 'app' | 'tree' | 'sort' | 'graph' | 'search') {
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

  <WorkspaceView
    v-else
    :initial-tab="workspaceType ?? 'sequence'"
    @back="goHome"
  />
</template>
