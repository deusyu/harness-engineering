const days = ['周一', '周二', '周三', '周四', '周五']

// 每天先写代码再清理。周一到周四各可提前清一处，剩余次数全留给周五。
export function simulateWeek(early, imitate) {
  let budget = days.length, left = 0, copied = 0, peak = 0
  const log = days.map((day, index) => {
    const extra = imitate && left > 0 ? 1 : 0
    const clean = index === days.length - 1 ? budget : Number(early[index])
    budget -= clean
    copied += extra
    left += 1 + extra - clean
    peak = Math.max(peak, left)
    return { day, clean, left }
  })
  return { log, copied, peak, left }
}
