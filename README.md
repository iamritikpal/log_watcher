# Log Watcher

Simple real-time log monitoring solution using Node.js and Server-Sent Events.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start server:
   ```bash
   npm start
   ```

3. Open http://localhost:3000/log

## Method & Approach

### Server-Side Approach
- **File Monitoring**: Polls `app.log` every 1 second to check file size
- **Efficient Reading**: Only reads new content from the last known position
- **Initial Load**: Reads entire file and sends last 10 lines to new clients
- **Broadcasting**: Maintains a list of connected clients and sends updates to all

### Client-Side Approach  
- **Server-Sent Events (SSE)**: Opens persistent connection to `/api/logs/stream`
- **Real-time Display**: Receives JSON arrays of log lines and displays them
- **Auto-scroll**: Automatically scrolls to show newest entries
- **Simple UI**: Minimal interface with basic styling

### Why This Method?
- **SSE over WebSockets**: Simpler for one-way communication (server → client)
- **Polling over File Watching**: Cross-platform compatibility, easier to implement
- **Position Tracking**: Avoids re-reading entire file on each update
- **JSON Streaming**: Simple data format, easy to parse

## Testing

Add log entries:
```bash
echo "$(date) [INFO] Test log entry" >> app.log
```

## Files

- `server.js` - Express server with SSE endpoint
- `public/index.html` - Simple web client  
- `app.log` - Log file being monitored