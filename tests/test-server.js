// Test script to verify local HTTP serving of broda-web
const http = require('http');
const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, '..');
const PORT = 3334;

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json'
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(baseDir, reqPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(PORT, async () => {
  console.log(`Local test server running at http://localhost:${PORT}`);

  const testUrls = [
    '/',
    '/css/styles.css',
    '/js/config.js',
    '/js/data-fallback.js',
    '/js/sheets.js',
    '/js/app.js',
    '/assets/images/hero-showcase.png',
    '/assets/products/luffy-wanted.png'
  ];

  let allOk = true;

  for (const urlPath of testUrls) {
    await new Promise((resolve) => {
      http.get(`http://localhost:${PORT}${urlPath}`, (res) => {
        if (res.statusCode === 200) {
          console.log(`✓ 200 OK: ${urlPath}`);
        } else {
          console.error(`✗ FAIL ${res.statusCode}: ${urlPath}`);
          allOk = false;
        }
        res.resume();
        resolve();
      }).on('error', (err) => {
        console.error(`✗ ERROR on ${urlPath}:`, err.message);
        allOk = false;
        resolve();
      });
    });
  }

  server.close(() => {
    if (allOk) {
      console.log("\nPASS: All HTTP endpoints serve cleanly without 404 errors!");
      process.exit(0);
    } else {
      console.error("\nFAIL: Some endpoints failed.");
      process.exit(1);
    }
  });
});
