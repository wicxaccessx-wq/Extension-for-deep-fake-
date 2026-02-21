(() => {
  console.log('📝 DeepGuard logger loading...');
  
  const LOG_KEY = 'deepguard_logs';
  const MAX_LOGS = 200;

  function logEntry(level, message, data = {}) {
    const entry = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      level, // 'info', 'warn', 'error'
      message,
      data
    };
    save(entry);
    return entry;
  }

  async function save(entry) {
    const logs = await getAll();
    logs.unshift(entry);
    if (logs.length > MAX_LOGS) logs.pop();
    await chrome.storage.local.set({ [LOG_KEY]: logs });
  }

  async function getAll() {
    const result = await chrome.storage.local.get(LOG_KEY);
    return result[LOG_KEY] || [];
  }

  async function clear() {
    await chrome.storage.local.set({ [LOG_KEY]: [] });
  }

  async function exportJSON() {
    const logs = await getAll();
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deepguard-logs-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function exportCSV() {
    const logs = await getAll();
    const headers = ['id', 'timestamp', 'level', 'message', 'data'];
    const rows = logs.map(e => [
      e.id,
      e.timestamp,
      e.level,
      e.message,
      JSON.stringify(e.data)
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deepguard-logs-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Convenience methods
  const info = (msg, data) => logEntry('info', msg, data);
  const warn = (msg, data) => logEntry('warn', msg, data);
  const error = (msg, data) => logEntry('error', msg, data);

  // Expose API
  console.log('🔧 Exposing DeepGuard logger API...');
  window.DeepGuardLogger = {
    info,
    warn,
    error,
    getAll,
    clear,
    exportJSON,
    exportCSV
  };
  
  console.log('✅ DeepGuard logger loaded successfully');
})();
