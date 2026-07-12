/**
 * Manages the prompt bar UI: text input, send button.
 * Calls onSend(text) when the user submits.
 */
export function initPromptBar(onSend) {
  const input   = document.getElementById('prompt-input');
  const sendBtn = document.getElementById('prompt-send');
  const status  = document.getElementById('status');

  async function handleSend() {
    const text = input.value.trim();
    if (!text) return;

    input.disabled  = true;
    sendBtn.disabled = true;
    status.textContent = '';
    input.value = '';

    try {
      await onSend(text);
    } catch (err) {
      status.textContent = '⚠ LLM unreachable';
      console.error(err);
    } finally {
      input.disabled  = false;
      sendBtn.disabled = false;
      input.focus();
    }
  }

  sendBtn.addEventListener('click', handleSend);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSend();
  });
}
