const messages = JSON.parse(document.getElementById('translations')?.textContent || '{}');
export const en = document.documentElement.lang === 'en';
export const tr = (key) => (Object.hasOwn(messages, key) ? messages[key] : key);
