let activeStream = null;

chrome.action.onClicked.addListener(async (tab) => {
  try {
    activeStream = await chrome.tabCapture.capture({
      video: true,
      audio: true,
    });

    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { type: "STREAM_READY" });
    }
  } catch (error) {
    console.error("Tab capture failed", error);
  }
});

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type === "REQUEST_STREAM") {
    if (sender.tab?.id && activeStream) {
      chrome.tabs.sendMessage(sender.tab.id, {
        type: "DELIVER_STREAM",
        streamId: activeStream.id,
      });
    } else {
      // Send response even if no stream to prevent timeout
      chrome.tabs.sendMessage(sender.tab?.id || 0, {
        type: "DELIVER_STREAM",
        streamId: null,
      });
    }
  }
  if (msg?.type === "ANALYSIS_RESULT") {
    // Forward to popup for display
    chrome.runtime.sendMessage({
      type: "ANALYSIS_RESULT",
      payload: msg.payload
    });
    
    // Optional: log to storage or trigger notifications
    console.log("Analysis result:", msg.payload);
    // Example: trigger alert if high risk
    if (msg.payload.finalScore < 0.4) {
      chrome.notifications.create({
        type: "basic",
        iconUrl: "assets/or.jpg",
        title: "DeepGuard Alert",
        message: "High deepfake risk detected!"
      });
    }
  }
});
