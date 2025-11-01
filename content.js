// Margin Control Extension
(function() {
  'use strict';

  // Ensure DOM is ready before initializing
  function init() {
    let isActive = false;
    let panelElement = null;
    let timeoutId = null;
    const TIMEOUT_MS = 3000;
    const MARGIN_STEP = 5; // 5% increment/decrement

    // Mode: 'html', 'body', 'container'
    let mode = 'html';
    const MODES = ['html', 'body', 'container'];

    // Current margin values (in percentage)
    let margins = {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0
    };

    // Get current domain for persistence
    function getCurrentDomain() {
      try {
        const url = new URL(window.location.href);
        return url.hostname;
      } catch (e) {
        return null;
      }
    }

    // Save current settings for this domain
    async function saveSettings() {
      const domain = getCurrentDomain();
      if (!domain) return;

      const settings = {
        margins: { ...margins },
        mode: mode
      };

      try {
        const key = `margin_settings_${domain}`;
        await chrome.storage.local.set({ [key]: settings });
        console.log('Saved settings for', domain, settings);
        showSaveNotification();
      } catch (error) {
        console.error('Failed to save settings:', error);
      }
    }

    // Load saved settings for this domain
    async function loadSettings() {
      const domain = getCurrentDomain();
      if (!domain) return;

      try {
        const key = `margin_settings_${domain}`;
        const result = await chrome.storage.local.get(key);

        if (result[key]) {
          const settings = result[key];
          margins = { ...settings.margins };
          mode = settings.mode || 'html';
          applyMargins();
          console.log('Loaded settings for', domain, settings);
          return true;
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
      return false;
    }

    // Show save notification
    function showSaveNotification() {
      if (!panelElement) return;

      const notification = document.createElement('div');
      notification.className = 'margin-save-notification';
      notification.textContent = '✓ Saved for this domain';
      panelElement.appendChild(notification);

      setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => notification.remove(), 300);
      }, 2000);
    }

    // Create and inject the panel UI
    function createPanel() {
      if (panelElement) return panelElement;

      const panel = document.createElement('div');
      panel.id = 'margin-control-panel';
      panel.innerHTML = `
        <div class="margin-control-title">Margin Control <span class="margin-mode" data-mode>html</span></div>
        <div class="margin-control-grid">
          <div class="margin-item">
            <span class="margin-label">Top (k/K)</span>
            <span class="margin-value" data-margin="top">0%</span>
          </div>
          <div class="margin-item">
            <span class="margin-label">Right (l/L)</span>
            <span class="margin-value" data-margin="right">0%</span>
          </div>
          <div class="margin-item">
            <span class="margin-label">Bottom (j/J)</span>
            <span class="margin-value" data-margin="bottom">0%</span>
          </div>
          <div class="margin-item">
            <span class="margin-label">Left (h/H)</span>
            <span class="margin-value" data-margin="left">0%</span>
          </div>
        </div>
        <div class="margin-control-hint">hjkl: adjust | m: mode | s: save | 0: reset | ESC: dismiss</div>
      `;

      document.body.appendChild(panel);
      panelElement = panel;
      return panel;
    }

    // Update the displayed margin values
    function updateDisplay() {
      if (!panelElement) return;

      Object.keys(margins).forEach(side => {
        const valueElement = panelElement.querySelector(`[data-margin="${side}"]`);
        if (valueElement) {
          valueElement.textContent = `${margins[side]}%`;
        }
      });

      // Update mode display
      const modeElement = panelElement.querySelector('[data-mode]');
      if (modeElement) {
        modeElement.textContent = mode;
      }
    }

    // Apply margins based on current mode
    function applyMargins() {
      // Clear previous mode styles
      document.documentElement.style.padding = '';
      document.body.style.padding = '';
      document.body.style.boxSizing = '';

      if (mode === 'html') {
        // Mode 1: Apply to html element (document root) - works for most sites
        document.documentElement.style.paddingTop = `${margins.top}%`;
        document.documentElement.style.paddingRight = `${margins.right}%`;
        document.documentElement.style.paddingBottom = `${margins.bottom}%`;
        document.documentElement.style.paddingLeft = `${margins.left}%`;
        document.documentElement.style.boxSizing = 'border-box';

      } else if (mode === 'body') {
        // Mode 2: Apply to body element
        document.body.style.paddingTop = `${margins.top}%`;
        document.body.style.paddingRight = `${margins.right}%`;
        document.body.style.paddingBottom = `${margins.bottom}%`;
        document.body.style.paddingLeft = `${margins.left}%`;
        document.body.style.boxSizing = 'border-box';

      } else if (mode === 'container') {
        // Mode 3: Apply to common app containers
        const mainSelectors = ['#app', '.app', '[role="main"]', 'main'];
        let applied = false;

        for (const selector of mainSelectors) {
          const container = document.querySelector(selector);
          if (container) {
            const vh = window.innerHeight / 100;
            const vw = window.innerWidth / 100;

            container.style.paddingTop = `${margins.top * vh}px`;
            container.style.paddingRight = `${margins.right * vw}px`;
            container.style.paddingBottom = `${margins.bottom * vh}px`;
            container.style.paddingLeft = `${margins.left * vw}px`;
            container.style.boxSizing = 'border-box';
            applied = true;
            break; // Apply to first found container
          }
        }

        // Fallback to body if no container found
        if (!applied) {
          document.body.style.paddingTop = `${margins.top}%`;
          document.body.style.paddingRight = `${margins.right}%`;
          document.body.style.paddingBottom = `${margins.bottom}%`;
          document.body.style.paddingLeft = `${margins.left}%`;
          document.body.style.boxSizing = 'border-box';
        }
      }

      updateDisplay();
    }

    // Adjust a specific margin
    function adjustMargin(side, increase) {
      const delta = increase ? MARGIN_STEP : -MARGIN_STEP;
      margins[side] = Math.max(0, Math.min(50, margins[side] + delta)); // Clamp between 0-50%
      applyMargins();
      resetTimeout();
    }

    // Cycle through modes
    function cycleMode() {
      const currentIndex = MODES.indexOf(mode);
      const nextIndex = (currentIndex + 1) % MODES.length;
      mode = MODES[nextIndex];
      applyMargins();
      resetTimeout();
    }

    // Reset all margins to 0
    function resetMargins() {
      margins.top = 0;
      margins.right = 0;
      margins.bottom = 0;
      margins.left = 0;
      applyMargins();
      resetTimeout();
    }

    // Reset the auto-dismiss timeout
    function resetTimeout() {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(() => {
        deactivate();
      }, TIMEOUT_MS);
    }

    // Activate the margin control mode
    function activate() {
      if (isActive) return;

      isActive = true;
      const panel = createPanel();
      panel.classList.add('visible');
      updateDisplay();
      resetTimeout();
    }

    // Deactivate the margin control mode
    function deactivate() {
      if (!isActive) return;

      isActive = false;
      if (panelElement) {
        panelElement.classList.remove('visible');
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    }

    // Toggle the margin control mode
    function toggle() {
      if (isActive) {
        deactivate();
      } else {
        activate();
      }
    }

    // Handle keyboard events
    function handleKeyDown(event) {
      // Always listen for the toggle command
      if (event.ctrlKey && event.key === 'm') {
        event.preventDefault();
        toggle();
        return;
      }

      // Only handle margin adjustments when active
      if (!isActive) return;

      const key = event.key;
      const isUpperCase = event.shiftKey;
      const increase = !isUpperCase;

      let handled = false;

      switch(key.toLowerCase()) {
        case 'h':
          adjustMargin('left', increase);
          handled = true;
          break;
        case 'j':
          adjustMargin('bottom', increase);
          handled = true;
          break;
        case 'k':
          adjustMargin('top', increase);
          handled = true;
          break;
        case 'l':
          adjustMargin('right', increase);
          handled = true;
          break;
        case 'm':
          // Only cycle mode if no shift key (to avoid conflict with Ctrl+M)
          if (!event.ctrlKey && !event.shiftKey) {
            cycleMode();
            handled = true;
          }
          break;
        case 's':
          // Save settings for this domain
          if (!event.ctrlKey && !event.shiftKey) {
            saveSettings();
            handled = true;
          }
          break;
        case '0':
          // Reset all margins to 0
          if (!event.ctrlKey && !event.shiftKey) {
            resetMargins();
            handled = true;
          }
          break;
        case 'escape':
          deactivate();
          handled = true;
          break;
      }

      if (handled) {
        event.preventDefault();
        event.stopPropagation();
      }
    }

    // Listen for keyboard events
    document.addEventListener('keydown', handleKeyDown, true);

    // Listen for messages from background script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.action === 'toggle-margin-control') {
        toggle();
        sendResponse({ success: true });
        return true;
      }
    });

    console.log('Margin Control Extension loaded');

    // Load saved settings for this domain
    loadSettings();
  }

  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // DOM is already ready
    init();
  }
})();
