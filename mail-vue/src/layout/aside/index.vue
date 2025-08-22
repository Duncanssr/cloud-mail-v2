<template>
  <div class="modern-sidebar">
    <div class="sidebar-header">
      <div class="logo-section">
        <div class="logo-icon">
          <Icon icon="mdi:email-outline" width="28" height="28" />
        </div>
        <div class="logo-text">{{settingStore.settings.title}}</div>
      </div>
    </div>

    <div class="sidebar-content">
      <nav class="navigation">
        <div class="nav-section">
          <div class="nav-item" @click="router.push({name: 'email'})"
               :class="route.meta.name === 'email' ? 'active' : ''">
            <Icon icon="hugeicons:mailbox-01" width="20" height="20" />
            <span class="nav-text">{{$t('inbox')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'send'})" v-perm="'email:send'"
               :class="route.meta.name === 'send' ? 'active' : ''">
            <Icon icon="cil:send" width="20" height="20" />
            <span class="nav-text">{{$t('sent')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'draft'})" v-perm="'email:send'"
               :class="route.meta.name === 'draft' ? 'active' : ''">
            <Icon icon="ep:document" width="19" height="19" />
            <span class="nav-text">{{$t('drafts')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'star'})"
               :class="route.meta.name === 'star' ? 'active' : ''">
            <Icon icon="solar:star-line-duotone" width="20" height="20" />
            <span class="nav-text">{{$t('starred')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'setting'})"
               :class="route.meta.name === 'setting' ? 'active' : ''">
            <Icon icon="fluent:settings-48-regular" width="20" height="20" />
            <span class="nav-text">{{$t('settings')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'send-permission-apply'})" v-perm="'send-permission:apply'"
               :class="route.meta.name === 'send-permission-apply' ? 'active' : ''">
            <Icon icon="material-symbols:mail-lock-outline" width="20" height="20" />
            <span class="nav-text">申请发件权限</span>
          </div>
        </div>
        <div class="nav-section" v-perm="['all-email:query','user:query','role:query','setting:query','analysis:query','reg-key:query']">
          <div class="section-title">{{$t('manage')}}</div>
          <div class="nav-item" @click="router.push({name: 'analysis'})" v-perm="'analysis:query'"
               :class="route.meta.name === 'analysis' ? 'active' : ''">
            <Icon icon="fluent:data-pie-20-regular" width="20" height="20" />
            <span class="nav-text">{{$t('analytics')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'user'})" v-perm="'user:query'"
               :class="route.meta.name === 'user' ? 'active' : ''">
            <Icon icon="si:user-alt-2-line" width="20" height="20" />
            <span class="nav-text">{{$t('allUsers')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'all-email'})" v-perm="'all-email:query'"
               :class="route.meta.name === 'all-email' ? 'active' : ''">
            <Icon icon="fluent:mail-list-28-regular" width="20" height="20" />
            <span class="nav-text">{{$t('allMail')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'role'})" v-perm="'role:query'"
               :class="route.meta.name === 'role' ? 'active' : ''">
            <Icon icon="fluent:lock-closed-16-regular" width="20" height="20" />
            <span class="nav-text">{{$t('permissions')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'reg-key'})" v-perm="'reg-key:query'"
               :class="route.meta.name === 'reg-key' ? 'active' : ''">
            <Icon icon="fluent:fingerprint-20-filled" width="20" height="20" />
            <span class="nav-text">{{$t('inviteCode')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'sys-setting'})" v-perm="'setting:query'"
               :class="route.meta.name === 'sys-setting' ? 'active' : ''">
            <Icon icon="eos-icons:system-ok-outlined" width="20" height="20" />
            <span class="nav-text">{{$t('SystemSettings')}}</span>
          </div>
          <div class="nav-item" @click="router.push({name: 'send-permission-manage'})" v-perm="'send-permission:manage'"
               :class="route.meta.name === 'send-permission-manage' ? 'active' : ''">
            <Icon icon="material-symbols:admin-panel-settings-outline" width="20" height="20" />
            <span class="nav-text">发件权限管理</span>
          </div>
        </div>
      </nav>
    </div>
  </div>
</template>

<script setup>
import router from "@/router/index.js";
import { useRoute } from "vue-router";
import {Icon} from "@iconify/vue";
import {useSettingStore} from "@/store/setting.js";

const settingStore = useSettingStore();
const route = useRoute();

</script>

<style lang="scss" scoped>
.modern-sidebar {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: transparent;
}

.sidebar-header {
  padding: 24px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  .dark & {
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;

  .logo-icon {
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  }

  .logo-text {
    font-size: 18px;
    font-weight: 700;
    color: var(--el-text-color-primary);
    letter-spacing: -0.5px;
  }
}

.sidebar-content {
  flex: 1;
  padding: 16px 0;
  overflow-y: auto;
}

.navigation {
  padding: 0 16px;
}

.nav-section {
  margin-bottom: 32px;

  &:last-child {
    margin-bottom: 0;
  }
}

.section-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--el-text-color-regular);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 12px;
  padding: 0 12px;
  opacity: 0.7;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  margin: 4px 0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: var(--el-text-color-primary);
  font-weight: 500;
  position: relative;

  &:hover {
    background: rgba(102, 126, 234, 0.1);
    transform: translateX(4px);

    .dark & {
      background: rgba(102, 126, 234, 0.15);
    }
  }

  &.active {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    transform: translateX(4px);

    &::before {
      content: '';
      position: absolute;
      left: -16px;
      top: 50%;
      transform: translateY(-50%);
      width: 4px;
      height: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 2px;
    }
  }

  .nav-text {
    font-size: 14px;
    user-select: none;
  }
}

@media (max-width: 768px) {
  .sidebar-header {
    padding: 20px 16px;
  }

  .navigation {
    padding: 0 12px;
  }

  .nav-item {
    padding: 10px 12px;
  }
}
</style>
