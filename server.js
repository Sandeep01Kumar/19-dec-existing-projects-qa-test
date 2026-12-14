const app = require('express')();

const hostname = '127.0.0.1';
const port = 3000;

// res.setHeader sends exactly 'text/plain'; res.set would append '; charset=utf-8'.
app.get('/', (req, res) => res.setHeader('Content-Type', 'text/plain').end('Hello, World!\n'));
app.get('/good-evening', (req, res) => res.setHeader('Content-Type', 'text/plain').end('Good evening\n'));

app.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});
