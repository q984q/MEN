/* Локальный сервер с clean URLs и реальным 404 — запуск: node tools/serve.js */
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  let file = path.join(root, p);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file = file + '.html';
  let code = 200;
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    code = 404; file = path.join(root, '404.html');
    if (!fs.existsSync(file)) { res.statusCode = 404; res.end('404'); return; }
  }
  res.statusCode = code;
  res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
}).listen(8080, '0.0.0.0', () => console.log('N7 site: http://localhost:8080'));
