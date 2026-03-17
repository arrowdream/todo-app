# 环境检查清单

在使用本应用前，请确保以下环境已正确配置：

## ✅ 必需环境

- [ ] **Node.js** (v14+)
  - 检查命令：`node --version`
  - 下载地址：https://nodejs.org/

- [ ] **MySQL** (v5.7+)
  - 检查命令：`mysql --version`
  - 下载地址：https://dev.mysql.com/downloads/mysql/

- [ ] **npm** (v6+)
  - 通常随Node.js一起安装
  - 检查命令：`npm --version`

## 📝 数据库配置

- [ ] MySQL服务已启动
  - Windows: `net start MySQL80`
  - Linux: `sudo systemctl start mysql`

- [ ] 已创建数据库
  - 执行: `mysql -u root -p < backend/database.sql`

- [ ] 已配置.env文件
  - 文件位置: `backend/.env`
  - 必需配置项:
    - DB_PASSWORD: MySQL密码
    - JWT_SECRET: JWT密钥（建议修改为随机字符串）

## 🔧 依赖安装

### 后端依赖
- [ ] 已安装后端依赖
  ```bash
  cd backend
  npm install
  ```

### 前端依赖
- [ ] 已安装前端依赖
  ```bash
  cd frontend
  npm install
  ```

## 🚀 启动步骤

1. [ ] 启动后端服务
   ```bash
   cd backend
   npm run dev
   ```

2. [ ] 启动前端服务
   ```bash
   cd frontend
   npm run dev
   ```

3. [ ] 访问应用
   - URL: http://localhost:5173

## 🎯 测试验证

- [ ] 后端健康检查
  - 访问: http://localhost:3000/api/health
  - 应返回: `{"status":"ok","message":"Todo List API is running"}`

- [ ] 前端页面加载
  - 访问: http://localhost:5173
  - 应显示登录页面

- [ ] 注册新用户
  - 在登录页面点击"立即注册"
  - 填写用户信息并注册

- [ ] 登录测试
  - 使用注册的账号登录
  - 成功后应跳转到待办事项列表

- [ ] 添加待办事项
  - 在输入框输入任务并添加
  - 验证事项是否成功创建

## 📚 相关文档

- 快速启动指南: `STARTUP.md`
- 项目总说明: `README.md`
- 后端文档: `backend/README.md`
- 前端文档: `frontend/README.md`

## ❓ 常见问题

如遇问题，请参考：
- 故障排查: `STARTUP.md` 中的"故障排查"章节
- API文档: `backend/README.md`
- 前端开发: `frontend/README.md`
