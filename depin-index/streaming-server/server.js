// HIEROGLYPH DEPIN INDEX STREAMING SERVER
// Owner: RASHAD MASTER
// District: Fish Market District (FMD)
// Protocol: HGLPH-LIVE-01

const express = require('express');
const WebSocket = require('ws');
const { Client } = require('@opensearch-project/opensearch');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(compression());
app.use(cors({
  origin: ['https://hieroglyph.x', 'https://rashad.fmd'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

const opensearchClient = new Client({
  node: process.env.OPENSEARCH_NODE || 'https://localhost:9200',
  auth: {
    username: process.env.OPENSEARCH_USER,
    password: process.env.OPENSEARCH_PASSWORD
  }
});

const wss = new WebSocket.Server({ noServer: true });
const subscriptions = new Map();

wss.on('connection', (ws) => {
  console.log(`[HGLPH-LIVE-01] Client connected. Total: ${wss.clients.size}`);
  
  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data);
      
      if(message.action === 'subscribe') {
        subscriptions.set(ws, { channels: message.channels, timestamp: Date.now() });
        ws.send(JSON.stringify({ status: 'subscribed', channels: message.channels }));
      }
    } catch(err) {
      console.error('[ERROR]', err.message);
    }
  });
  
  ws.on('close', () => {
    subscriptions.delete(ws);
    console.log(`[HGLPH-LIVE-01] Client disconnected. Total: ${wss.clients.size}`);
  });
});

app.get('/api/v1/depin-index/search', async (req, res) => {
  try {
    const { q, serviceType, maxResults = 50 } = req.query;
    
    const searchBody = {
      query: { bool: { must: q ? [{ match: { _all: q } }] : [] } },
      size: Math.min(maxResults, 1000)
    };
    
    const response = await opensearchClient.search({
      index: 'depin-nodes',
      body: searchBody
    });
    
    res.json({
      results: response.body.hits.hits.map(hit => hit._source),
      totalCount: response.body.hits.total.value
    });
  } catch(err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'operational', timestamp: new Date().toISOString() });
});

app.get('/api/v1/portal/info', (req, res) => {
  res.json({
    name: 'Hieroglyph DePIN Index Streaming Portal',
    owner: 'RASHAD MASTER',
    protocol: 'HGLPH-LIVE-01'
  });
});

const server = app.listen(PORT, () => {
  console.log(`\n🔐 HIEROGLYPH DEPIN STREAMING PORTAL`);
  console.log(`📍 Owner: RASHAD MASTER`);
  console.log(`🚀 Status: OPERATIONAL`);
  console.log(`🔌 Port: ${PORT}\n`);
});

server.on('upgrade', (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request);
  });
});

module.exports = app;
