/**
 * BotForge Clipboard Utility
 */
const ClipboardUtil = {
  /**
   * Copy text to clipboard with fallback
   */
  async copy(text, label = 'Copied to clipboard!') {
    if (!text) {
      if (window.App && window.App.showToast) {
        window.App.showToast('Nothing to copy.', 'error');
      }
      return false;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for non-https or older browsers
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-999999px';
        textarea.style.top = '-999999px';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      if (window.App && window.App.showToast) {
        window.App.showToast(label, 'success');
      }
      return true;
    } catch (err) {
      console.error('Copy failed:', err);
      if (window.App && window.App.showToast) {
        window.App.showToast('Failed to copy to clipboard.', 'error');
      }
      return false;
    }
  }
};

window.ClipboardUtil = ClipboardUtil;
