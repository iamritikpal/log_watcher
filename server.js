const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const LOG_FILE = path.join(__dirname, 'app.log');

const clients = new Set();
let lastPosition = 0;

// Serve static files
app.use(express.static('public'));

// Read last N lines efficiently
function readLastLines(filePath, numLines) {
    if (!fs.existsSync(filePath)) return [];
    
    const data = fs.readFileSync(filePath, 'utf8');
    const lines = data.trim().split('\n').filter(line => line.trim());
    return lines.slice(-numLines);
}

// SSE endpoint
app.get('/api/logs/stream', (req, res) => {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
    });

    // Send last 10 lines
    const lastLines = readLastLines(LOG_FILE, 10);
    res.write(`data: ${JSON.stringify(lastLines)}\n\n`);

    clients.add(res);
    
    req.on('close', () => clients.delete(res));
});

// Check for new log entries
function checkLogUpdates() {
    if (!fs.existsSync(LOG_FILE)) return;

    const stats = fs.statSync(LOG_FILE);
    if (stats.size > lastPosition) {
        const buffer = Buffer.alloc(stats.size - lastPosition);
        const fd = fs.openSync(LOG_FILE, 'r');
        fs.readSync(fd, buffer, 0, buffer.length, lastPosition);
        fs.closeSync(fd);
        
        const newLines = buffer.toString().trim().split('\n').filter(line => line.trim());
        if (newLines.length > 0) {
            clients.forEach(client => {
                try {
                    client.write(`data: ${JSON.stringify(newLines)}\n\n`);
                } catch (e) {
                    clients.delete(client);
                }
            });
        }
        lastPosition = stats.size;
    }
}

// Initialize
if (fs.existsSync(LOG_FILE)) {
    lastPosition = fs.statSync(LOG_FILE).size;
} else {
    fs.writeFileSync(LOG_FILE, '');
}

setInterval(checkLogUpdates, 1000);

app.get('/log', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/log`);
});
