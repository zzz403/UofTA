// A shared preference for the HTML, the live route screen and the campus map.
export function read(key, fallback = '') {
  try {
    return localStorage.getItem('classdash.' + key) ?? fallback
  } catch {
    return fallback
  }
}
export function store(key, value) {
  try {
    localStorage.setItem('classdash.' + key, value)
    return true
  } catch {
    return false
  }
}
const locale = new URL(location.href).searchParams.get('lang')
const choose = (s) => (['zh', 'en'].includes(s) ? s : null)
export let language =
  choose(locale) || choose(read('language')) || (/^zh\b/i.test(navigator.language) ? 'zh' : 'en')
export const t = (zh, en) => (language === 'zh' ? zh : en)
export function translate() {
  document.documentElement.lang = t('zh-CN', 'en')
  document.title = t('UofTA · Front Campus | 多大赶课', 'UofTA · Front Campus')
  for (const el of document.querySelectorAll('[data-zh]')) el.textContent = t(el.dataset.zh, el.dataset.en)
  for (const el of document.querySelectorAll('[data-lzh]')) {
    const label = t(el.dataset.lzh, el.dataset.len)
    el.setAttribute('aria-label', label)
    if (el.tagName === 'BUTTON') el.title = label
  }
  for (const btn of document.querySelectorAll('[data-language]'))
    btn.setAttribute('aria-pressed', String(btn.dataset.language === language))
}
export function languages(redraw) {
  translate()
  for (const button of document.querySelectorAll('[data-language]'))
    button.onclick = () => {
      if (button.dataset.language === language) return
      language = button.dataset.language
      store('language', language)
      // Explicit share links honor ?lang until the player changes the language.
      if (locale)
        try {
          const url = new URL(location.href)
          url.searchParams.set('lang', language)
          history.replaceState(null, '', url)
        } catch {}
      translate()
      redraw()
    }
}
