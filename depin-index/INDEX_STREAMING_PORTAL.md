# DePIN INDEX STREAMING PORTAL

## Overview

Real-time search engine index streaming for decentralized infrastructure providers (DePIN) on the Hieroglyph ecosystem.

## DePIN Node Registry
```json
{
  "nodeID": "node_0x...",
  "operator": "0x...",
  "serviceType": "compute|storage|bandwidth|validation",
  "reputation": {
    "uptime": 99.9,
    "latency_ms": 45,
    "rating": 4.8
  },
  "pricing": {
    "currency": "HGLPH_TOKEN",
    "hourly_rate": 0.50
  }
}
```

## Real-Time Streaming Protocol (HGLPH-LIVE-01)

### WebSocket Connection
```javascript
const socket = new WebSocket('wss://hieroglyph.x/stream/depin-index');

socket.onopen = () => {
  socket.send(JSON.stringify({
    action: 'subscribe',
    channels: ['node_updates', 'index_changes', 'reputation_shifts']
  }));
};

socket.onmessage = (event) => {
  const update = JSON.parse(event.data);
  console.log('Index Update:', update);
};
```

## Search Endpoint

```
GET /api/v1/depin-index/search?q=compute&serviceType=compute&maxResults=50
```

**Portal Status:** OPERATIONAL  
**Last Updated:** May 29, 2026