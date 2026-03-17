# Todo List 应用

一个功能完整的待办事项管理应用，支持多人使用，包含用户认证和任务管理功能。

## 技术栈

**前端：**
- Vue 3
- Vue Router
- Element Plus
- Axios
- Vite

**后端：**
- Node.js
- Express.js
- MySQL
- JWT认证

## 功能特性

✅ 用户注册和登录
✅ 待办事项增删改查
✅ 任务状态切换（完成/未完成）
✅ 优先级设置（高/中/低）
✅ 任务描述编辑
✅ 筛选和排序功能
✅ 统计信息展示
✅ 响应式设计
✅ 多用户数据隔离

## 项目结构

```
todo-app/
├── backend/                    # 后端项目
│   ├── config/
│   │   └── database.js        # 数据库配置
│   ├── middleware/
│   │   └── auth.js           # JWT认证中间件
│   ├── routes/
│   │   ├── auth.js           # 认证路由
│   │   └── todos.js          # 待办事项路由
│   ├── database.sql          # 数据库初始化脚本
│   ├── server.js             # 服务器入口
│   ├── package.json
│   ├── .env.example
│   └── README.md
└── frontend/                   # 前端项目
    ├── src/
    │   ├── views/
    │   │   ├── Login.vue     # 登录/注册页面
    │   │   └── TodoList.vue  # 待办事项管理
    │   ├── utils/
    │   │   └── request.js   # API请求封装
    │   ├── App.vue
    │   └── main.js
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── README.md
```

## 快速开始

### 前置要求

- Node.js (v14 或更高版本)
- MySQL (v5.7 或更高版本)
- npm 或 yarn

### 第一步：数据库配置

1. 登录MySQL：
```bash
mysql -u root -p
```

2. 执行数据库初始化脚本：
```bash
mysql -u root -p < e:/CodeBuddy/todo-app/backend/database.sql
```

或者手动执行 `backend/database.sql` 中的SQL语句。

### 第二步：后端配置

1. 进入后端目录：
```bash
cd e:/CodeBuddy/todo-app/backend
```

2. 安装依赖：
```bash
npm install
```

3. 配置环境变量：
```bash
# 复制环境变量模板
copy .env.example .env
```

编辑 `.env` 文件，修改数据库配置：
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_NAME=todo_app
JWT_SECRET=your_secret_key_here_change_this
PORT=3000
```

4. 启动后端服务：
```bash
# 开发模式（自动重启）
npm run dev

# 或生产模式
npm start
```

后端服务将在 http://localhost:3000 启动

### 第三步：前端配置

1. 新开一个终端，进入前端目录：
```bash
cd e:/CodeBuddy/todo-app/frontend
```

2. 安装依赖：
```bash
npm install
```

3. 启动前端服务：
```bash
npm run dev
```

前端服务将在 http://localhost:5173 启动

### 第四步：访问应用

在浏览器中打开：http://localhost:5173

首次使用需要注册账号，然后即可开始管理待办事项。

## 使用说明

### 用户认证

1. **注册账号**
   - 点击登录页面的"立即注册"按钮
   - 填写用户名、邮箱和密码
   - 点击注册完成

2. **登录**
   - 输入用户名和密码
   - 点击登录按钮
   - 登录成功后自动跳转到待办事项列表

### 待办事项管理

1. **添加待办事项**
   - 在顶部输入框中输入任务标题
   - 按回车或点击"添加"按钮

2. **编辑待办事项**
   - 点击任务内容打开编辑对话框
   - 修改标题、描述和优先级
   - 点击保存

3. **标记完成**
   - 点击任务前的圆圈切换完成状态
   - 已完成的任务会变灰并显示删除线

4. **删除待办事项**
   - 点击任务右侧的删除按钮
   - 确认删除操作

5. **筛选任务**
   - 使用筛选按钮：全部 / 待完成 / 已完成
   - 查看不同状态的任务

6. **排序任务**
   - 使用排序下拉框：按创建时间 / 按优先级
   - 调整任务显示顺序

7. **查看统计**
   - 顶部显示总计、已完成、待完成的数量
   - 实时更新统计信息

## API 接口

### 认证接口

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录

### 待办事项接口

- `GET /api/todos` - 获取所有待办事项
- `POST /api/todos` - 创建待办事项
- `PUT /api/todos/:id` - 更新待办事项
- `DELETE /api/todos/:id` - 删除待办事项
- `GET /api/todos/:id` - 获取单个待办事项

详细API文档请参考 `backend/README.md`

## 开发说明

### 后端开发

后端使用 Express.js 框架，采用 RESTful API 设计：

```
backend/
├── config/database.js      # 数据库连接池配置
├── middleware/auth.js      # JWT认证中间件
├── routes/auth.js          # 认证相关路由
├── routes/todos.js         # 待办事项路由
└── server.js               # Express服务器配置
```

### 前端开发

前端使用 Vue 3 组合式 API，组件化开发：

```
frontend/src/
├── views/Login.vue         # 登录/注册组件
├── views/TodoList.vue      # 待办列表组件
├── utils/request.js        # Axios请求封装
├── App.vue                 # 根组件
└── main.js                 # 应用入口
```

## 数据库表结构

### users 表
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(100) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### todos 表
```sql
CREATE TABLE todos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE,
  priority VARCHAR(20) DEFAULT 'medium',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## 常见问题

### 1. 数据库连接失败

检查 `.env` 文件中的数据库配置是否正确：
- `DB_HOST`: 数据库地址（默认localhost）
- `DB_USER`: 数据库用户名（默认root）
- `DB_PASSWORD`: 数据库密码
- `DB_NAME`: 数据库名称（默认todo_app）

### 2. 端口被占用

如果3000或5173端口被占用，可以修改：
- 后端端口：修改 `backend/.env` 中的 `PORT` 值
- 前端端口：修改 `frontend/vite.config.js` 中的 `server.port` 值

### 3. 前端无法连接后端

确保：
1. 后端服务已启动并运行在正确端口
2. `frontend/vite.config.js` 中的代理配置正确
3. 后端已启用CORS支持

### 4. JWT token过期

默认token有效期为7天，如需修改：
编辑 `backend/routes/auth.js` 中的 `expiresIn` 值

## 安全建议

1. **生产环境务必修改JWT_SECRET**
   - 使用强随机字符串作为密钥
   - 不要将 `.env` 文件提交到版本控制

2. **数据库安全**
   - 为MySQL设置强密码
   - 限制数据库用户权限
   - 定期备份数据

3. **HTTPS部署**
   - 生产环境使用HTTPS协议
   - 配置SSL证书

## 部署说明

### 后端部署

1. 设置 NODE_ENV=production
2. 使用PM2管理进程：`pm2 start server.js`
3. 配置反向代理（Nginx）

### 前端部署

1. 构建生产版本：`npm run build`
2. 将 `dist` 目录部署到静态服务器
3. 配置API代理

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！

## 联系方式

如有问题，请通过Issue反馈。
