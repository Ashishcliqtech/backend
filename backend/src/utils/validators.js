export function cleanText(value, max=100) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g,'').trim().slice(0,max);
}
