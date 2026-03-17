# Todo List 应用启动指南

本文档提供详细的安装和启动步骤，帮助您快速运行Todo List应用。

## 系统要求

- **操作系统**: Windows / macOS / Linux
- **Node.js**: v14.0.0 或更高版本
- **MySQL**: v5.7.0 或更高版本
- **npm**: v6.0.0 或更高版本（随Node.js一起安装）

## 快速启动（适用于Windows）

### 1. 准备工作

#### 1.1 检查Node.js安装

打开PowerShell，运行：
```powershell
node --version
```

如果未安装或版本过低，请访问 https://nodejs.org/ 下载并安装LTS版本。

#### 1.2 检查MySQL安装

打开PowerShell，运行：
```powershell
mysql --version
```

如果未安装，请访问 https://dev.mysql.com/downloads/mysql/ 下载并安装。

### 2. 数据库配置

#### 2.1 启动MySQL服务

**Windows:**
```powershell
# 方法1：使用服务管理器
services.msc

# 方法2：使用命令行
net start MySQL80
```

#### 2.2 创建数据库

打开PowerShell，进入项目目录：
```powershell
cd e:/CodeBuddy/todo-app/backend
```

执行数据库脚本：
```powershell
mysql -u root -p < database.sql
```

输入MySQL密码后，数据库将自动创建。

**验证数据库创建：**
```powershell
mysql -u root -p -e "USE todo_app; SHOW TABLES;"
```

应该看到：
```
+-------------------+
| Tables_in_todo_app |
+-------------------+
| todos             |
| users             |
+-------------------+
```

### 3. 后端配置和启动

#### 3.1 安装后端依赖

```powershell
cd e:/CodeBuddy/todo-app/backend
npm install
```

等待安装完成（可能需要几分钟）。

#### 3.2 配置环境变量

创建 `.env` 文件：
```powershell
copy .env.example .env
```

编辑 `.env` 文件，修改以下内容：

```env
# 数据库配置
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_NAME=todo_app

# JWT密钥（请修改为一个随机字符串）
JWT_SECRET=random_secret_key_change_this_in_production

# 服务器端口
PORT=3000
```

#### 3.3 启动后端服务

**开发模式（推荐用于开发）：**
```powershell
npm run dev
```

**生产模式：**
```powershell
npm start
```

看到以下输出表示启动成功：
```
=================================
Todo List API Server
运行在: http://localhost:3000
=================================
```

**测试后端API：**
在浏览器访问：http://localhost:3000/api/health

应该看到：
```json
{
  "status": "ok",
  "message": "Todo List API is running"
}
```

### 4. 前端配置和启动

#### 4.1 新开一个PowerShell窗口

保持后端服务运行，新开一个窗口：

#### 4.2 安装前端依赖

```powershell
cd e:/CodeBuddy/todo-app/frontend
npm install
```

等待安装完成（可能需要几分钟）。

#### 4.3 启动前端服务

```powershell
npm run dev
```

看到以下输出表示启动成功：
```
  VITE v5.0.8  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### 5. 访问应用

在浏览器中打开：http://localhost:5173

您应该看到登录页面。

## 首次使用

### 1. 注册账号

1. 点击"立即注册"按钮
2. 填写注册信息：
   - 用户名：输入你想要的用户名
   - 邮箱：输入你的邮箱（可选）
   - 密码：输入密码（至少6位）
3. 点击"注册"按钮
4. 注册成功后会提示登录

### 2. 登录

1. 输入刚才注册的用户名和密码
2. 点击"登录"按钮
3. 登录成功后跳转到待办事项列表

### 3. 添加第一个待办事项

1. 在顶部输入框输入："学习Vue3"
2. 按回车或点击"添加"按钮
3. 第一个待办事项创建成功！

## 停止服务

### 停止后端服务

在运行后端的PowerShell窗口中按 `Ctrl + C`

### 停止前端服务

在运行前端的PowerShell窗口中按 `Ctrl + C`

## 故障排查

### 问题1：数据库连接失败

**错误信息：**
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**解决方案：**
1. 检查MySQL服务是否启动：
   ```powershell
   net start | findstr MySQL
   ```
2. 如果未启动，启动MySQL服务：
   ```powershell
   net start MySQL80
   ```
3. 检查 `.env` 文件中的数据库配置是否正确

### 问题2：端口被占用

**错误信息：**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**解决方案：**

方法1：修改端口
- 后端：修改 `backend/.env` 中的 `PORT`
- 前端：修改 `frontend/vite.config.js` 中的 `server.port`

方法2：关闭占用端口的进程

Windows PowerShell：
```powershell
# 查找占用3000端口的进程
netstat -ano | findstr :3000

# 结束进程（替换PID为实际的进程ID）
taskkill /PID <PID> /F
```

### 问题3：npm install失败

**错误信息：**
```
npm ERR! network timeout
```

**解决方案：**

方法1：使用国内镜像源
```powershell
npm config set registry https://registry.npmmirror.com
```

方法2：清理缓存后重试
```powershell
npm cache clean --force
npm install
```

### 问题4：前端无法连接后端

**症状：**
- 前端页面可以访问，但无法登录或获取数据
- 浏览器控制台显示CORS错误

**解决方案：**
1. 确认后端服务正在运行
2. 检查 `frontend/vite.config.js` 中的代理配置：
   ```javascript
   proxy: {
     '/api': {
       target: 'http://localhost:3000',
       changeOrigin: true
     }
   }
   ```
3. 重启前端服务

### 问题5：JWT认证失败

**错误信息：**
```
Unauthorized: 无效的认证令牌
```

**解决方案：**
1. 退出当前账号
2. 重新登录
3. 如果仍然失败，清除浏览器localStorage：
   - 按F12打开开发者工具
   - 进入Application标签
   - 找到Local Storage
   - 清除所有数据

## 开发模式提示

### 自动重启

后端使用 `nodemon`，前端使用 Vite HMR（热模块替换），代码修改后会自动重启/刷新，无需手动重启服务。

### 查看日志

后端日志会直接显示在PowerShell窗口中，包括：
- 请求日志
- 错误信息
- 数据库查询日志

前端日志需要打开浏览器开发者工具（F12）查看。

## 生产环境部署

### 后端部署

1. 设置环境变量：
   ```powershell
   $env:NODE_ENV="production"
   ```

2. 使用PM2管理进程（推荐）：
   ```powershell
   npm install -g pm2
   pm2 start server.js --name todo-app-backend
   pm2 startup
   pm2 save
   ```

3. 配置Nginx反向代理

### 前端部署

1. 构建生产版本：
   ```powershell
   npm run build
   ```

2. 部署 `dist` 目录到静态服务器

## 下一步

- 阅读 `backend/README.md` 了解API接口详情
- 阅读 `frontend/README.md` 了解前端开发
- 根据需要修改代码和功能

## 获取帮助

如遇到其他问题，请检查：
1. Node.js和MySQL版本是否符合要求
2. 是否有防火墙阻止连接
3. 是否有足够的磁盘空间
4. 是否有正确的文件权限

祝使用愉快！
