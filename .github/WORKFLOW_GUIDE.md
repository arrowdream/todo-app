# GitHub Actions CI/CD 配置说明

## 工作流概览

本项目包含三条 GitHub Actions 工作流，覆盖从代码提交到生产部署的完整链路：

```
.github/
├── workflows/
│   ├── ci.yml          # 持续集成：构建 + 后端检查 + E2E 测试
│   ├── deploy.yml      # 持续部署：生产环境发布
│   └── pr-check.yml    # PR 检查：轻量级快速冒烟测试
└── dependabot.yml      # 自动依赖更新
```

---

## 工作流详情

### 1. `ci.yml` — 持续集成

**触发条件**：Push 到 `main` / `master` / `develop` 分支，或 Pull Request。

| Job | 内容 | 依赖 |
|-----|------|------|
| `frontend-build` | 安装依赖 → `vite build` → 上传产物 | 无 |
| `backend-check` | 安装依赖 → 启动 MySQL → 运行后端 → 健康检查 | 无 |
| `e2e-tests` | 安装 Playwright → 启动前后端 → 运行 Chromium E2E 测试 | 前两个 Job 通过 |

### 2. `deploy.yml` — 持续部署

**触发条件**：Push 到 `main` / `master` 分支，或打 `v*.*.*` 标签，或手动触发。

| Job | 内容 |
|-----|------|
| `build` | 生产构建前端，输出 `dist/` |
| `deploy-server` | SSH 连接服务器 → 拉取代码 → PM2 重启后端 → SCP 上传前端静态文件 → 健康验证 |
| `notify` | 部署成功/失败通知 |

### 3. `pr-check.yml` — PR 快速检查

**触发条件**：Pull Request 创建/更新。

- 只检查有变更的部分（前端/后端），未变更部分直接跳过，节省时间
- 自动在 PR 下方评论检查结果

---

## 必须配置的 GitHub Secrets

在 `Settings → Secrets and variables → Actions` 中添加以下 Secrets：

### 部署相关（deploy.yml 必需）

| Secret 名称 | 说明 | 示例 |
|-------------|------|------|
| `SERVER_HOST` | 服务器 IP 或域名 | `123.45.67.89` |
| `SERVER_USER` | SSH 登录用户名 | `ubuntu` |
| `SERVER_SSH_KEY` | SSH 私钥内容（PEM 格式） | `-----BEGIN RSA PRIVATE KEY-----...` |
| `SERVER_PORT` | SSH 端口（默认 22） | `22` |
| `APP_DIR` | 服务器上的项目目录 | `/var/www/todo-app` |
| `FRONTEND_DIR` | 前端静态文件目录 | `/var/www/todo-app/public` |

### 应用相关

| Secret 名称 | 说明 | 示例 |
|-------------|------|------|
| `JWT_SECRET` | JWT 签名密钥（生产环境请设置强密码） | `your_strong_random_secret_here` |

### GitHub Variables（非敏感）

在 `Settings → Variables → Actions` 中添加：

| Variable 名称 | 说明 |
|--------------|------|
| `APP_URL` | 应用访问地址，用于部署验证 | `https://yourdomain.com` |

---

## 服务器准备清单

在首次使用 CD 工作流前，需要在服务器上完成以下准备：

```bash
# 1. 安装 Node.js 20+
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# 2. 安装 PM2（进程管理）
npm install -g pm2
pm2 startup

# 3. 安装并配置 MySQL
sudo apt install -y mysql-server
# 创建数据库和用户，导入 backend/database.sql

# 4. 克隆项目
git clone https://github.com/<your-org>/todo-app.git /var/www/todo-app

# 5. 配置后端环境变量
cp /var/www/todo-app/backend/.env.example /var/www/todo-app/backend/.env
# 编辑 .env 填入真实数据库密码和 JWT_SECRET

# 6. 首次启动后端
cd /var/www/todo-app/backend && npm ci --production
pm2 start server.js --name todo-backend
pm2 save

# 7. 配置 Nginx（可选，将前端静态文件和后端 API 反向代理到同一域名）
```

---

## 本地运行 Workflow 调试（act）

可使用 [act](https://github.com/nektos/act) 在本地模拟 GitHub Actions：

```bash
# 安装 act
brew install act  # macOS
# 或 Windows: choco install act-cli

# 本地运行 CI
act push --secret-file .secrets

# 本地运行特定 Job
act push -j frontend-build
```

`.secrets` 文件示例（不要提交到 git）：
```
JWT_SECRET=local_test_secret
```

---

## 工作流执行流程图

```
代码 Push/PR
     │
     ├─── PR Check (pr-check.yml) ────────────────────────────────────►  PR 评论
     │         └── 仅检查变更部分（前端构建 / 后端语法）
     │
     └─── CI (ci.yml)
              ├── frontend-build ──────────────┐
              ├── backend-check ───────────────┤
              └── e2e-tests (等待前两个)◄───────┘
                       └── Playwright Chromium 测试
                                │
                                ▼（仅 main/master 分支 Push）
                         CD (deploy.yml)
                              ├── build（前端生产构建）
                              ├── deploy-server（SSH 部署）
                              └── notify（结果通知）
```
