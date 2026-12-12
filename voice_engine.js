/* ============================================================================
   इंग्रजी गुरु (English Guru) — Voice Lab: Native Android TTS & STT (voice_engine.js)
   - TTS: Native Android TextToSpeech bridge (slow 0.72x & normal speed, en-IN/US/GB, mr-IN)
     with clean Web SpeechSynthesis fallback.
   - STT: Native Android Speech Recognizer bridge (window.AndroidSTT.listen)
     with clean Web SpeechRecognition fallback.
   - Honest Word-Match Scorer: compares spoken words vs target sentence cleanly
     (expands common contractions, highlights matched vs missed words).
   ============================================================================ */
(function () {
  let _sttCallback = null;
  let _webRec = null;
  let _listening = false;

  // Native Android STT result hooks
  window.__egSttResult = function (text) {
    _listening = false;
    const cb = _sttCallback;
    _sttCallback = null;
    if (typeof cb === 'function') cb({ ok: true, text: String(text || '').trim() });
  };

  window.__egSttError = function (msg) {
    _listening = false;
    const cb = _sttCallback;
    _sttCallback = null;
    if (typeof cb === 'function') cb({ ok: false, error: String(msg || 'आवाज ओळखता आला नाही.') });
  };

  function speak(text, opts) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const o = opts || {};
    const profile = window.EnglishGuruDB ? window.EnglishGuruDB.getProfileSync() : {};
    const lang = o.lang || profile.ttsAccent || 'en-IN';
    const baseRate = Number(profile.ttsRate) || 0.95;
    const rate = o.slow ? Math.max(0.55, baseRate * 0.72) : Math.max(0.65, Math.min(1.5, o.rate || baseRate));

    if (window.AndroidTTS && typeof window.AndroidTTS.speak === 'function') {
      try {
        window.AndroidTTS.speak(clean, lang, rate, 1.0, 'eg_' + Date.now());
        return;
      } catch (_) {}
    }

    if (typeof window.speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined') {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = lang;
        u.rate = rate;
        const voices = window.speechSynthesis.getVoices() || [];
        const match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
        if (match) u.voice = match;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }
  }

  function stopSpeaking() {
    try { if (window.AndroidTTS && window.AndroidTTS.stop) window.AndroidTTS.stop(); } catch (_) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
  }

  function startListening(lang, callback) {
    stopSpeaking();
    const targetLang = lang || (window.EnglishGuruDB ? window.EnglishGuruDB.getProfileSync().ttsAccent : 'en-IN') || 'en-IN';
    _sttCallback = callback;
    _listening = true;

    // 1. Prefer Native Android SpeechRecognizer Intent inside APK (most reliable on Redmi / Android 11+)
    if (window.AndroidSTT && typeof window.AndroidSTT.listen === 'function') {
      try {
        window.AndroidSTT.listen(targetLang, 'इंग्रजीत स्पष्ट बोला...');
        return true;
      } catch (err) {
        _listening = false;
      }
    }

    // 2. Web SpeechRecognition fallback for browsers
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      try {
        if (_webRec) { try { _webRec.abort(); } catch (_) {} }
        const rec = new SR();
        _webRec = rec;
        rec.lang = targetLang;
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        let settled = false;
        rec.onresult = (ev) => {
          if (settled) return;
          settled = true;
          _listening = false;
          const t = ev.results?.[0]?.[0]?.transcript || '';
          const cb = _sttCallback; _sttCallback = null;
          if (cb) cb({ ok: true, text: t.trim() });
        };
        rec.onerror = (ev) => {
          if (settled) return;
          settled = true;
          _listening = false;
          const cb = _sttCallback; _sttCallback = null;
          if (cb) cb({ ok: false, error: 'माईक त्रुटी: ' + (ev.error || 'पुन्हा प्रयत्न करा.') });
        };
        rec.onend = () => {
          if (!settled) {
            settled = true;
            _listening = false;
            const cb = _sttCallback; _sttCallback = null;
            if (cb) cb({ ok: false, error: 'आवाज ऐकू आला नाही. कृपया पुन्हा बोला.' });
          }
        };
        rec.start();
        return true;
      } catch (_) {}
    }

    _listening = false;
    _sttCallback = null;
    if (callback) callback({ ok: false, error: 'या डिव्हाइसवर स्पीच रेकग्निशन उपलब्ध नाही. तुम्ही टाईप करून सराव करू शकता.' });
    return false;
  }

  function normalizeText(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\bi'll\b/g, 'i will')
      .replace(/\bi've\b/g, 'i have')
      .replace(/\bdon't\b/g, 'do not')
      .replace(/\bdoesn't\b/g, 'does not')
      .replace(/\bdidn't\b/g, 'did not')
      .replace(/\bwon't\b/g, 'will not')
      .replace(/\bcan't\b/g, 'cannot')
      .replace(/\bwouldn't\b/g, 'would not')
      .replace(/\bit's\b/g, 'it is')
      .replace(/\bwe've\b/g, 'we have')
      .replace(/\byou're\b/g, 'you are')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Honest word-level match comparison (zero fabricated phoneme scores)
  function compareSpokenToTarget(spoken, target) {
    const tWords = normalizeText(target).split(' ').filter(Boolean);
    const sWords = normalizeText(spoken).split(' ').filter(Boolean);
    const sSet = new Set(sWords);
    let matchedCount = 0;

    const breakdown = tWords.map((w) => {
      const hit = sSet.has(w);
      if (hit) matchedCount++;
      return { word: w, hit };
    });

    const pct = tWords.length ? Math.round((matchedCount / tWords.length) * 100) : 0;
    return {
      scorePct: pct,
      matchedCount,
      totalWords: tWords.length,
      breakdown
    };
  }

  window.VoiceEngine = {
    speak,
    stopSpeaking,
    startListening,
    isListening: () => _listening,
    normalizeText,
    compareSpokenToTarget
  };
})();
