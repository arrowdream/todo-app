@echo off
chcp 65001 >nul
echo ========================================
echo Todo List 应用 - 一键启动
echo ========================================
echo.

echo [步骤 1/3] 检查数据库...
mysql -u root -e "USE todo_app; SHOW TABLES;" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ 数据库已配置
) else (
    echo 正在配置数据库...
    cd backend
    type database.sql | mysql -u root
    if %errorlevel% equ 0 (
        echo ✓ 数据库配置成功
    ) else (
        echo ✗ 数据库配置失败，请检查MySQL
        pause
        exit /b 1
    )
    cd ..
)
echo.

echo [步骤 2/3] 检查后端依赖...
if exist "backend\node_modules" (
    echo ✓ 后端依赖已安装
) else (
    echo 正在安装后端依赖（这可能需要几分钟）...
    cd backend
    call npm install
    if %errorlevel% neq 0 (
        echo ✗ 后端依赖安装失败
        pause
        exit /b 1
    )
    echo ✓ 后端依赖安装成功
    cd ..
)
echo.

echo [步骤 3/3] 检查前端依赖...
if exist "frontend\node_modules" (
    echo ✓ 前端依赖已安装
) else (
    echo 正在安装前端依赖（这可能需要几分钟）...
    cd frontend
    call npm install
    if %errorlevel% neq 0 (
        echo ✗ 前端依赖安装失败
        pause
        exit /b 1
    )
    echo ✓ 前端依赖安装成功
    cd ..
)
echo.

echo ========================================
echo 所有准备完成！
echo ========================================
echo.
echo 现在需要分别启动后端和前端：
echo.
echo 请按任意键打开后端服务...
pause >nul

start "Todo Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak >nul

echo.
echo 请按任意键打开前端服务...
pause >nul

start "Todo Frontend" cmd /k "cd frontend && npm run dev"

timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo 服务已启动！
echo ========================================
echo.
echo 后端地址: http://localhost:3000
echo 前端地址: http://localhost:5173
echo.
echo 请在浏览器中打开: http://localhost:5173
echo.
echo 首次使用需要注册账号
echo.
echo ========================================
pause
