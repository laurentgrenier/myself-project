/**
 * Manages the prompt bar UI: resistance slider, text input, send button.
 * Calls onSend(text, resistance) when the user submits.
 */
export function initPromptBar(onSend) {
  const slider  = document.getElementById('resistance');
  const label   = document.getElementById('resistance-label');
  const input   = document.getElementById('prompt-input');
  const sendBtn = document.getElementById('prompt-send');
  const status  = document.getElementById('status');

  // Slider
  function updateSlider() {
    const v = parseFloat(slider.value);
    label.textContent = v.toFixed(2);
    slider.style.background =
      `linear-gradient(to right, #add8e6 0%, #add8e6 ${v * 100}%, #ddd ${v * 100}%, #ddd 100%)`;
  }
  slider.addEventListener('input', updateSlider);
  updateSlider();

  // Send
  async function handleSend() {
    const text = input.value.trim();
    if (!text) return;

    input.disabled  = true;
    sendBtn.disabled = true;
    status.textContent = '';
    input.value = '';

    try {
      await onSend(text, parseFloat(slider.value));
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
