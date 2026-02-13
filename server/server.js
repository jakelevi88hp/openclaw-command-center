import express from 'express';
import cors from 'cors';
import axios from 'axios';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8089;
const API_KEY = process.env.MC_API_TOKEN || '';
const ENABLE_EXEC = (process.env.MC_ENABLE_EXEC || 'false') === 'true';
const GW_BASE = process.env.GATEWAY_BASE || 'http://127.0.0.1:18789';
const GW_TOKEN = process.env.GATEWAY_TOKEN || '';

function auth(req, res, next) {
  if (!API_KEY) return res.status(500).json({ error: 'MC_API_TOKEN not set' });
  const key = req.header('X-API-Key');
  if (key !== API_KEY) return res.status(401).json({ error: 'unauthorized' });
  next();
}

async function gw(path, opts = {}) {
  const url = `${GW_BASE}${path}`;
  const headers = { 'Authorization': `Bearer ${GW_TOKEN}` };
  return axios({ url, headers, ...opts });
}

app.get('/api/health', auth, async (req, res) => {
  try {
    const { data } = await gw('/health');
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: 'gateway_unreachable', detail: e.message });
  }
});

app.get('/api/channels', auth, async (req, res) => {
  try {
    const { data } = await gw('/channels');
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: 'gateway_error', detail: e.message });
  }
});

app.get('/api/alerts', auth, async (req, res) => {
  // Basic file scrape of alerts dir
  const fs = await import('fs');
  const path = '/home/jacob/openclaw-ops/alerts';
  try {
    const files = fs.readdirSync(path).sort().slice(-20);
    res.json({ files });
  } catch (e) {
    res.status(200).json({ files: [], note: 'alerts dir not available' });
  }
});

app.post('/api/exec', auth, async (req, res) => {
  if (!ENABLE_EXEC) return res.status(403).json({ error: 'exec_disabled' });
  const { command } = req.body || {};
  if (!command) return res.status(400).json({ error: 'missing command' });
  const cp = await import('child_process');
  cp.exec(command, { timeout: 15000 }, (err, stdout, stderr) => {
    if (err) return res.status(500).json({ error: 'exec_failed', detail: stderr || err.message });
    res.json({ ok: true, stdout, stderr });
  });
});

const server = http.createServer(app);
const io = new SocketIOServer(server, { cors: { origin: '*' } });

async function pushHealth() {
  try {
    const { data } = await gw('/health');
    io.emit('health', data);
  } catch (e) {
    io.emit('health', { error: 'gateway_unreachable' });
  }
}
setInterval(pushHealth, 10000);

server.listen(PORT, () => {
  console.log(`Mission Control API on :${PORT}`);
});
