const express = require('express');
const app = express();
const port = 5000;

app.get('/', (req, res) => {
  res.send('Servidor de teste funcionando!');
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});

// Manter o processo vivo
process.on('SIGINT', () => {
  console.log('Servidor sendo encerrado...');
  process.exit(0);
});
