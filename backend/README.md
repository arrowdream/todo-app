# Todo List 后端项目

基于 Node.js + Express + MySQL 开发的 Todo List 应用后端API服务。

## 功能特性

- 用户注册和登录（JWT认证）
- 待办事项的增删改查
- 密码加密存储
- RESTful API设计
- 完善的错误处理

## 技术栈

- Node.js
- Express.js
- MySQL
- bcryptjs（密码加密）
- jsonwebtoken（JWT认证）
- cors（跨域处理）

## 数据库配置

1. 首先创建MySQL数据库：

```bash
mysql -u root -p < database.sql
```

或者在MySQL命令行中执行 `database.sql` 文件中的SQL语句。

2. 配置环境变量：

复制 `.env.example` 为 `.env` 并修改配置：

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=todo_app
JWT_SECRET=your_secret_key_here
PORT=3000
```

## 安装依赖

```bash
cd e:/CodeBuddy/todo-app/backend
npm install
```

## 启动服务器

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

服务器将在 http://localhost:3000 启动

## API 接口文档

### 认证接口

#### 注册用户
```
POST /api/auth/register
Content-Type: application/json

请求体：
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}

响应：
{
  "message": "注册成功",
  "userId": 1
}
```

#### 用户登录
```
POST /api/auth/login
Content-Type: application/json

请求体：
{
  "username": "testuser",
  "password": "password123"
}

响应：
{
  "message": "登录成功",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com"
  }
}
```

### 待办事项接口

所有待办事项接口都需要在请求头中携带JWT token：

```
Authorization: Bearer <your_token>
```

#### 获取所有待办事项
```
GET /api/todos

响应：
[
  {
    "id": 1,
    "user_id": 1,
    "title": "完成项目",
    "description": "完成Todo List项目开发",
    "completed": false,
    "priority": "high",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
]
```

#### 创建待办事项
```
POST /api/todos
Content-Type: application/json

请求体：
{
  "title": "完成项目",
  "description": "完成Todo List项目开发",
  "priority": "high"
}

响应：
{
  "id": 1,
  "user_id": 1,
  "title": "完成项目",
  "description": "完成Todo List项目开发",
  "completed": false,
  "priority": "high",
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z"
}
```

#### 更新待办事项
```
PUT /api/todos/:id
Content-Type: application/json

请求体：
{
  "title": "更新后的标题",
  "description": "更新后的描述",
  "completed": true,
  "priority": "medium"
}

响应：更新后的待办事项
```

#### 删除待办事项
```
DELETE /api/todos/:id

响应：
{
  "message": "删除成功"
}
```

#### 获取单个待办事项
```
GET /api/todos/:id

响应：待办事项详情
```

## 项目结构

```
backend/
├── config/
│   └── database.js       # 数据库配置
├── middleware/
│   └── auth.js           # JWT认证中间件
├── routes/
│   ├── auth.js           # 认证路由
│   └── todos.js          # 待办事项路由
├── database.sql          # 数据库初始化脚本
├── server.js             # 服务器入口文件
├── package.json          # 项目配置
└── .env.example          # 环境变量示例
```

## 数据库表结构

### users 表
- `id`: 用户ID（主键，自增）
- `username`: 用户名（唯一）
- `password`: 密码（bcrypt加密）
- `email`: 邮箱（唯一）
- `created_at`: 创建时间
- `updated_at`: 更新时间

### todos 表
- `id`: 待办事项ID（主键，自增）
- `user_id`: 所属用户ID（外键）
- `title`: 标题
- `description`: 描述
- `completed`: 完成状态
- `priority`: 优先级（high/medium/low）
- `created_at`: 创建时间
- `updated_at`: 更新时间

## 安全说明

- 密码使用 bcrypt 加密存储
- 使用 JWT 进行身份认证
- 所有待办事项操作都验证用户身份
- 使用 CORS 处理跨域请求
- 输入验证和错误处理
