<template>
  <div class="send-permission-apply">
    <div class="page-header">
      <h1 class="title">申请发件权限</h1>
      <p class="subtitle">申请获得邮件发送功能的权限</p>
    </div>

    <div class="application-card" v-if="!hasApplication">
      <div class="card-header">
        <div class="icon">
          <Icon icon="material-symbols:mail-outline" width="32" height="32"/>
        </div>
        <div class="header-text">
          <h3>发件权限申请</h3>
          <p>请详细说明您需要发件权限的原因</p>
        </div>
      </div>
      
      <div class="card-body">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
          <el-form-item label="申请原因" prop="reason">
            <el-input
              v-model="form.reason"
              type="textarea"
              :rows="6"
              placeholder="请详细说明您需要发件权限的原因，例如工作需要、项目需求等..."
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
        </el-form>
      </div>
      
      <div class="card-footer">
        <el-button type="primary" @click="submitApplication" :loading="submitting" size="large">
          提交申请
        </el-button>
      </div>
    </div>

    <div class="status-card" v-else>
      <div class="status-header">
        <div class="status-icon" :class="statusClass">
          <Icon :icon="statusIcon" width="48" height="48"/>
        </div>
        <div class="status-text">
          <h3>{{ statusTitle }}</h3>
          <p>{{ statusDescription }}</p>
        </div>
      </div>
      
      <div class="application-details">
        <div class="detail-item">
          <span class="label">申请时间：</span>
          <span class="value">{{ formatTime(application.requestTime) }}</span>
        </div>
        <div class="detail-item">
          <span class="label">申请原因：</span>
          <span class="value">{{ application.reason }}</span>
        </div>
        <div class="detail-item" v-if="application.reviewTime">
          <span class="label">审核时间：</span>
          <span class="value">{{ formatTime(application.reviewTime) }}</span>
        </div>
        <div class="detail-item" v-if="application.adminNote">
          <span class="label">管理员备注：</span>
          <span class="value">{{ application.adminNote }}</span>
        </div>
      </div>
      
      <div class="card-footer" v-if="application.status === 0">
        <el-button @click="withdrawApplication" type="danger" plain>
          撤回申请
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Icon } from '@iconify/vue'
import { applyForSendPermission, getMyApplication, withdrawApplication as withdrawApp } from '@/request/send-permission'
import dayjs from 'dayjs'

const form = reactive({
  reason: ''
})

const rules = {
  reason: [
    { required: true, message: '请输入申请原因', trigger: 'blur' },
    { min: 10, message: '申请原因至少需要10个字符', trigger: 'blur' }
  ]
}

const formRef = ref()
const submitting = ref(false)
const application = ref(null)

const hasApplication = computed(() => !!application.value)

const statusClass = computed(() => {
  if (!application.value) return ''
  switch (application.value.status) {
    case 0: return 'pending'
    case 1: return 'approved'
    case 2: return 'rejected'
    default: return ''
  }
})

const statusIcon = computed(() => {
  if (!application.value) return ''
  switch (application.value.status) {
    case 0: return 'material-symbols:pending-outline'
    case 1: return 'material-symbols:check-circle-outline'
    case 2: return 'material-symbols:cancel-outline'
    default: return ''
  }
})

const statusTitle = computed(() => {
  if (!application.value) return ''
  switch (application.value.status) {
    case 0: return '申请审核中'
    case 1: return '申请已批准'
    case 2: return '申请被拒绝'
    default: return ''
  }
})

const statusDescription = computed(() => {
  if (!application.value) return ''
  switch (application.value.status) {
    case 0: return '您的发件权限申请正在审核中，请耐心等待管理员处理'
    case 1: return '恭喜！您的发件权限申请已被批准，现在可以发送邮件了'
    case 2: return '很抱歉，您的发件权限申请被拒绝，请查看管理员备注'
    default: return ''
  }
})

const submitApplication = async () => {
  try {
    await formRef.value.validate()
    submitting.value = true
    
    await applyForSendPermission(form.reason)
    ElMessage.success('申请提交成功，请等待管理员审核')
    
    // 重新获取申请状态
    await loadApplication()
  } catch (error) {
    console.error('提交申请失败:', error)
    ElMessage.error(error.message || '提交申请失败')
  } finally {
    submitting.value = false
  }
}

const withdrawApplication = async () => {
  try {
    await withdrawApp(application.value.permissionId)
    ElMessage.success('申请已撤回')
    application.value = null
  } catch (error) {
    console.error('撤回申请失败:', error)
    ElMessage.error(error.message || '撤回申请失败')
  }
}

const loadApplication = async () => {
  try {
    const result = await getMyApplication()
    application.value = result
  } catch (error) {
    console.error('获取申请状态失败:', error)
  }
}

const formatTime = (time) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

onMounted(() => {
  loadApplication()
})
</script>

<style lang="scss" scoped>
.send-permission-apply {
  padding: 32px;
  max-width: 800px;
  margin: 0 auto;
  
  @media (max-width: 768px) {
    padding: 20px;
  }
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
  
  .title {
    font-size: 32px;
    font-weight: 700;
    color: var(--el-text-color-primary);
    margin: 0 0 12px 0;
    letter-spacing: -1px;
  }
  
  .subtitle {
    font-size: 16px;
    color: var(--el-text-color-regular);
    margin: 0;
    opacity: 0.8;
  }
}

.application-card,
.status-card {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  
  .dark & {
    background: rgba(26, 26, 26, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 32px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  
  .dark & {
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }
  
  .icon {
    width: 64px;
    height: 64px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    flex-shrink: 0;
  }
  
  .header-text {
    h3 {
      font-size: 24px;
      font-weight: 700;
      color: var(--el-text-color-primary);
      margin: 0 0 8px 0;
    }
    
    p {
      font-size: 16px;
      color: var(--el-text-color-regular);
      margin: 0;
      opacity: 0.8;
    }
  }
}

.card-body {
  padding: 32px;
}

.card-footer {
  padding: 24px 32px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
  
  .dark & {
    border-top: 1px solid rgba(255, 255, 255, 0.05);
  }
}

.status-header {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 32px;
  
  .status-icon {
    width: 80px;
    height: 80px;
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    
    &.pending {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }
    
    &.approved {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }
    
    &.rejected {
      background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
      color: white;
    }
  }
  
  .status-text {
    h3 {
      font-size: 28px;
      font-weight: 700;
      color: var(--el-text-color-primary);
      margin: 0 0 8px 0;
    }
    
    p {
      font-size: 16px;
      color: var(--el-text-color-regular);
      margin: 0;
      line-height: 1.5;
    }
  }
}

.application-details {
  padding: 0 32px 32px 32px;
  
  .detail-item {
    display: flex;
    margin-bottom: 16px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .label {
      font-weight: 600;
      color: var(--el-text-color-primary);
      min-width: 120px;
      flex-shrink: 0;
    }
    
    .value {
      color: var(--el-text-color-regular);
      flex: 1;
      word-break: break-word;
    }
  }
}
</style>
