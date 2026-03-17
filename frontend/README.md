# Todo List 前端项目

基于 Vue 3 + Element Plus 开发的 Todo List 应用前端界面。

## 功能特性

- 用户登录和注册
- 待办事项的增删改查
- 事项状态切换（完成/未完成）
- 优先级设置（高/中/低）
- 筛选和排序功能
- 响应式设计
- 统计信息展示

## 技术栈

- Vue 3
- Vue Router
- Axios
- Element Plus
- Vite

## 安装依赖

```bash
cd e:/CodeBuddy/todo-app/frontend
npm install
```

## 配置说明

后端API地址已在 `vite.config.js` 中配置代理：
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:3000',
    changeOrigin: true
  }
}
```

## 启动项目

```bash
npm run dev
```

应用将在 http://localhost:5173 启动

## 构建生产版本

```bash
npm run build
```

## 项目结构

```
frontend/
├── src/
│   ├── views/
│   │   ├── Login.vue      # 登录和注册页面
│   │   └── TodoList.vue   # Todo列表管理页面
│   ├── utils/
│   │   └── request.js     # Axios请求封装
│   ├── App.vue            # 根组件
│   └── main.js            # 应用入口
├── index.html             # HTML模板
├── package.json           # 项目配置
└── vite.config.js         # Vite配置
```

## 使用说明

1. 首次使用需要注册账号
2. 登录后可以添加、编辑、删除待办事项
3. 点击事项前的圆圈可切换完成状态
4. 使用筛选按钮查看不同状态的待办事项
5. 可以通过编辑按钮添加描述和设置优先级
