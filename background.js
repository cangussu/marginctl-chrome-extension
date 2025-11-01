// Background script to handle keyboard commands
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-margin-control') {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      if (!tab) {
        return;
      }

      // Send message to content script
      await chrome.tabs.sendMessage(tab.id, { action: 'toggle-margin-control' });
    } catch (error) {
      // Content script not ready or not available (e.g., on chrome:// pages)
      // This is normal and can be ignored
    }
  }
});
