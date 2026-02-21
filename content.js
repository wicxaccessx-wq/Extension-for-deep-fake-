(() => {
  let streamResponse = null;
  
  console.log('🚀 DeepGuard content script loaded');
  
  // Wait for scripts to load
  const init = () => {
    console.log('🔍 Checking DeepGuard components...');
    console.log('TensorFlow.js available:', typeof tf !== 'undefined');
    console.log('Overlay available:', typeof window.DeepGuardOverlay !== 'undefined');
    console.log('Detector available:', typeof window.DeepGuardDetector !== 'undefined');
    console.log('Logger available:', typeof window.DeepGuardLogger !== 'undefined');
    
    if (window.DeepGuardOverlay && window.DeepGuardDetector && window.DeepGuardLogger) {
      console.log('✅ All DeepGuard components loaded successfully');
      window.DeepGuardOverlay.create();
      window.DeepGuardLogger.info('DeepGuard Meet loaded', { url: window.location.href });
      
      // Auto-start on test pages
      if (window.location.protocol === 'file:' || window.location.hostname === 'localhost') {
        console.log('🧪 Test environment detected, auto-starting...');
        setTimeout(() => {
          window.DeepGuardDetector.start();
        }, 1000);
      }
    } else {
      console.log('⏳ Waiting for DeepGuard components...');
      setTimeout(init, 100);
    }
  };
  
  // Start initialization
  setTimeout(init, 500);

  // Listen for background messages
  chrome.runtime.onMessage.addListener((msg) => {
    console.log('📨 Content script received message:', msg);
    
    if (msg?.type === "STREAM_READY") {
      console.log('🎥 Stream ready, starting detector');
      window.DeepGuardDetector?.start();
    }
    if (msg?.type === "DELIVER_STREAM") {
      streamResponse = msg;
      console.log('📡 Stream delivered:', msg.streamId);
    }
    if (msg?.type === "START_DETECTION") {
      console.log('🚀 Starting detection from popup');
      window.DeepGuardDetector?.start();
    }
    if (msg?.type === "STOP_DETECTION") {
      console.log('⏹️ Stopping detection from popup');
      window.DeepGuardDetector?.stop();
    }
    if (msg?.type === 'UPDATE_SCORES') {
      window.DeepGuardOverlay?.updateScore(msg.finalScore);
    }
  });

  // Auto-start if already on a meeting page
  if (window.location.hostname.includes('meet.google.com') ||
      window.location.hostname.includes('zoom.us') ||
      window.location.hostname.includes('teams.microsoft.com')) {
    console.log('🎯 Meeting platform detected, requesting stream...');
    // Request stream after a short delay
    setTimeout(() => {
      chrome.runtime.sendMessage({ type: 'REQUEST_STREAM' });
    }, 2000);
  }
  
  // Add global error handler
  window.addEventListener('error', (e) => {
    console.error('❌ DeepGuard error:', e.error);
  });
  
  console.log('🎯 DeepGuard content script initialization complete');
})();