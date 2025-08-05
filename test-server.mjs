import express from 'express';

const app = express();
const port = 5000;

app.get('/', (req, res) => {
  res.send('Servidor de teste funcionando!');
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Servidor rodando em http://localhost:${port}`);
});

// Manter o processo vivo
process.on('SIGINT', () => {
  console.log('\n🛑 Encerrando servidor...');
  server.close(() => {
    process.exit(0);
  });
});

// Evitar que o processo termine
process.on('uncaughtException', (err) => {
  console.error('Erro não capturado:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Promise rejeitada não tratada:', reason);
});
