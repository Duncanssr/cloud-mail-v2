<template>
  <div class="modern-header">
    <div class="header-left">
      <hanburger @click="changeAside" class="menu-toggle"></hanburger>
      <div class="page-title">{{ $t(route.meta.title) }}</div>
    </div>

    <div class="header-center">
      <div v-perm="'email:send'" class="compose-btn" @click="openSend">
        <Icon icon="material-symbols:edit-outline-sharp" width="20" height="20"/>
        <span class="compose-text">写邮件</span>
      </div>
    </div>

    <div class="header-right">
      <div class="toolbar-actions">
        <el-dropdown>
          <div class="action-btn">
            <Icon icon="carbon:ibm-watson-language-translator" width="18" height="18"/>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="changeLang('zh')">简体中文</el-dropdown-item>
              <el-dropdown-item @click="changeLang('zhTW')">繁體中文</el-dropdown-item>
              <el-dropdown-item @click="changeLang('en')">English</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <div class="action-btn" @click="openDark($event)">
          <Icon v-if="uiStore.dark" icon="mingcute:sun-fill" width="18" height="18"/>
          <Icon v-else icon="solar:moon-linear" width="18" height="18"/>
        </div>

        <div class="action-btn" @click="openNotice">
          <Icon icon="streamline-plump:announcement-megaphone" width="18" height="18"/>
        </div>
      </div>
      <el-dropdown :teleported="false" popper-class="user-dropdown">
        <div class="user-profile">
          <div class="user-avatar">
            {{ formatName(userStore.user.email) }}
          </div>
          <div class="user-info">
            <div class="user-name">{{ userStore.user.name }}</div>
            <div class="user-role">{{ $t(userStore.user.role.name) }}</div>
          </div>
          <Icon class="dropdown-icon" icon="mingcute:down-small-fill" width="16" height="16"/>
        </div>
        <template #dropdown>
          <div class="user-dropdown-content">
            <div class="user-header">
              <div class="user-avatar-large">
                {{ formatName(userStore.user.email) }}
              </div>
              <div class="user-details">
                <div class="user-name-large">{{ userStore.user.name }}</div>
                <div class="user-email" @click="copyEmail(userStore.user.email)">
                  {{ userStore.user.email }}
                </div>
                <div class="user-role-tag">
                  <el-tag size="small">{{ $t(userStore.user.role.name) }}</el-tag>
                </div>
              </div>
            </div>

            <div class="user-stats">
              <div class="stat-item">
                <span class="stat-label">{{ $t('sendCount') }}</span>
                <div class="stat-value">
                  <span v-if="sendCount">{{ sendCount }}</span>
                  <el-tag size="small" v-if="!hasPerm('email:send')">{{ sendType }}</el-tag>
                  <el-tag size="small" v-else>{{ sendType }}</el-tag>
                </div>
              </div>
              <div class="stat-item">
                <span class="stat-label">{{ $t('accountCount') }}</span>
                <div class="stat-value">
                  <el-tag size="small" v-if="settingStore.settings.manyEmail || settingStore.settings.addEmail">
                    {{ $t('disabled') }}
                  </el-tag>
                  <span v-else-if="accountCount && hasPerm('account:add')">{{ $t('totalUserAccount', {msg: accountCount}) }}</span>
                  <el-tag size="small" v-else-if="!accountCount && hasPerm('account:add')">{{ $t('unlimited') }}</el-tag>
                  <el-tag size="small" v-else-if="!hasPerm('account:add')">{{ $t('unauthorized') }}</el-tag>
                </div>
              </div>
            </div>

            <div class="user-actions">
              <el-button type="primary" :loading="logoutLoading" @click="clickLogout" size="small">
                {{ $t('logOut') }}
              </el-button>
            </div>
          </div>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import router from "@/router";
import hanburger from '@/components/hamburger/index.vue'
import {logout} from "@/request/login.js";
import {Icon} from "@iconify/vue";
import {useUiStore} from "@/store/ui.js";
import {useUserStore} from "@/store/user.js";
import {useRoute} from "vue-router";
import {computed, ref} from "vue";
import {useSettingStore} from "@/store/setting.js";
import {hasPerm} from "@/perm/perm.js"
import {useI18n} from "vue-i18n";
import {copyText} from "@/utils/clipboard-utils.js";
import {setExtend} from "@/utils/day.js"

const {t} = useI18n();
const route = useRoute();
const settingStore = useSettingStore();
const userStore = useUserStore();
const uiStore = useUiStore();
const logoutLoading = ref(false)

const accountCount = computed(() => {
  return userStore.user.role.accountCount
})

const sendType = computed(() => {

  if (settingStore.settings.send === 1) {
    return t('disabled')
  }

  if (!hasPerm('email:send')) {
    return t('unauthorized')
  }

  if (userStore.user.role.sendType === 'ban') {
    return t('sendBanned')
  }

  if (!userStore.user.role.sendCount) {
    return t('unlimited')
  }

  if (userStore.user.role.sendType === 'day') {
    return t('daily')
  }

  if (userStore.user.role.sendType === 'count') {
    return t('total')
  }
})

const sendCount = computed(() => {


  if (!hasPerm('email:send')) {
    return null
  }

  if (userStore.user.role.sendType === 'ban') {
    return null
  }

  if (!userStore.user.role.sendCount) {
    return null
  }

  if (settingStore.settings.send === 1) {
    return null
  }

  return userStore.user.sendCount + '/' + userStore.user.role.sendCount
})

async function copyEmail(email) {
  try {
    await copyText(email);
    ElMessage({
      message: t('copySuccessMsg'),
      type: 'success',
      plain: true,
    })
  } catch (err) {
    console.error(`${t('copyFailMsg')}:`, err);
    ElMessage({
      message: t('copyFailMsg'),
      type: 'error',
      plain: true,
    })
  }
}

function changeLang(lang) {
  setExtend(lang === 'en' ? 'en' : 'zh-cn')
  settingStore.lang = lang
}

function openNotice() {
  uiStore.showNotice()
}

function openDark(e) {

  const nextIsDark = !uiStore.dark
  const root = document.documentElement

  if (!document.startViewTransition) {
    switchDark(nextIsDark, root);
    return
  }

  const x = e.clientX
  const y = e.clientY

  const maxX = Math.max(x, window.innerWidth - x)
  const maxY = Math.max(y, window.innerHeight - y)
  const endRadius = Math.hypot(maxX, maxY)

  // 标记切换目标，供 CSS 选择器使用
  root.setAttribute('data-theme-to', nextIsDark ? 'dark' : 'light')
  root.style.setProperty('--vt-x', `${x}px`)
  root.style.setProperty('--vt-y', `${y}px`)
  root.style.setProperty('--vt-end-radius', `${endRadius + 10}px`)

  const transition = document.startViewTransition(() => {
    switchDark(nextIsDark, root);
  })

  transition.finished.finally(() => {
    // 清理标记
    root.removeAttribute('data-theme-to')
  })
}

function switchDark(nextIsDark, root) {
  root.setAttribute('class', nextIsDark ? 'dark' : '')
  uiStore.dark = nextIsDark
}

function openSend() {
  uiStore.writerRef.open()
}

function changeAside() {
  uiStore.asideShow = !uiStore.asideShow
}

function clickLogout() {
  logoutLoading.value = true
  logout().then(() => {
    localStorage.removeItem("token")
    router.replace('/login')
  }).finally(() => {
    logoutLoading.value = false
  })
}

function formatName(email) {
  return email[0]?.toUpperCase() || ''
}

</script>
<style>
.user-dropdown {
  color: var(--el-text-color-primary) !important;
  border-radius: 16px !important;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  backdrop-filter: blur(20px) !important;
  -webkit-backdrop-filter: blur(20px) !important;
}
</style>
<style lang="scss" scoped>
.modern-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  width: 100%;
  padding: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
  min-width: 0;

  .menu-toggle {
    flex-shrink: 0;
  }

  .page-title {
    font-size: 20px;
    font-weight: 700;
    color: var(--el-text-color-primary);
    letter-spacing: -0.5px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}

.header-center {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .compose-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    font-weight: 600;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
    }

    .compose-text {
      font-size: 14px;

      @media (max-width: 768px) {
        display: none;
      }
    }
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-right: 16px;

  .action-btn {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    color: var(--el-text-color-regular);

    &:hover {
      background: rgba(102, 126, 234, 0.1);
      color: var(--el-color-primary);
      transform: scale(1.05);
    }
  }
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(102, 126, 234, 0.1);
  }

  .user-avatar {
    width: 36px;
    height: 36px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 14px;
  }

  .user-info {
    display: flex;
    flex-direction: column;
    min-width: 0;

    @media (max-width: 768px) {
      display: none;
    }

    .user-name {
      font-size: 14px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .user-role {
      font-size: 12px;
      color: var(--el-text-color-regular);
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }

  .dropdown-icon {
    color: var(--el-text-color-regular);
    transition: transform 0.3s ease;

    @media (max-width: 768px) {
      display: none;
    }
  }

  &:hover .dropdown-icon {
    transform: rotate(180deg);
  }
}

.user-dropdown-content {
  width: 280px;
  padding: 20px;

  .user-header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;

    .user-avatar-large {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 18px;
      flex-shrink: 0;
    }

    .user-details {
      flex: 1;
      min-width: 0;

      .user-name-large {
        font-size: 16px;
        font-weight: 600;
        color: var(--el-text-color-primary);
        margin-bottom: 4px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .user-email {
        font-size: 14px;
        color: var(--el-text-color-regular);
        cursor: pointer;
        margin-bottom: 8px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;

        &:hover {
          color: var(--el-color-primary);
        }
      }

      .user-role-tag {
        display: flex;
      }
    }
  }

  .user-stats {
    border-top: 1px solid var(--el-border-color-lighter);
    border-bottom: 1px solid var(--el-border-color-lighter);
    padding: 16px 0;
    margin-bottom: 16px;

    .stat-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      &:last-child {
        margin-bottom: 0;
      }

      .stat-label {
        font-size: 14px;
        color: var(--el-text-color-regular);
      }

      .stat-value {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        font-weight: 500;
        color: var(--el-text-color-primary);
      }
    }
  }

  .user-actions {
    .el-button {
      width: 100%;
      border-radius: 10px;
      height: 36px;
    }
  }
}


</style>
