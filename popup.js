(async () => {
  const statusEl = document.getElementById('status');
  const trustEl = document.getElementById('trust');
  const fpsEl = document.getElementById('fps');
  const latencyEl = document.getElementById('latency');
  const alertsEl = document.getElementById('alerts');
  const logEl = document.getElementById('log');

  let isRunning = false;
  let alertCount = 0;

  // Load logger script (injected via content script)
  const logger = {
    async getAll() {
      return (await chrome.storage.local.get('deepguard_logs'))?.deepguard_logs || [];
    },
    async exportJSON() {
      const logs = await this.getAll();
      const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `deepguard-logs-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  function updateStatus(active) {
    isRunning = active;
    statusEl.textContent = active ? 'Analysis Active' : 'Idle';
    statusEl.classList.toggle('active', active);
  }

  function updateMetrics(payload) {
    if (payload.finalScore !== undefined) {
      trustEl.textContent = Math.round(payload.finalScore * 100) + '%';
    }
    if (payload.fps !== undefined) fpsEl.textContent = payload.fps;
    if (payload.latency !== undefined) latencyEl.textContent = payload.latency + 'ms';
  }

  function incrementAlerts() {
    alertCount++;
    alertsEl.textContent = alertCount;
  }

  function renderLogs(logs) {
    logEl.innerHTML = logs.slice(0, 10).map(entry => {
      const cls = entry.level || 'info';
      const time = new Date(entry.timestamp).toLocaleTimeString();
      return `<div class="log-entry ${cls}">[${time}] ${entry.message}</div>`;
    }).join('');
  }

  async function refreshLogs() {
    const logs = await logger.getAll();
    renderLogs(logs);
  }

  // Start detection
  document.getElementById('startBtn').onclick = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      // Send message to content script to start detection
      chrome.tabs.sendMessage(tab.id, { type: "START_DETECTION" });
      updateStatus(true);
      await refreshLogs();
    }
  };

  // Stop detection
  document.getElementById('stopBtn').onclick = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      // Send message to content script to stop detection
      chrome.tabs.sendMessage(tab.id, { type: "STOP_DETECTION" });
    }
    updateStatus(false);
    trustEl.textContent = '--';
    fpsEl.textContent = '--';
    latencyEl.textContent = '--';
  };

  // Export logs
  document.getElementById('exportBtn').onclick = async () => {
    await logger.exportJSON();
  };

  // Listen for analysis results from background
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === 'ANALYSIS_RESULT') {
      console.log('📊 Received analysis result:', msg.payload);
      updateMetrics(msg.payload);
      if (msg.payload.finalScore < 0.4) {
        incrementAlerts();
      }
      // Update status to show it's actively analyzing
      if (!isRunning) {
        updateStatus(true);
      }
    }
  });

  // Initial state
  updateStatus(false);
  refreshLogs();
})();
