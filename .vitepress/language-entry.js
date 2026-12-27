// Inline on the Chinese home page only, before first paint. Never redirect an
// explicit article, fragment, in-site visit, reload, history traversal or embed.
(() => {
  if (location.pathname !== '/' || location.hash || self !== top ||
      document.referrer.startsWith(location.origin + '/') ||
      performance.getEntriesByType?.('navigation')[0]?.type !== 'navigate') return

  let saved
  try { saved = localStorage.getItem('he:language') } catch {}
  function preferredHome() {
    for (const tag of [saved, ...(navigator.languages || []), navigator.language]) {
      switch (tag?.split('-')[0].toLowerCase()) {
        case 'zh': return '/'
        case 'en': return '/en/'
        case 'ja': return '/ja/'
        case 'ko': return '/ko/'
      }
    }
    let zone
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone } catch {}
    if (zone === 'Asia/Tokyo') return '/ja/'
    if (zone === 'Asia/Seoul') return '/ko/'
    if (['Asia/Shanghai', 'Asia/Urumqi', 'Asia/Taipei', 'Asia/Hong_Kong', 'Asia/Macau'].includes(zone)) return '/'
    return '/en/'
  }
  const home = preferredHome()
  if (home !== '/') location.replace(home + location.search)
})()
