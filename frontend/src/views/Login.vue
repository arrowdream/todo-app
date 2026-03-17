<template>
  <div class="login-container">
    <div class="login-box">
      <h1 class="title">{{ t('login.title') }}</h1>
      <el-form :model="loginForm" :rules="rules" ref="loginFormRef" class="login-form">
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            :placeholder="t('login.usernamePlaceholder')"
            :prefix-icon="User"
            size="large"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            :type="showLoginPassword ? 'text' : 'password'"
            :placeholder="t('login.passwordPlaceholder')"
            :prefix-icon="Lock"
            size="large"
            @keyup.enter="handleLogin"
          >
            <template #suffix>
              <el-icon class="password-toggle" @click="showLoginPassword = !showLoginPassword">
                <Hide v-if="showLoginPassword" />
                <View v-else />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" class="login-btn" @click="handleLogin">
            {{ t('login.loginBtn') }}
          </el-button>
        </el-form-item>
        <el-form-item>
          <div class="register-link">
            <span>{{ t('login.noAccount') }}</span>
            <el-button type="text" @click="showRegister = true">{{ t('login.registerNow') }}</el-button>
          </div>
        </el-form-item>
      </el-form>
    </div>

    <!-- 注册对话框 -->
    <el-dialog v-model="showRegister" :title="t('login.registerTitle')" width="90%" :style="{ maxWidth: '400px' }" center>
      <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef">
        <el-form-item :label="t('login.username')" prop="username">
          <el-input v-model="registerForm.username" :placeholder="t('login.usernamePlaceholder')" :prefix-icon="User" />
        </el-form-item>
        <el-form-item :label="t('login.email')" prop="email">
          <el-input v-model="registerForm.email" :placeholder="t('login.emailPlaceholder')" :prefix-icon="Message" />
        </el-form-item>
        <el-form-item :label="t('login.password')" prop="password">
          <el-input
            v-model="registerForm.password"
            :type="showRegisterPassword ? 'text' : 'password'"
            :placeholder="t('login.passwordPlaceholder')"
            :prefix-icon="Lock"
            size="default"
          >
            <template #suffix>
              <el-icon class="password-toggle" @click="showRegisterPassword = !showRegisterPassword">
                <Hide v-if="showRegisterPassword" />
                <View v-else />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="t('login.confirmPassword')" prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            :type="showRegisterConfirmPassword ? 'text' : 'password'"
            :placeholder="t('login.confirmPasswordPlaceholder')"
            :prefix-icon="Lock"
            size="default"
          >
            <template #suffix>
              <el-icon class="password-toggle" @click="showRegisterConfirmPassword = !showRegisterConfirmPassword">
                <Hide v-if="showRegisterConfirmPassword" />
                <View v-else />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRegister = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="handleRegister">{{ t('login.registerNow') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Message, View, Hide } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
import api from '../utils/request'
import { sanitizeInput, checkInputSecurity } from '../utils/security'

const { t, locale } = useI18n()
const router = useRouter()
const loginFormRef = ref(null)
const registerFormRef = ref(null)
const showRegister = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const registerForm = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

// 密码显示/隐藏状态
const showLoginPassword = ref(false)
const showRegisterPassword = ref(false)
const showRegisterConfirmPassword = ref(false)

const rules = computed(() => ({
  username: [
    { required: true, message: t('login.validation.usernameRequired'), trigger: 'blur' }
  ],
  password: [
    { required: true, message: t('login.validation.passwordRequired'), trigger: 'blur' }
  ]
}))

const registerRules = computed(() => ({
  username: [
    { required: true, message: t('login.validation.usernameRequired'), trigger: 'blur' },
    { min: 3, max: 20, message: t('login.validation.usernameLength'), trigger: 'blur' }
  ],
  email: [
    { required: true, message: t('login.validation.emailRequired'), trigger: 'blur' },
    { type: 'email', message: t('login.validation.emailFormat'), trigger: 'blur' }
  ],
  password: [
    { required: true, message: t('login.validation.passwordRequired'), trigger: 'blur' },
    { min: 6, message: t('login.validation.passwordLength'), trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: t('login.validation.confirmPasswordRequired'), trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error(t('login.validation.confirmPasswordMismatch')))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}))

const handleLogin = async () => {
  try {
    await loginFormRef.value.validate()

    // 安全校验
    const usernameCheck = checkInputSecurity(loginForm.username, 'username')
    const passwordCheck = checkInputSecurity(loginForm.password, 'password')

    if (!usernameCheck.isValid) {
      ElMessage.error(usernameCheck.errors.join(', '))
      return
    }

    if (!passwordCheck.isValid) {
      ElMessage.error(passwordCheck.errors.join(', '))
      return
    }

    // 清理输入
    const cleanedData = {
      username: sanitizeInput(loginForm.username, { trim: true, escape: false }),
      password: sanitizeInput(loginForm.password, { trim: true, escape: false })
    }

    const res = await api.post('/auth/login', cleanedData)
    localStorage.setItem('token', res.token)
    localStorage.setItem('user', JSON.stringify(res.user))
    ElMessage.success(t('login.messages.loginSuccess'))
    router.push('/todos')
  } catch (error) {
    if (error.response) {
      const message = error.response.data.message || '登录失败'

      // 根据不同的错误类型使用不同的提示样式
      if (message === '用户名不存在') {
        ElMessage({
          message: t('login.messages.userNotFound'),
          type: 'warning',
          duration: 3000,
          showClose: true
        })
      } else if (message === '密码错误') {
        ElMessage({
          message: t('login.messages.passwordError'),
          type: 'error',
          duration: 3000,
          showClose: true
        })
      } else if (message === '用户名和密码不能为空') {
        ElMessage({
          message: t('login.messages.emptyCredentials'),
          type: 'warning',
          duration: 3000
        })
      } else {
        ElMessage.error(message)
      }
    }
  }
}

const handleRegister = async () => {
  try {
    await registerFormRef.value.validate()

    // 安全校验
    const usernameCheck = checkInputSecurity(registerForm.username, 'username')
    const emailCheck = checkInputSecurity(registerForm.email, 'email')
    const passwordCheck = checkInputSecurity(registerForm.password, 'password')

    if (!usernameCheck.isValid) {
      ElMessage.error(usernameCheck.errors.join(', '))
      return
    }

    if (!emailCheck.isValid) {
      ElMessage.error(emailCheck.errors.join(', '))
      return
    }

    if (!passwordCheck.isValid) {
      ElMessage.error(passwordCheck.errors.join(', '))
      return
    }

    // 检查密码一致性
    if (registerForm.password !== registerForm.confirmPassword) {
      ElMessage.error(t('login.validation.confirmPasswordMismatch'))
      return
    }

    // 清理输入
    const cleanedData = {
      username: sanitizeInput(registerForm.username, { trim: true, escape: false }),
      email: sanitizeInput(registerForm.email, { trim: true, escape: false }),
      password: sanitizeInput(registerForm.password, { trim: true, escape: false })
    }

    await api.post('/auth/register', cleanedData)
    ElMessage.success(t('login.messages.registerSuccess'))
    showRegister.value = false
    loginForm.username = registerForm.username
    loginForm.password = registerForm.password
  } catch (error) {
    if (error.response) {
      const message = error.response.data.message || '注册失败'

      // 根据不同的错误类型使用不同的提示样式
      if (message === '用户名已存在') {
        ElMessage({
          message: t('login.messages.usernameExists'),
          type: 'warning',
          duration: 3000,
          showClose: true
        })
      } else if (message === '邮箱已被使用') {
        ElMessage({
          message: t('login.messages.emailExists'),
          type: 'warning',
          duration: 3000,
          showClose: true
        })
      } else if (message === '用户名和密码不能为空') {
        ElMessage({
          message: t('login.messages.emptyRegisterInfo'),
          type: 'warning',
          duration: 3000
        })
      } else {
        ElMessage.error(message)
      }
    }
  }
}

// 监听语言变化，清除表单验证错误
watch(locale, () => {
  // 延迟清除，避免语言切换时的闪烁
  setTimeout(() => {
    if (loginFormRef.value) {
      loginFormRef.value.clearValidate()
    }
    if (registerFormRef.value) {
      registerFormRef.value.clearValidate()
    }
  }, 50)
})
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  background: rgba(255, 255, 255, 0.95);
  padding: 40px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  backdrop-filter: blur(10px);
}

.title {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
  font-size: 32px;
  font-weight: 600;
}

.login-form {
  margin-top: 20px;
}

.password-toggle {
  cursor: pointer;
  color: #999;
  transition: color 0.3s;
  font-size: 16px;
}

.password-toggle:hover {
  color: #667eea;
}

.login-btn {
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-size: 16px;
  font-weight: 500;
  transition: transform 0.2s;
}

.login-btn:hover {
  transform: translateY(-2px);
}

.login-btn:active {
  transform: translateY(0);
}

.register-link {
  width: 100%;
  text-align: center;
  color: #666;
}

.register-link span {
  margin-right: 5px;
}

.el-button--text {
  color: #667eea;
  font-weight: 500;
}

/* 对话框样式 */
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
}

/* 移动端适配 */
@media (max-width: 768px) {
  .login-box {
    padding: 30px 20px;
    border-radius: 12px;
  }

  .title {
    font-size: 28px;
    margin-bottom: 25px;
  }

  :deep(.el-dialog) {
    width: 90% !important;
    margin: 5vh auto;
  }

  :deep(.el-form-item__label) {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .login-container {
    padding: 15px;
  }

  .login-box {
    padding: 25px 15px;
  }

  .title {
    font-size: 24px;
    margin-bottom: 20px;
  }

  :deep(.el-input--large) {
    font-size: 16px;
  }

  :deep(.el-button--large) {
    padding: 12px 20px;
    font-size: 15px;
  }
}

@media (max-width: 360px) {
  .login-box {
    padding: 20px 12px;
  }

  .title {
    font-size: 22px;
  }
}
</style>
