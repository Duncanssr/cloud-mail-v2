<template>
  <div class="send-permission-manage">
    <div class="page-header">
      <div class="header-title">
        <h1 class="title">发件权限管理</h1>
        <p class="subtitle">审核和管理用户的发件权限申请</p>
      </div>
    </div>
    
    <div class="filters-section">
      <div class="filter-controls">
        <el-select v-model="params.status" placeholder="状态筛选" size="large" class="status-filter" @change="search">
          <el-option label="全部" :value="-1"/>
          <el-option label="待审核" :value="0"/>
          <el-option label="已批准" :value="1"/>
          <el-option label="已拒绝" :value="2"/>
        </el-select>
        
        <div class="action-buttons">
          <el-button @click="refresh" size="large" class="action-btn">
            <Icon icon="ion:reload" width="18" height="18"/>
            刷新
          </el-button>
        </div>
      </div>
    </div>

    <div class="table-container">
      <div class="loading-overlay" :class="loading ? 'loading-show' : 'loading-hide'">
        <loading/>
      </div>
      
      <el-table :data="applications" class="modern-table">
        <el-table-column prop="userName" label="用户姓名" width="120"/>
        <el-table-column prop="userEmail" label="用户邮箱" width="200"/>
        <el-table-column prop="reason" label="申请原因" min-width="200" show-overflow-tooltip/>
        <el-table-column prop="requestTime" label="申请时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.requestTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reviewTime" label="审核时间" width="180">
          <template #default="{ row }">
            {{ row.reviewTime ? formatTime(row.reviewTime) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="adminNote" label="管理员备注" min-width="150" show-overflow-tooltip/>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button 
                v-if="row.status === 0" 
                type="success" 
                size="small" 
                @click="openReviewDialog(row, 1)"
              >
                批准
              </el-button>
              <el-button 
                v-if="row.status === 0" 
                type="danger" 
                size="small" 
                @click="openReviewDialog(row, 2)"
              >
                拒绝
              </el-button>
              <el-button 
                type="info" 
                size="small" 
                @click="viewDetails(row)"
              >
                详情
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="params.num"
          v-model:page-size="params.size"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 审核对话框 -->
    <el-dialog v-model="reviewDialogVisible" :title="reviewTitle" width="500px">
      <el-form :model="reviewForm" label-width="100px">
        <el-form-item label="用户邮箱">
          <span>{{ currentApplication?.userEmail }}</span>
        </el-form-item>
        <el-form-item label="申请原因">
          <span>{{ currentApplication?.reason }}</span>
        </el-form-item>
        <el-form-item label="管理员备注">
          <el-input
            v-model="reviewForm.adminNote"
            type="textarea"
            :rows="4"
            placeholder="请输入审核备注（可选）"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="submitReview" 
          :loading="reviewing"
        >
          确认{{ reviewForm.status === 1 ? '批准' : '拒绝' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Icon } from '@iconify/vue'
import { getSendPermissionList, reviewSendPermission } from '@/request/send-permission'
import dayjs from 'dayjs'
import loading from '@/components/loading/index.vue'

const params = reactive({
  num: 1,
  size: 20,
  status: -1
})

const applications = ref([])
const total = ref(0)
const loading = ref(false)
const reviewDialogVisible = ref(false)
const reviewing = ref(false)
const currentApplication = ref(null)

const reviewForm = reactive({
  permissionId: null,
  status: null,
  adminNote: ''
})

const reviewTitle = computed(() => {
  return reviewForm.status === 1 ? '批准申请' : '拒绝申请'
})

const search = () => {
  params.num = 1
  loadApplications()
}

const refresh = () => {
  loadApplications()
}

const loadApplications = async () => {
  try {
    loading.value = true
    const result = await getSendPermissionList(params)
    applications.value = result.list
    total.value = result.total
  } catch (error) {
    console.error('获取申请列表失败:', error)
    ElMessage.error('获取申请列表失败')
  } finally {
    loading.value = false
  }
}

const openReviewDialog = (application, status) => {
  currentApplication.value = application
  reviewForm.permissionId = application.permissionId
  reviewForm.status = status
  reviewForm.adminNote = ''
  reviewDialogVisible.value = true
}

const submitReview = async () => {
  try {
    reviewing.value = true
    await reviewSendPermission(reviewForm)
    ElMessage.success(`申请已${reviewForm.status === 1 ? '批准' : '拒绝'}`)
    reviewDialogVisible.value = false
    loadApplications()
  } catch (error) {
    console.error('审核失败:', error)
    ElMessage.error(error.message || '审核失败')
  } finally {
    reviewing.value = false
  }
}

const viewDetails = (application) => {
  ElMessageBox.alert(
    `用户邮箱：${application.userEmail}\n申请时间：${formatTime(application.requestTime)}\n申请原因：${application.reason}${application.adminNote ? `\n管理员备注：${application.adminNote}` : ''}`,
    '申请详情',
    {
      confirmButtonText: '确定',
      type: 'info'
    }
  )
}

const handleSizeChange = (size) => {
  params.size = size
  params.num = 1
  loadApplications()
}

const handleCurrentChange = (page) => {
  params.num = page
  loadApplications()
}

const getStatusType = (status) => {
  switch (status) {
    case 0: return 'warning'
    case 1: return 'success'
    case 2: return 'danger'
    default: return 'info'
  }
}

const getStatusText = (status) => {
  switch (status) {
    case 0: return '待审核'
    case 1: return '已批准'
    case 2: return '已拒绝'
    default: return '未知'
  }
}

const formatTime = (time) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

onMounted(() => {
  loadApplications()
})
</script>

<style lang="scss" scoped>
.send-permission-manage {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: transparent;
  padding: 24px;
  
  @media (max-width: 768px) {
    padding: 16px;
  }
}

.page-header {
  margin-bottom: 32px;
  
  .header-title {
    .title {
      font-size: 32px;
      font-weight: 700;
      color: var(--el-text-color-primary);
      margin: 0 0 8px 0;
      letter-spacing: -1px;
    }
    
    .subtitle {
      font-size: 16px;
      color: var(--el-text-color-regular);
      margin: 0;
      opacity: 0.8;
    }
  }
}

.filters-section {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  padding: 24px;
  margin-bottom: 24px;
  
  .dark & {
    background: rgba(26, 26, 26, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
}

.filter-controls {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
  
  .status-filter {
    min-width: 150px;
  }
}

.action-buttons {
  display: flex;
  gap: 8px;
  
  .action-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(102, 126, 234, 0.1);
    border: 1px solid rgba(102, 126, 234, 0.2);
    color: var(--el-color-primary);
    
    &:hover {
      background: rgba(102, 126, 234, 0.2);
    }
  }
}

.table-container {
  flex: 1;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
  
  .dark & {
    background: rgba(26, 26, 26, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
}

.modern-table {
  flex: 1;
  background: transparent;
}

.pagination-container {
  padding: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: center;
  
  .dark & {
    border-top: 1px solid rgba(255, 255, 255, 0.05);
  }
}

.loading-overlay {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  left: 0;
  z-index: 2;
  top: 0;
  width: 100%;
  height: 100%;
  border-radius: 16px;
  
  .dark & {
    background: rgba(0, 0, 0, 0.8);
  }
}

.loading-show {
  transition: all 200ms ease 200ms;
  opacity: 1;
}

.loading-hide {
  pointer-events: none;
  transition: all 200ms;
  opacity: 0;
}
</style>
