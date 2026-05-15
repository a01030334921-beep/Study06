const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const ALLOWED_EXT = new Set(['.html', '.css', '.js', '.png', '.jpg', '.ico', '.svg', '.woff', '.woff2']);
const MIME = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2'
};

http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];
  const filePath = path.resolve(__dirname, (urlPath === '/' ? 'index.html' : urlPath).replace(/^\/+/, ''));
  const root = path.resolve(__dirname);

  // 디렉토리 탈출 및 숨김 파일(.으로 시작) 차단
  const rel = path.relative(root, filePath);
  if (rel.startsWith('..') || path.basename(filePath).startsWith('.')) {
    res.writeHead(403); res.end('Forbidden'); return;
  }

  const ext = path.extname(filePath).toLowerCase();
  if (!ALLOWED_EXT.has(ext)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(data);
  });
}).listen(PORT, () => {
  console.log(`서버 실행 중: http://localhost:${PORT}`);
  console.log('브라우저에서 위 주소로 접속하세요. 종료: Ctrl+C');
});
