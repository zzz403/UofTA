// Only the local build enables this flag. A URL can preselect practice,
// but cannot enable it on a release build or a non-loopback host.
export const onLoopback = () => ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)

export function addPracticeControls(dialog) {
  const style = document.createElement('style')
  style.textContent = `
#practice-option{display:flex;gap:.65em;align-items:center;width:fit-content;cursor:pointer;
  margin-top:.75em;padding:.62em 1em;border-radius:30px;background:#091b2dd9;border:1px solid #ffffff42;
  font-size:clamp(12px,1.05vw,17px);font-weight:600}
#practice-option input{margin:0;width:1.2em;height:1.2em;accent-color:var(--tint);cursor:pointer}
#practice-option:has(:checked){border-color:var(--tint);color:var(--tint)}
#turbo {
  transition:none;text-shadow:none;display:flex;align-items:center;gap:7px;pointer-events:auto;touch-action:manipulation;
  margin-top:8px;padding:9px 14px;background:#102131e6;border:1px solid #ffffff88;
  border-radius:22px;font-size:14px;font-weight:700;color:white;
}
#turbo[aria-pressed="true"] {background:var(--acid);color:#0b1924}
`
  document.head.append(style)
  dialog.querySelector('article').insertAdjacentHTML('beforeend',
    '<label id="practice-option"><input type="checkbox" id="practice"><span></span></label>')
  document.getElementById('time').insertAdjacentHTML('afterend', '<button id="turbo" hidden></button>')
  const checkbox = dialog.querySelector('#practice')
  checkbox.checked = new URLSearchParams(location.search).get('practice') === '1'
  return checkbox
}
