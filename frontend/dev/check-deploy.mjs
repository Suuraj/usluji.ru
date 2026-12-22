const address = process.env.VITE_API_URL;
const url = URL.canParse(address) ? new URL(address) : null;

if (
  url?.protocol !== 'https:' ||
  ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
  url.username ||
  url.password ||
  url.search ||
  url.hash
) {
  console.error(
    'Укажите публичный HTTPS-адрес API в VITE_API_URL для GitHub Pages.',
  );
  process.exit(1);
}
