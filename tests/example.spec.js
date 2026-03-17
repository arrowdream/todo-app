import { test, expect } from '@playwright/test';

test('登录页面加载', async ({ page }) => {
  await page.goto('http://localhost:5173/login');
  await expect(page.locator('h1')).toContainText('Todo List');
});

test('注册新用户', async ({ page }) => {
  await page.goto('http://localhost:5173/login');

  // 点击"注册"按钮打开注册对话框
  await page.click('text=注册');

  // 等待对话框出现
  await page.waitForSelector('.el-dialog:visible');

  // 填写注册表单（需要填写用户名、邮箱、密码、确认密码）
  await page.fill('input[placeholder*="用户名"]', 'testuser');
  await page.fill('input[placeholder*="邮箱"]', 'test@example.com');
  await page.fill('input[placeholder*="密码"]', 'Test123456');
  await page.fill('input[placeholder*="再次输入密码"]', 'Test123456');

  // 点击注册按钮 - 使用type=primary选择器
  await page.locator('.el-dialog .el-button--primary').click();

  // 等待注册完成
  await page.waitForTimeout(2000);
});

test('添加待办事项', async ({ page }) => {
  // 1. 先注册新用户
  await page.goto('http://localhost:5173/login');
  await page.waitForLoadState('domcontentloaded');

  // 点击"注册"按钮打开注册对话框
  await page.click('text=注册');
  await page.waitForSelector('.el-dialog:visible');

  // 随机用户名避免重复注册
  const randomNum = Date.now();
  await page.fill('input[placeholder*="用户名"]', 'testuser' + randomNum);
  await page.fill('input[placeholder*="邮箱"]', 'test' + randomNum + '@example.com');
  await page.fill('input[placeholder*="密码"]', 'Test123456');
  await page.fill('input[placeholder*="再次输入密码"]', 'Test123456');

  // 点击注册按钮
  await page.locator('.el-dialog .el-button--primary').click();

  // 等待注册成功并自动填入登录表单
  await page.waitForTimeout(2000);

  // 2. 登录
  await page.waitForSelector('.login-box', { state: 'visible' });

  // 点击登录按钮
  await page.locator('.login-btn').click();

  // 3. 等待跳转到待办页面
  await page.waitForURL('**/todos', { timeout: 15000 });

  // 等待页面完全加载
  await page.waitForLoadState('networkidle');

  // 添加待办事项
  await page.fill('input[placeholder*="添加"]', '测试待办事项');
  
  await page.click('button.add-btn');

  // 验证待办事项已添加
  await expect(page.locator('.todo-title')).toContainText('测试待办事项');
});
