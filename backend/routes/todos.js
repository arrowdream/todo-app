const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');

// 获取用户的所有待办事项
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [todos] = await pool.query(
      'SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC',
      [req.userId]
    );

    res.json(todos);
  } catch (error) {
    console.error('获取待办事项错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 创建新的待办事项
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ message: '标题不能为空' });
    }

    const [result] = await pool.query(
      'INSERT INTO todos (user_id, title, description, priority) VALUES (?, ?, ?, ?)',
      [req.userId, title.trim(), description || null, priority || 'medium']
    );

    // 获取创建的待办事项
    const [todos] = await pool.query(
      'SELECT * FROM todos WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(todos[0]);
  } catch (error) {
    console.error('创建待办事项错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新待办事项
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed, priority } = req.body;

    // 验证待办事项是否属于当前用户
    const [todos] = await pool.query(
      'SELECT * FROM todos WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );

    if (todos.length === 0) {
      return res.status(404).json({ message: '待办事项不存在' });
    }

    // 构建更新字段
    const updates = [];
    const values = [];

    if (title !== undefined) {
      updates.push('title = ?');
      values.push(title.trim());
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description || null);
    }
    if (completed !== undefined) {
      updates.push('completed = ?');
      values.push(completed ? 1 : 0);
    }
    if (priority !== undefined) {
      updates.push('priority = ?');
      values.push(priority);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: '没有需要更新的字段' });
    }

    values.push(id, req.userId);

    await pool.query(
      `UPDATE todos SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
      values
    );

    // 获取更新后的待办事项
    const [updatedTodos] = await pool.query(
      'SELECT * FROM todos WHERE id = ?',
      [id]
    );

    res.json(updatedTodos[0]);
  } catch (error) {
    console.error('更新待办事项错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除待办事项
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    // 验证待办事项是否属于当前用户
    const [todos] = await pool.query(
      'SELECT * FROM todos WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );

    if (todos.length === 0) {
      return res.status(404).json({ message: '待办事项不存在' });
    }

    await pool.query(
      'DELETE FROM todos WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除待办事项错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取单个待办事项
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const [todos] = await pool.query(
      'SELECT * FROM todos WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );

    if (todos.length === 0) {
      return res.status(404).json({ message: '待办事项不存在' });
    }

    res.json(todos[0]);
  } catch (error) {
    console.error('获取待办事项错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
