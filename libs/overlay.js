(() => {
  console.log('🎨 DeepGuard overlay loading...');
  
  const OVERLAY_ID = 'deepguard-overlay';
  let overlay = null;
  let riskScore = 1.0;
  let isAnalyzing = false;

  const css = `
    #${OVERLAY_ID} {
      position: fixed;
      top: 20px;
      right: 20px;
      background: rgba(10, 10, 15, 0.95);
      color: #00ff88;
      padding: 15px;
      border-radius: 12px;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      min-width: 260px;
      backdrop-filter: blur(10px);
      box-shadow: 0 8px 32px rgba(255, 0, 255, 0.4);
      border: 1px solid rgba(255, 0, 255, 0.3);
    }
    #${OVERLAY_ID} .header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      font-weight: 600;
      color: #ff00ff;
      text-shadow: 0 0 5px rgba(255, 0, 255, 0.5);
    }
    #${OVERLAY_ID} .score-circle {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: conic-gradient(#00ff88 0deg, #00ff88 calc(var(--score) * 360deg), #0a0a0f calc(var(--score) * 360deg));
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 12px;
      box-shadow: 0 0 20px rgba(0, 255, 136, 0.5);
    }
    #${OVERLAY_ID} .score-inner {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: #0a0a0f;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      color: #00ffff;
      text-shadow: 0 0 5px rgba(0, 255, 255, 0.5);
    }
    #${OVERLAY_ID} .score-value {
      font-size: 16px;
      line-height: 1;
    }
    #${OVERLAY_ID} .score-label {
      font-size: 10px;
      opacity: 0.7;
    }
    #${OVERLAY_ID} .indicators {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    #${OVERLAY_ID} .indicator {
      flex: 1;
      text-align: center;
      padding: 4px;
      border-radius: 4px;
      font-size: 10px;
      background: rgba(0, 255, 255, 0.1);
      border: 1px solid rgba(0, 255, 255, 0.2);
      color: #00ffff;
    }
    #${OVERLAY_ID} .status {
      margin-top: 12px;
      padding-top: 8px;
      border-top: 1px solid rgba(255, 0, 255, 0.3);
      font-size: 11px;
      text-align: center;
      padding: 6px;
      border-radius: 4px;
      background: rgba(255, 0, 255, 0.1);
      color: #ff00ff;
      text-shadow: 0 0 3px rgba(255, 0, 255, 0.3);
    }
    #${OVERLAY_ID} .status.analyzing {
      background: rgba(0, 255, 136, 0.2);
      border-color: #00ff88;
      color: #00ff88;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.6; }
    }
  `;

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  function createOverlay() {
    if (overlay) return;
    injectStyles();
    overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    document.documentElement.appendChild(overlay);
    render();
  }

  function render() {
    if (!overlay) return;
    const scorePercent = Math.round(riskScore * 100);
    const riskLevel = riskScore > 0.8 ? 'Low' : riskScore > 0.5 ? 'Medium' : 'High';
    const riskColor = riskScore > 0.8 ? '#4ade80' : riskScore > 0.5 ? '#fbbf24' : '#ef4444';
    overlay.innerHTML = `
      <div class="header">
        <i class="fas fa-shield-alt"></i>
        <span>DeepGuard Meet</span>
      </div>
      <div class="score-circle" style="--score: ${riskScore}">
        <div class="score-inner">
          <div class="score-value" style="color: ${riskColor}">${scorePercent}</div>
          <div class="score-label">${riskLevel}</div>
        </div>
      </div>
      <div class="indicators">
        <div class="indicator ${riskScore > 0.6 ? 'active' : ''}">
          <i class="fas fa-user-check"></i>
          <span>Face Verified</span>
        </div>
        <div class="indicator ${riskScore > 0.6 ? 'active' : ''}">
          <i class="fas fa-wave-square"></i>
          <span>Audio Natural</span>
        </div>
        <div class="indicator ${isAnalyzing ? 'active' : ''}">
          <i class="fas fa-brain"></i>
          <span>Analyzing</span>
        </div>
      </div>
      <div class="footer">
        ${isAnalyzing ? 'Live analysis active' : 'Analysis paused'}
      </div>
    `;
  }

  function updateScore(score) {
    riskScore = Math.max(0, Math.min(1, score));
    render();
  }

  function setAnalyzing(state) {
    isAnalyzing = state;
    render();
  }

  function destroy() {
    overlay?.remove();
    overlay = null;
  }

  // Expose API
  console.log('🔧 Exposing DeepGuard overlay API...');
  window.DeepGuardOverlay = {
    create: createOverlay,
    updateScore,
    setAnalyzing,
    destroy
  };
  
  console.log('✅ DeepGuard overlay loaded successfully');
})();
