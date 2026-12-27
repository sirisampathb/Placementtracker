require('dotenv').config();

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const connectDatabase = require('./config/database');
const applicationRoutes = require('./routes/applicationRoutes');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();

function redactConnectionText(value) {
  let text = String(value || '');
  const uri = process.env.MONGODB_URI;

  if (uri) {
    text = text.split(uri).join('[REDACTED_MONGODB_URI]');
    try {
      const parsedUri = new URL(uri);
      const secrets = [
        parsedUri.username,
        parsedUri.password,
        decodeURIComponent(parsedUri.username),
        decodeURIComponent(parsedUri.password),
      ];
      for (const secret of secrets) {
        if (secret) text = text.split(secret).join('[REDACTED]');
      }
    } catch {
      // The URI itself is still redacted below if it appears in an error.
    }
  }

  return text.replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, '[REDACTED_MONGODB_URI]');
}

function logConnectionFailure(error) {
  const seen = new Set();
  function logError(label, currentError) {
    if (!currentError || seen.has(currentError)) return;
    seen.add(currentError);
    const name = currentError.name || 'Error';
    const code = currentError.code ? ` (${redactConnectionText(currentError.code)})` : '';
    const message = redactConnectionText(currentError.message);
    console.error(`${label}: ${name}${code}${message ? `: ${message}` : ''}`);
    if (currentError.cause) logError('Caused by', currentError.cause);
  }

  logError('MongoDB connection failed', error);
  const servers = error && error.reason && error.reason.servers;
  if (servers && typeof servers[Symbol.iterator] === 'function') {
    for (const [address, server] of servers) {
      const serverName = server.error && server.error.name
        ? server.error.name
        : server.type || 'unknown';
      console.error(`MongoDB server ${redactConnectionText(address)}: ${serverName}`);
      logError('Server error', server.error);
    }
  }
}

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
}));
app.use(express.json());

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'unavailable',
    database: connected ? 'connected' : 'disconnected',
  });
});

app.use('/api/applications', applicationRoutes);
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required to start the server.');
  }

  await connectDatabase(uri);
  const port = Number(process.env.PORT) || 5000;
  return app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    logConnectionFailure(error);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
