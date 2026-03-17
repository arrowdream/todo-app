@echo off
chcp 65001 >nul
echo ========================================
echo Todo List 应用 - 快速启动脚本
echo ========================================
echo.

:: 检查Node.js
echo [1/5] 检查Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误：未检测到Node.js，请先安装Node.js
    echo 下载地址：https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js已安装
echo.

:: 检查MySQL服务
echo [2/5] 检查MySQL服务...
sc query MySQL80 >nul 2>&1
if %errorlevel% neq 0 (
    echo 警告：未检测到MySQL服务
    echo 请确保MySQL已安装并启动
    echo.
) else (
    echo ✓ MySQL服务存在
)
echo.

:: 检查后端依赖
echo [3/5] 检查后端依赖...
if not exist "backend\node_modules" (
    echo 正在安装后端依赖...
    cd backend
    call npm install
    cd ..
    echo ✓ 后端依赖安装完成
) else (
    echo ✓ 后端依赖已安装
)
echo.

:: 检查前端依赖
echo [4/5] 检查前端依赖...
if not exist "frontend\node_modules" (
    echo 正在安装前端依赖...
    cd frontend
    call npm install
    cd ..
    echo ✓ 前端依赖安装完成
) else (
    echo ✓ 前端依赖已安装
)
echo.

:: 检查.env文件
echo [5/5] 检查配置文件...
if not exist "backend\.env" (
    echo 警告：后端.env配置文件不存在
    echo 正在创建.env文件...
    copy backend\.env.example backend\.env >nul
    echo ✓ 已创建.env文件
    echo.
    echo ========================================
    echo 重要提示：请先配置 backend\.env 文件！
    echo 特别是修改 DB_PASSWORD（MySQL密码）
    echo ========================================
    echo.
    pause
)

echo ========================================
echo 所有检查完成！
echo ========================================
echo.
echo 启动步骤：
echo.
echo 1. 确保MySQL服务已启动
echo    net start MySQL80
echo.
echo 2. 创建数据库（首次使用）
echo    mysql -u root -p ^< backend\database.sql
echo.
echo 3. 启动后端服务（新开一个窗口）
echo    cd backend
echo    npm run dev
echo.
echo 4. 启动前端服务（新开一个窗口）
echo    cd frontend
echo    npm run dev
echo.
echo 5. 访问应用
echo    http://localhost:5173
echo.
echo ========================================
echo 详细说明请查看 STARTUP.md
echo ========================================
echo.
pause
