/**
 * 安全工具函数 - 防止XSS和SQL注入攻击
 */

/**
 * HTML实体编码 - 防止XSS攻击
 */
export function escapeHtml(text) {
  if (!text || typeof text !== 'string') return text

  const htmlEntities = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '/': '&#x2F;'
  }

  return text.replace(/[&<>"'/]/g, (char) => htmlEntities[char])
}

/**
 * SQL注入危险字符检测
 */
export function detectSqlInjection(text) {
  if (!text || typeof text !== 'string') return false

  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|EXEC|UNION|WHERE|OR|AND)\b)/i,
    /(--|\/\*|\*\/|;|@@|@@@)/,
    /(=|==|!=|<>|<|>|<=|>=)/i,
    /(\b(CASE|WHEN|THEN|ELSE|END)\b)/i,
    /(\b(HAVING|GROUP|ORDER|BY)\b)/i,
    /(\b(JOIN|INNER|LEFT|RIGHT|OUTER)\b)/i
  ]

  return sqlPatterns.some(pattern => pattern.test(text))
}

/**
 * XSS攻击检测
 */
export function detectXss(text) {
  if (!text || typeof text !== 'string') return false

  const xssPatterns = [
    /<script\b[^>]*>([\s\S]*?)<\/script>/gi,
    /<iframe\b[^>]*>([\s\S]*?)<\/iframe>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<\s*(img|body|link|meta|style|object|embed|form|input|button)\b/i,
    /data:text\/html/gi,
    /eval\s*\(/gi,
    /document\.(write|cookie)/gi,
    /window\.(location|open)/gi
  ]

  return xssPatterns.some(pattern => pattern.test(text))
}

/**
 * 输入长度验证
 */
export function validateLength(text, min = 0, max = 200) {
  if (!text) return min === 0

  const length = text.trim().length
  return length >= min && length <= max
}

/**
 * 用户名验证（字母、数字、下划线）
 */
export function validateUsername(text) {
  if (!text || typeof text !== 'string') return false

  // 只允许字母、数字、下划线、中文，3-20个字符
  const usernamePattern = /^[\w\u4e00-\u9fa5]{3,20}$/
  return usernamePattern.test(text.trim())
}

/**
 * 邮箱验证
 */
export function validateEmail(text) {
  if (!text || typeof text !== 'string') return false

  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return emailPattern.test(text.trim())
}

/**
 * 密码强度验证
 */
export function validatePasswordStrength(text) {
  if (!text || typeof text !== 'string') {
    return { score: 0, message: '密码不能为空' }
  }

  let score = 0
  const messages = []

  if (text.length < 6) {
    messages.push('密码长度至少6位')
  } else {
    score += 1
    if (text.length >= 8) score += 1
  }

  if (/[a-z]/.test(text)) {
    score += 1
  } else {
    messages.push('需要包含小写字母')
  }

  if (/[A-Z]/.test(text)) {
    score += 1
  } else {
    messages.push('建议包含大写字母')
  }

  if (/[0-9]/.test(text)) {
    score += 1
  } else {
    messages.push('需要包含数字')
  }

  if (/[^a-zA-Z0-9]/.test(text)) {
    score += 1
  } else {
    messages.push('建议包含特殊字符')
  }

  const strengthLevels = {
    0: { text: '非常弱', color: '#ff4d4f' },
    1: { text: '弱', color: '#ff4d4f' },
    2: { text: '较弱', color: '#ff7a45' },
    3: { text: '中等', color: '#ffc53d' },
    4: { text: '较强', color: '#73d13d' },
    5: { text: '强', color: '#52c41a' },
    6: { text: '非常强', color: '#389e0d' }
  }

  return {
    score,
    maxScore: 6,
    strength: strengthLevels[Math.min(score, 6)],
    messages: messages.length > 0 ? messages : null
  }
}

/**
 * 安全的表单输入处理
 */
export function sanitizeInput(text, options = {}) {
  if (!text || typeof text !== 'string') return ''

  const {
    escape = true,
    trim = true,
    maxLength = 200,
    removeSpecialChars = false
  } = options

  let sanitized = text

  // 去除首尾空格
  if (trim) {
    sanitized = sanitized.trim()
  }

  // 限制长度
  if (maxLength > 0 && sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength)
  }

  // 移除特殊字符（可选）
  if (removeSpecialChars) {
    sanitized = sanitized.replace(/[<>\"'&]/g, '')
  }

  // HTML转义
  if (escape) {
    sanitized = escapeHtml(sanitized)
  }

  return sanitized
}

/**
 * 检测输入内容的安全性
 */
export function checkInputSecurity(text, inputType = 'text') {
  const errors = []
  const warnings = []

  if (!text) {
    return { isValid: true, errors, warnings }
  }

  // 检测SQL注入
  if (detectSqlInjection(text)) {
    errors.push('输入包含不安全的SQL语句')
  }

  // 检测XSS
  if (detectXss(text)) {
    errors.push('输入包含潜在的XSS攻击代码')
  }

  // 检测过长的输入
  if (text.length > 200) {
    warnings.push('输入内容过长')
  }

  // 根据输入类型进行特定验证
  switch (inputType) {
    case 'username':
      if (!validateUsername(text)) {
        errors.push('用户名格式不正确')
      }
      break

    case 'email':
      if (!validateEmail(text)) {
        errors.push('邮箱格式不正确')
      }
      break

    case 'password':
      if (text.length < 6) {
        errors.push('密码长度至少6位')
      }
      break
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  }
}
