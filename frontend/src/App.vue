<template>
  <div class="app-container">
    <!-- 语言切换按钮 -->
      <div class="language-switcher">
        <el-dropdown @command="changeLanguage" trigger="click">
          <el-button circle size="small" class="lang-btn">
            {{ currentLangLabel }}
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="zh-CN" :disabled="locale === 'zh-CN'">
                {{ t('language.chinese') }}
              </el-dropdown-item>
              <el-dropdown-item command="en-US" :disabled="locale === 'en-US'">
                {{ t('language.english') }}
              </el-dropdown-item>
              <el-dropdown-item command="ja-JP" :disabled="locale === 'ja-JP'">
                {{ t('language.japanese') }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>

    <router-view></router-view>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { locale, t } = useI18n()

const currentLangLabel = computed(() => {
  if (locale.value === 'zh-CN') return '中'
  if (locale.value === 'en-US') return 'EN'
  if (locale.value === 'ja-JP') return '日'
  return locale.value.split('-')[0].toUpperCase()
})

const changeLanguage = (lang) => {
  locale.value = lang
  localStorage.setItem('locale', lang)
  document.documentElement.lang = lang
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

.app-container {
  min-height: 100vh;
  position: relative;
}

.language-switcher {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
}

.lang-btn {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(102, 126, 234, 0.3);
  color: #667eea;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.lang-btn:hover {
  background: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 移动端适配 */
@media (max-width: 768px) {
  body {
    font-size: 14px;
  }

  .language-switcher {
    top: 15px;
    right: 15px;
  }

  .lang-btn {
    width: 40px;
    height: 40px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .language-switcher {
    top: 10px;
    right: 10px;
  }

  .lang-btn {
    width: 36px;
    height: 36px;
    font-size: 13px;
  }
}
</style>
