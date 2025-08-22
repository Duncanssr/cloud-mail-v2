<template>
  <div class="modern-layout">
    <aside
        class="sidebar"
        :class="uiStore.asideShow ? 'sidebar-show' : 'sidebar-hide'">
      <Aside />
    </aside>
    <div
        :class="(uiStore.asideShow && isMobile)? 'overlay-show':'overlay-hide'"
        @click="uiStore.asideShow = false"
    ></div>
    <div class="main-content">
      <header class="top-header">
        <Header />
      </header>
      <main class="content-area">
        <Main />
      </main>
    </div>
  </div>
  <writer ref="writerRef" />
</template>

<script setup>
import Aside from '@/layout/aside/index.vue'
import Header from '@/layout/header/index.vue'
import Main from '@/layout/main/index.vue'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import {useUiStore} from "@/store/ui.js";
import writer from '@/layout/write/index.vue'

const uiStore = useUiStore();
const writerRef = ref({})
const isMobile = ref(window.innerWidth < 1025)
const handleResize = () => {
  isMobile.value = window.innerWidth < 1025
  uiStore.asideShow = window.innerWidth > 1024;
}

onMounted(() => {
  uiStore.writerRef = writerRef

  window.addEventListener('resize', handleResize)
  handleResize()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.modern-layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  position: relative;
  overflow: hidden;

  .dark & {
    background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
  }
}

.sidebar {
  width: 280px;
  height: 100vh;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-right: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 100;

  .dark & {
    background: rgba(26, 26, 26, 0.95);
    border-right: 1px solid rgba(255, 255, 255, 0.1);
  }

  @media (max-width: 1024px) {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1000;
  }
}

.sidebar-hide {
  transform: translateX(-100%);

  @media (min-width: 1025px) {
    width: 0;
    transform: translateX(0);
  }
}

.sidebar-show {
  transform: translateX(0);
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: transparent;
}

.top-header {
  height: 70px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  padding: 0 24px;
  z-index: 50;

  .dark & {
    background: rgba(26, 26, 26, 0.8);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
}

.content-area {
  flex: 1;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  margin: 16px;
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);

  .dark & {
    background: rgba(26, 26, 26, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
}

.overlay-show {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 999;
  transition: all 0.3s ease;
}

.overlay-hide {
  display: none;
  pointer-events: none;
  opacity: 0;
}

@media (max-width: 768px) {
  .modern-layout {
    background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);

    .dark & {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    }
  }

  .content-area {
    margin: 8px;
    border-radius: 16px;
  }

  .top-header {
    height: 60px;
    padding: 0 16px;
  }
}
</style>
