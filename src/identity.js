// Public names are optional and separate from the browser's anonymous ID.
export const nameLimit = 16
export function runnerName(value) {
  if (typeof value !== 'string' || value.length > 64) return null
  const name = value.normalize('NFC').trim().replace(/ +/g, ' ')
  if ([...name].length > nameLimit || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._'’-]*$/u.test(name)) return null
  return name
}
export const pageSize = 5
