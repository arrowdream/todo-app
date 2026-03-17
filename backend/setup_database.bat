@echo off
cd /d "%~dp0"
echo 正在设置数据库...
mysql -u root todo_app < database.sql
if %errorlevel% equ 0 (
    echo 数据库设置成功！
) else (
    echo 数据库设置失败，请检查MySQL连接和密码
)
pause
