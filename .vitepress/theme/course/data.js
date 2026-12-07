// 解码 course-blocks.mjs 在构建期写进组件属性的 base64(JSON)。SSR（Node）与浏览器都有 atob / TextDecoder。
export function decodeData(b64) {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

// 课程进度只存在读者自己的浏览器里，键名统一前缀，进度页据此汇总。
export const STORAGE_PREFIX = 'ha-course:'

export function readProgress(key) {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_PREFIX + key) || 'null')
  } catch {
    return null
  }
}

export function writeProgress(key, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
  } catch {
    // 隐私模式或存储被禁用：交互照常，只是不记住
  }
}
