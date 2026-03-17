# 🛠️ 代码质量报告 — todo-app / frontend

> 生成时间：2026-03-14  |  分析工具：**js-code-quality Skill**（自动扫描 + 人工深度审查）

---

## 📊 总览

| 维度 | 分数 | 等级 |
|------|------|------|
| 🔍 代码风格 & 可维护性 | 78 / 100 | 🟡 良好 |
| 🔀 代码复杂度 | 90 / 100 | 🟢 优秀 |
| 🔒 安全实践 | 92 / 100 | 🟢 优秀 |
| 🧪 测试覆盖率 | 0 / 100 | 🔴 较差 |
| **综合评分** | **76 / 100** | **🟡 良好** |

- **项目路径**: `E:\CodeBuddy\todo-app\frontend`
- **技术栈**: Vue 3 (Composition API) + Element Plus + Vue Router + Vue I18n + Axios
- **JS/TS 文件总数**: 8（不含 node_modules）
- **主要源文件**: `App.vue` / `Login.vue` / `TodoList.vue` / `request.js` / `security.js`

---

## 🔍 代码风格 & 可维护性

### 未配置 ESLint

项目未安装 ESLint，无法进行自动化 Lint 检查。以下为人工审查发现的风格问题。

### 问题清单

#### 1. CSS 规则重复定义（中等）

`TodoList.vue` 中多处 CSS 规则重复出现，导致样式优先级混乱、维护成本高：

| 重复规则 | 出现次数 | 位置（行号） |
|----------|----------|--------------|
| `.todo-title` | 2 次 | 第 675 行 & 第 757 行 |
| `.todo-item.completed .todo-title` | 2 次 | 第 686 行 & 第 766 行 |
| `.todo-description` | 2 次 | 第 691 行 & 第 771 行 |
| `.todo-time` | 2 次 | 第 713 行 & 第 788 行 |
| `::deep(.el-form-item__label)` | 2 次 | 第 804 行 & 第 820 行 |

**建议**：删除重复的 CSS 块，保留最后一组或合并属性。

#### 2. `Login.vue` 错误处理中存在硬编码中文字符串（低）

`handleLogin`（第 195–222 行）和 `handleRegister`（第 268–295 行）中，错误消息与后端错误字符串直接比较，未走 i18n：

```js
// 不推荐
if (message === '用户名不存在') { ... }
if (message === '密码错误') { ... }
```

这意味着：若后端修改错误消息文本，或项目国际化拓展，前端判断逻辑会失效。

**建议**：统一使用错误码（如 `error.code === 'USER_NOT_FOUND'`）代替字符串匹配。

#### 3. `TodoList.vue` — `computed` 变量名与 `useI18n` 的 `t` 冲突（低）

```js
const completedCount = computed(() => todos.value.filter(t => t.completed).length)
const pendingCount   = computed(() => todos.value.filter(t => !t.completed).length)
```

这里 `filter` 回调中的参数 `t` 与顶层 `const { t } = useI18n()` 同名，虽然作用域不同不会报错，但增加了阅读负担。

**建议**：将回调参数改为 `todo`：`todos.value.filter(todo => todo.completed)`。

#### 4. `App.vue` — `ref` 导入未使用（低）

```js
import { ref, computed } from 'vue'
```

`ref` 在该文件中并未使用，属于无效导入。

---

## 🔀 代码复杂度

- **分析方式**: 圈复杂度启发式扫描
- **高复杂度文件 (≥20)**: 1
- **中等复杂度文件 (10–19)**: 0

### 复杂度排行

| 级别 | 文件 | 复杂度得分 | 说明 |
|------|------|-----------|------|
| 🔴 high | `src/utils/security.js` | 30 | 7 个工具函数，分支较多 |
| 🟢 low | `src/locales/en-US.js` | 3 | 纯数据文件 |
| 🟢 low | `src/utils/request.js` | 3 | Axios 封装 |
| 🟢 low | `src/main.js` | 2 | 入口文件 |
| 🟢 low | `src/locales/ja-JP.js` | 2 | 纯数据文件 |
| 🟢 low | `src/locales/zh-CN.js` | 2 | 纯数据文件 |
| 🟢 low | `vite.config.js` | 1 | 构建配置 |
| 🟢 low | `src/locales/index.js` | 1 | i18n 初始化 |

### 深度说明：`security.js` 复杂度高的原因

`security.js` 包含 7 个独立工具函数，每个函数内部均有多条正则分支。虽然得分 30 偏高，但**每个函数职责单一、逻辑清晰**，属于"可接受的高复杂度"，无需强制拆分。如需降低复杂度，可将 `sqlPatterns` / `xssPatterns` 等正则数组提取到模块顶层常量中，减少函数内部的分支计数。

---

## 🔒 安全实践

### 整体评价：安全意识出色

该项目展现了良好的前端安全实践，主动防御了多种常见攻击向量：

| 安全措施 | 实现位置 | 状态 |
|----------|----------|------|
| XSS 输入检测 | `security.js` → `detectXss()` | ✅ 已实现 |
| HTML 实体转义 | `security.js` → `escapeHtml()` | ✅ 已实现 |
| SQL 注入检测 | `security.js` → `detectSqlInjection()` | ✅ 已实现 |
| 表单输入净化 | `security.js` → `sanitizeInput()` | ✅ 已实现 |
| 用户名/邮箱/密码格式验证 | `security.js` | ✅ 已实现 |
| 登录时安全校验 | `Login.vue` → `handleLogin()` | ✅ 已使用 |
| 注册时安全校验 | `Login.vue` → `handleRegister()` | ✅ 已使用 |
| Todo 提交/编辑时安全校验 | `TodoList.vue` → `addTodo()` / `saveEdit()` | ✅ 已使用 |
| Token 通过 Authorization Header 传递 | `request.js` | ✅ 正确做法 |
| 401 自动登出 | `request.js` → 响应拦截器 | ✅ 已实现 |
| 登录接口排除自动登出 | `request.js` → `isLoginRequest` 判断 | ✅ 细节到位 |
| 路由鉴权 | `main.js` → `router.beforeEach` | ✅ 已实现 |

### 待改进项（小）

1. **密码强度验证未在注册时调用**：`security.js` 中有 `validatePasswordStrength()` 函数，但注册流程（`handleRegister`）仅校验了密码长度 ≥ 6，未利用该函数给用户提供强度反馈。建议在注册表单中集成密码强度提示。

2. **`validatePasswordStrength` 最低要求偏低**：最低密码仅要求 6 位，对于生产环境建议提高至 8 位并要求包含大小写+数字。

3. **Token 存储于 `localStorage`**（可接受，但值得注意）：`localStorage` 中的 token 在同域 XSS 攻击下可被读取。如安全要求较高，可考虑改用 `httpOnly Cookie` 存储。

---

## 🧪 测试覆盖率

> 🔴 **当前覆盖率：0%** — 项目尚未编写任何测试

### 建议引入 Vitest（与 Vue 3 + Vite 栈最匹配）

```bash
# 安装
npm install --save-dev vitest @vue/test-utils jsdom

# vite.config.js 中添加 test 配置
import { defineConfig } from 'vite'
export default defineConfig({
  test: {
    environment: 'jsdom',
    coverage: { reporter: ['text', 'json-summary'] }
  }
})

# 运行覆盖率
npx vitest run --coverage
```

### 优先补测区域

| 优先级 | 模块 | 测试要点 |
|--------|------|----------|
| 🔴 高 | `security.js` | 每个工具函数的边界输入、XSS/SQL payload |
| 🔴 高 | `request.js` | 拦截器逻辑、401 处理、token 注入 |
| 🟡 中 | `TodoList.vue` | `filteredTodos` 计算属性、`formatDate` 边界值 |
| 🟡 中 | `Login.vue` | 表单验证规则、登录/注册流程 |

---

## 💡 改进建议（优先级排序）

### 1. 🔴 引入测试框架，补充核心单元测试

`security.js` 中的安全函数是整个应用的防护核心，但完全没有测试覆盖。一旦函数被修改引入 Bug，将直接影响安全性，而且没有任何回归保护。

```bash
npm install --save-dev vitest @vue/test-utils jsdom
```

### 2. 🟡 配置 ESLint + Prettier

```bash
npm install --save-dev eslint @eslint/js eslint-plugin-vue prettier eslint-config-prettier
npm init @eslint/config
```

推荐规则集：`eslint:recommended` + `plugin:vue/vue3-recommended`

### 3. 🟡 清理 `TodoList.vue` 中的重复 CSS

删除重复的 `.todo-title`、`.todo-description`、`.todo-time` 等规则，文件行数可减少约 40 行。

### 4. 🟢 将后端错误码改为结构化形式

与后端协商，错误响应统一返回 `{ code: "USER_NOT_FOUND", message: "..." }` 格式，前端按 `code` 判断，彻底解耦错误文本。

### 5. 🟢 修复 `App.vue` 中未使用的 `ref` 导入

```js
// 修改前
import { ref, computed } from 'vue'
// 修改后
import { computed } from 'vue'
```

### 6. 🟢 在注册流程中集成密码强度提示

利用已有的 `validatePasswordStrength()` 函数，在注册密码输入框下方展示实时强度指示器，提升用户体验与安全性。

---

*报告由 **js-code-quality Skill** 自动扫描 + 人工深度审查生成 · 2026-03-14*
