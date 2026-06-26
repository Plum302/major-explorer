/* ============================================
   🔊 TTS — Web Speech API text-to-speech
   ============================================ */
const TTS = (() => {
  let speaking = false;
  let utterance = null;

  /**
   * Speak text using Web Speech API
   */
  function speak(text, title = '') {
    // Stop any current speech
    stop();

    if (!('speechSynthesis' in window)) {
      alert('您的浏览器不支持语音播报功能。请使用Chrome或Edge浏览器。');
      return;
    }

    // Clean text
    const cleanText = text.replace(/<[^>]*>/g, '').trim();
    if (!cleanText) {
      alert('没有可播报的内容');
      return;
    }

    const intro = title ? `${title}。` : '';
    utterance = new SpeechSynthesisUtterance(intro + cleanText);

    // Try to find a Chinese voice
    const voices = speechSynthesis.getVoices();
    const zhVoice = voices.find(v => v.lang.startsWith('zh')) || voices.find(v => v.lang.includes('Chinese'));
    if (zhVoice) {
      utterance.voice = zhVoice;
    }

    utterance.lang = 'zh-CN';
    utterance.rate = 0.9; // Slightly slower for clarity
    utterance.pitch = 1.1;
    utterance.volume = 1;

    utterance.onstart = () => {
      speaking = true;
      updateButtonState();
    };

    utterance.onend = () => {
      speaking = false;
      utterance = null;
      updateButtonState();
    };

    utterance.onerror = (e) => {
      if (e.error !== 'interrupted') {
        console.error('TTS error:', e);
      }
      speaking = false;
      utterance = null;
      updateButtonState();
    };

    speechSynthesis.speak(utterance);
  }

  /**
   * Stop speaking
   */
  function stop() {
    if (speechSynthesis.speaking || speechSynthesis.pending) {
      speechSynthesis.cancel();
    }
    speaking = false;
    utterance = null;
    updateButtonState();
  }

  /**
   * Toggle speak/stop
   */
  function toggle(text, title) {
    if (speaking) {
      stop();
    } else {
      speak(text, title);
    }
  }

  /**
   * Update TTS button UI
   */
  function updateButtonState() {
    const btn = document.getElementById('btnTTS');
    if (btn) {
      btn.textContent = speaking ? '🔇 停止' : '🔊';
      btn.title = speaking ? '停止语音播报' : '开启语音播报';
    }

    // Also update any inline TTS buttons
    document.querySelectorAll('.tts-btn').forEach(b => {
      b.textContent = speaking ? '🔇 停止播报' : '🔊 TTS语音播报';
    });
  }

  // Preload voices
  if ('speechSynthesis' in window) {
    speechSynthesis.getVoices();
    speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
  }

  return { speak, stop, toggle };
})();

// Global TTS button handler
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('btnTTS');
  if (btn) {
    btn.addEventListener('click', () => {
      if (TTS.speaking) {
        TTS.stop();
      } else {
        // Read current page content
        const mainContent = document.querySelector('main') || document.querySelector('.container') || document.body;
        const text = mainContent.textContent?.slice(0, 2000) || '欢迎来到专业探索网站';
        TTS.speak(text, document.title);
      }
    });
  }
});
