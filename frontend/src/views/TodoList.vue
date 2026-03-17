<template>
  <div class="todo-container">
    <div class="todo-box">
      <!-- 头部 -->
      <div class="header">
        <div class="header-content">
          <h1 class="title">{{ t('todo.title') }}</h1>
          <div class="header-actions">
            <div class="user-avatar">
              {{ user?.username?.charAt(0)?.toUpperCase() || 'U' }}
            </div>
            <el-button type="danger" size="small" plain @click="handleLogout" class="logout-btn">
              {{ t('common.logout') }}
            </el-button>
          </div>
        </div>

        <!-- 统计信息 -->
        <div class="stats">
          <div class="stat-card">
            <div class="stat-number">{{ todos.length }}</div>
            <div class="stat-label">{{ t('todo.total') }}</div>
          </div>
          <div class="stat-card completed">
            <div class="stat-number">{{ completedCount }}</div>
            <div class="stat-label">{{ t('todo.completedList') }}</div>
          </div>
          <div class="stat-card pending">
            <div class="stat-number">{{ pendingCount }}</div>
            <div class="stat-label">{{ t('todo.pendingList') }}</div>
          </div>
        </div>
      </div>

      <!-- 添加Todo表单 -->
      <div class="add-todo-section">
        <el-input
          v-model="todoForm.title"
          :placeholder="t('todo.todoInputPlaceholder')"
          class="add-input"
          @keyup.enter="addTodo"
        >
          <template #suffix>
            <el-button
              type="primary"
              :icon="Plus"
              circle
              @click="addTodo"
              class="add-btn"
            />
          </template>
        </el-input>
      </div>

      <!-- 筛选器 -->
      <div class="filter-tabs">
        <div
          v-for="tab in filterTabs"
          :key="tab.value"
          class="filter-tab"
          :class="{ active: filter === tab.value }"
          @click="filter = tab.value"
        >
          {{ tab.label }}
          <span v-if="getTabCount(tab.value)" class="tab-count">{{ getTabCount(tab.value) }}</span>
        </div>
      </div>

      <!-- 排序按钮 -->
      <div class="sort-section">
        <el-button
          :type="sortBy === 'created' ? 'primary' : ''"
          size="small"
          plain
          @click="sortBy = 'created'"
          class="sort-btn"
        >
          <el-icon><Clock /></el-icon>
          <span>{{ t('todo.sortByTime') }}</span>
        </el-button>
        <el-button
          :type="sortBy === 'priority' ? 'primary' : ''"
          size="small"
          plain
          @click="sortBy = 'priority'"
          class="sort-btn"
        >
          <el-icon><Star /></el-icon>
          <span>{{ t('todo.sortByPriority') }}</span>
        </el-button>
      </div>

      <!-- Todo列表 -->
      <div class="todo-list" v-if="filteredTodos.length > 0">
        <transition-group name="slide">
          <div
            v-for="todo in filteredTodos"
            :key="todo.id"
            class="todo-item"
            :class="{ completed: todo.completed }"
          >
            <div class="todo-left" @click="toggleTodo(todo)">
              <div class="todo-checkbox" :class="{ checked: todo.completed }">
                <el-icon v-if="todo.completed" class="check-icon">
                  <Check />
                </el-icon>
              </div>
            </div>

            <div class="todo-content" @click="editTodo(todo)">
              <div class="todo-title">{{ todo.title }}</div>
              <div v-if="todo.description" class="todo-description">{{ todo.description }}</div>
              <div class="todo-footer">
                <el-tag :type="getPriorityType(todo.priority)" size="small" class="priority-tag">
                  {{ getPriorityText(todo.priority) }}
                </el-tag>
                <span class="todo-time">{{ formatDate(todo.created_at) }}</span>
              </div>
            </div>

            <div class="todo-actions" @click.stop>
              <el-button
                type="danger"
                :icon="Delete"
                circle
                size="small"
                class="delete-btn"
                @click="deleteTodo(todo.id)"
              />
            </div>
          </div>
        </transition-group>
      </div>

      <el-empty v-else :description="t('todo.noTodos')" />

      <!-- 编辑对话框 -->
      <el-dialog
        v-model="showEditDialog"
        :title="t('todo.editDialogTitle')"
        width="90%"
        :style="{ maxWidth: '500px' }"
        class="edit-dialog"
      >
        <el-form :model="editForm" :label-width="getLabelWidth()">
          <el-form-item :label="t('todo.title')">
            <el-input v-model="editForm.title" />
          </el-form-item>
          <el-form-item :label="t('todo.description')">
            <el-input
              v-model="editForm.description"
              type="textarea"
              :rows="4"
              :placeholder="t('todo.descriptionPlaceholder')"
            />
          </el-form-item>
          <el-form-item :label="t('todo.priority')">
            <el-select v-model="editForm.priority">
              <el-option :label="t('todo.priorityHigh')" value="high" />
              <el-option :label="t('todo.priorityMedium')" value="medium" />
              <el-option :label="t('todo.priorityLow')" value="low" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showEditDialog = false">{{ t('common.cancel') }}</el-button>
          <el-button type="primary" @click="saveEdit">{{ t('common.save') }}</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Check, Plus, Clock, Star } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
import api from '../utils/request'
import { sanitizeInput, checkInputSecurity } from '../utils/security'

const { t, locale } = useI18n()
const router = useRouter()
const user = ref(JSON.parse(localStorage.getItem('user') || '{}'))
const todos = ref([])
const filter = ref('all')
const sortBy = ref('created')
const showEditDialog = ref(false)

const todoForm = reactive({
  title: ''
})

const editForm = reactive({
  id: null,
  title: '',
  description: '',
  priority: 'medium'
})

const completedCount = computed(() => todos.value.filter(t => t.completed).length)
const pendingCount = computed(() => todos.value.filter(t => !t.completed).length)

const filterTabs = computed(() => [
  { label: t('todo.todoList'), value: 'all' },
  { label: t('todo.pendingList'), value: 'pending' },
  { label: t('todo.completedList'), value: 'completed' }
])

const getTabCount = (tab) => {
  if (tab === 'all') return null
  if (tab === 'pending') return pendingCount.value
  if (tab === 'completed') return completedCount.value
  return null
}

const filteredTodos = computed(() => {
  let filtered = [...todos.value]

  // 筛选
  if (filter.value === 'pending') {
    filtered = filtered.filter(t => !t.completed)
  } else if (filter.value === 'completed') {
    filtered = filtered.filter(t => t.completed)
  }

  // 排序
  const priorityOrder = { high: 1, medium: 2, low: 3 }
  filtered.sort((a, b) => {
    if (sortBy.value === 'priority') {
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    } else {
      return new Date(b.created_at) - new Date(a.created_at)
    }
  })

  return filtered
})

const getPriorityType = (priority) => {
  const types = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return types[priority] || 'info'
}

const getPriorityText = (priority) => {
  const texts = {
    high: t('todo.priorityHigh'),
    medium: t('todo.priorityMedium'),
    low: t('todo.priorityLow')
  }
  return texts[priority] || t('todo.priorityMedium')
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return t('todo.timeJustNow')
  if (minutes < 60) return t('todo.timeMinutesAgo', { minutes })
  if (hours < 24) return t('todo.timeHoursAgo', { hours })
  if (days < 7) return t('todo.timeDaysAgo', { days })
  return date.toLocaleDateString(locale.value)
}

const fetchTodos = async () => {
  try {
    const res = await api.get('/todos')
    todos.value = res
  } catch (error) {
    ElMessage.error(t('todo.messages.loadFailed'))
  }
}

const addTodo = async () => {
  if (!todoForm.title.trim()) {
    ElMessage.warning(t('todo.messages.contentRequired'))
    return
  }

  // 安全校验
  const securityCheck = checkInputSecurity(todoForm.title, 'text')
  if (!securityCheck.isValid) {
    ElMessage.error(securityCheck.errors.join(', '))
    return
  }

  try {
    // 清理输入
    const cleanedTitle = sanitizeInput(todoForm.title, { trim: true, escape: true })

    await api.post('/todos', {
      title: cleanedTitle,
      description: '',
      priority: 'medium'
    })
    ElMessage.success(t('todo.messages.addSuccess'))
    todoForm.title = ''
    await fetchTodos()
  } catch (error) {
    ElMessage.error(t('todo.messages.operationFailed'))
  }
}

const toggleTodo = async (todo) => {
  try {
    await api.put(`/todos/${todo.id}`, {
      completed: !todo.completed
    })
    ElMessage.success(todo.completed ? t('todo.messages.uncompleteSuccess') : t('todo.messages.completeSuccess'))
    await fetchTodos()
  } catch (error) {
    ElMessage.error(t('todo.messages.operationFailed'))
  }
}

const editTodo = (todo) => {
  editForm.id = todo.id
  editForm.title = todo.title
  editForm.description = todo.description || ''
  editForm.priority = todo.priority || 'medium'
  showEditDialog.value = true
}

const saveEdit = async () => {
  // 安全校验
  const titleCheck = checkInputSecurity(editForm.title, 'text')
  if (!titleCheck.isValid) {
    ElMessage.error(titleCheck.errors.join(', '))
    return
  }

  if (editForm.description) {
    const descCheck = checkInputSecurity(editForm.description, 'text')
    if (!descCheck.isValid) {
      ElMessage.error(descCheck.errors.join(', '))
      return
    }
  }

  try {
    // 清理输入
    const cleanedData = {
      title: sanitizeInput(editForm.title, { trim: true, escape: true }),
      description: sanitizeInput(editForm.description || '', { trim: true, escape: true }),
      priority: editForm.priority
    }

    await api.put(`/todos/${editForm.id}`, cleanedData)
    ElMessage.success(t('todo.messages.updateSuccess'))
    showEditDialog.value = false
    await fetchTodos()
  } catch (error) {
    ElMessage.error(t('todo.messages.operationFailed'))
  }
}

const deleteTodo = async (id) => {
  try {
    await ElMessageBox.confirm(t('todo.confirmDelete'), t('todo.confirmTitle'), {
      type: 'warning'
    })
    await api.delete(`/todos/${id}`)
    ElMessage.success(t('todo.messages.deleteSuccess'))
    await fetchTodos()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(t('todo.messages.operationFailed'))
    }
  }
}

const handleLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}

const getLabelWidth = () => {
  if (locale.value === 'en-US') return '100px'
  if (locale.value === 'ja-JP') return '100px'
  return '80px'
}

onMounted(() => {
  fetchTodos()
})
</script>

<style scoped>
.todo-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  height: 100vh;
  padding: 20px 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
}

.todo-box {
  background: rgba(255, 255, 255, 0.98);
  padding: 20px;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 700px;
  max-height: 100%;
  backdrop-filter: blur(20px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  margin-bottom: 25px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 15px;
}

.title {
  color: #333;
  font-size: 24px;
  font-weight: 700;
  flex: 1;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
}

.logout-btn {
  border-radius: 20px;
}

.stats {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.stat-card {
  flex: 1;
  padding: 15px;
  border-radius: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  text-align: center;
  transition: all 0.3s;
}

.stat-card.completed {
  background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
}

.stat-card.pending {
  background: linear-gradient(135deg, #fff3cd 0%, #ffeeba 100%);
}

.stat-number {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  line-height: 1.2;
}

.stat-label {
  color: #666;
  font-size: 12px;
  margin-top: 5px;
}

.add-todo-section {
  margin-bottom: 20px;
}

.add-input {
  border-radius: 25px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.add-input :deep(.el-input__wrapper) {
  border-radius: 25px;
  padding-right: 8px;
}

.add-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  min-height: auto;
}
.el-button.is-circle{
  width: 36px;
  height: 36px;
}
.add-btn :deep(.el-icon) {
  font-size: 16px;
}

.filter-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  padding: 5px;
  background: #f5f5f5;
  border-radius: 15px;
}

.filter-tab {
  flex: 1;
  padding: 10px 15px;
  border-radius: 12px;
  text-align: center;
  font-weight: 500;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.filter-tab.active {
  background: white;
  color: #667eea;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
  font-weight: 600;
}

.tab-count {
  background: #ff4757;
  color: white;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  min-width: 20px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sort-section {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.sort-btn {
  flex: 1;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.sort-btn :deep(.el-icon) {
  font-size: 16px;
}

.todo-list {
  flex: 1;
  overflow-y: auto;
  padding-right: 5px;
  min-height: 0;
}

/* 自定义滚动条 */
.todo-list::-webkit-scrollbar {
  width: 4px;
}

.todo-list::-webkit-scrollbar-track {
  background: transparent;
}

.todo-list::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 2px;
}

.todo-item {
  display: flex;
  align-items: center;
  padding: 16px;
  margin-bottom: 12px;
  background: white;
  border-radius: 16px;
  transition: all 0.3s;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid #f0f0f0;
}

.todo-item:active {
  transform: scale(0.98);
}

.todo-item.completed {
  opacity: 0.5;
  background: #f9f9f9;
}

.todo-left {
  display: flex;
  align-items: center;
  padding-right: 8px;
}

.todo-checkbox {
  width: 24px;
  height: 24px;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.todo-checkbox.checked {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: transparent;
}

.check-icon {
  color: white;
  font-size: 14px;
}

.todo-content {
  flex: 1;
  cursor: pointer;
  min-width: 0;
}

.todo-title {
  font-size: 15px;
  color: #333;
  margin-bottom: 4px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
}

.todo-item.completed .todo-title {
  text-decoration: line-through;
  color: #999;
}

.todo-description {
  font-size: 13px;
  color: #666;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
}

.todo-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  flex-wrap: wrap;
}

.priority-tag {
  font-weight: 500;
}

.todo-time {
  color: #999;
}

.todo-actions {
  padding-left: 4px;
}

.delete-btn {
  width: 32px;
  height: 32px;
  padding: 0;
  min-height: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.delete-btn :deep(.el-icon) {
  font-size: 14px;
}

.delete-btn :deep(.el-button__content) {
  display: flex;
  align-items: center;
  justify-content: center;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.slide-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

.todo-title {
  font-size: 16px;
  color: #333;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.todo-item.completed .todo-title {
  text-decoration: line-through;
  color: #999;
}

.todo-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.todo-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  flex-wrap: wrap;
}

.todo-time {
  color: #999;
}

.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

/* 对话框样式 */
::deep(.el-form-item__label) {
  white-space: nowrap;
}
:deep(.el-dialog) {
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
}

:deep(.el-dialog__header) {
  color: #333;
}

:deep(.el-dialog__body) {
  color: #333;
}

:deep(.el-form-item__label) {
  color: #666;
  white-space: nowrap;
}

:deep(.el-textarea__inner) {
  background-color: #f9f9f9;
  border-color: #e8e8e8;
  color: #333;
}

:deep(.el-textarea__inner::placeholder) {
  color: #ccc;
}

:deep(.el-textarea__inner:focus) {
  border-color: #667eea;
}

:deep(.el-empty__description) {
  color: #999;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .todo-container {
    padding: 15px 10px;
  }

  .todo-box {
    padding: 15px;
    border-radius: 12px;
  }

  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .title {
    font-size: 24px;
  }

  .user-info {
    width: 100%;
    justify-content: space-between;
  }

  .stats {
    padding: 15px;
    gap: 15px;
  }

  .stat-value {
    font-size: 28px;
  }

  .stat-label {
    font-size: 13px;
  }

  .filters {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .sort-select {
    width: 100%;
  }

  :deep(.el-radio-group) {
    display: flex;
    justify-content: space-between;
  }

  :deep(.el-radio-button) {
    flex: 1;
  }

  :deep(.el-radio-button__inner) {
    padding: 10px;
    font-size: 14px;
  }

  .todo-item {
    padding: 14px;
  }

  .todo-checkbox {
    width: 22px;
    height: 22px;
  }

  .todo-title {
    font-size: 15px;
  }

  .todo-description {
    font-size: 13px;
  }

  :deep(.el-dialog) {
    width: 95% !important;
    margin: 2vh auto;
  }

  :deep(.el-dialog__title) {
    font-size: 18px;
  }

  :deep(.el-form-item__label) {
    font-size: 14px;
    white-space: nowrap;
  }
}

@media (max-width: 480px) {
  .todo-container {
    padding: 15px 10px;
  }

  .todo-box {
    padding: 20px 15px;
    border-radius: 10px;
  }

  .title {
    font-size: 22px;
    margin-bottom: 20px;
  }

  .stats {
    padding: 12px;
    gap: 10px;
  }

  .stat-value {
    font-size: 24px;
  }

  .stat-label {
    font-size: 12px;
  }

  .todo-form {
    margin-bottom: 15px;
  }

  :deep(.el-input--large) {
    font-size: 16px;
  }

  :deep(.el-input__inner) {
    font-size: 15px;
  }

  :deep(.el-button--large) {
    padding: 10px 15px;
    font-size: 14px;
  }

  .todo-item {
    padding: 12px;
    margin-bottom: 10px;
    flex-wrap: wrap;
  }

  .todo-checkbox {
    width: 20px;
    height: 20px;
  }

  .todo-title {
    font-size: 14px;
  }

  .todo-description {
    font-size: 13px;
    margin-bottom: 6px;
  }

  .todo-meta {
    font-size: 11px;
    gap: 8px;
  }

  :deep(.el-button--small) {
    padding: 6px 8px;
  }

  :deep(.el-tag--small) {
    font-size: 11px;
    padding: 2px 6px;
  }

  :deep(.el-empty) {
    padding: 40px 20px;
  }
}

@media (max-width: 360px) {
  .todo-box {
    padding: 15px 10px;
  }

  .title {
    font-size: 20px;
  }

  .stats {
    padding: 10px;
  }

  .stat-value {
    font-size: 22px;
  }

  .todo-item {
    gap: 8px;
  }

  .todo-checkbox {
    width: 18px;
    height: 18px;
  }

  .todo-title {
    font-size: 13px;
  }

  :deep(.el-radio-button__inner) {
    padding: 8px;
    font-size: 13px;
  }
}

/* 横屏模式优化 */
@media (max-height: 600px) and (orientation: landscape) {
  .todo-container {
    padding: 10px 20px;
  }

  .todo-box {
    padding: 20px;
  }

  .stats {
    padding: 10px;
    margin-bottom: 15px;
  }

  .stat-value {
    font-size: 24px;
  }

}

/* 触摸设备优化 */
@media (hover: none) {
  .todo-item {
    transition: none;
  }

  .todo-item:active {
    background: #e8e8e8;
  }
}
</style>
