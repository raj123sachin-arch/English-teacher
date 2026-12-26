/* ============================================================================
   इंग्रजी गुरु (English Guru v1.4) — Voice Lab: Native Android TTS & STT
   - TTS: Native Android TextToSpeech bridge (slow 0.72x & normal speed, en-IN/US/GB, mr-IN)
     with Web SpeechSynthesis fallback + live speaking state callbacks for Meera's waveform.
   - STT: Native Android Speech Recognizer bridge (en-IN / mr-IN bilingual support)
     with Web SpeechRecognition fallback + live listening state callbacks.
   - Pronunciation Accuracy Scorer: Exact (Green) / Close-Mispronounced (Yellow) / Missed (Red).
   ============================================================================ */
(function () {
  let _sttCallback = null;
  let _webRec = null;
  let _listening = false;
  let _speaking = false;
  let _speakEndTimer = null;
  const _stateListeners = new Set();

  function _notifyState() {
    const state = _listening ? 'listening' : (_speaking ? 'speaking' : 'idle');
    _stateListeners.forEach((fn) => {
      try { fn(state); } catch (_) {}
    });
  }

  function _setSpeaking(val) {
    if (_speakEndTimer) { clearTimeout(_speakEndTimer); _speakEndTimer = null; }
    if (_speaking !== Boolean(val)) {
      _speaking = Boolean(val);
      _notifyState();
    }
  }

  function _setListening(val) {
    if (_listening !== Boolean(val)) {
      _listening = Boolean(val);
      _notifyState();
    }
  }

  window.__egTtsDone = function () { _setSpeaking(false); };
  window.__androidTtsEvent = function (ev) {
    if (ev === 'end' || ev === 'error') _setSpeaking(false);
  };

  window.__egSttResult = function (text) {
    _setListening(false);
    const cb = _sttCallback;
    _sttCallback = null;
    if (typeof cb === 'function') cb({ ok: true, text: String(text || '').trim() });
  };

  window.__egSttError = function (msg) {
    _setListening(false);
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

    const wordsCount = clean.split(/\s+/).filter(Boolean).length;
    const estMs = Math.max(1700, Math.min(20000, Math.round((wordsCount / (2.4 * rate)) * 1000) + 900));

    _setSpeaking(true);
    _speakEndTimer = setTimeout(() => { _setSpeaking(false); }, estMs);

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
        u.onend = () => {
          _setSpeaking(false);
          if (typeof o.onEnd === 'function') o.onEnd();
        };
        u.onerror = () => { _setSpeaking(false); };
        window.speechSynthesis.speak(u);
        return;
      } catch (_) {}
    }

    _setSpeaking(false);
  }

  function stopSpeaking() {
    _setSpeaking(false);
    try { if (window.AndroidTTS && window.AndroidTTS.stop) window.AndroidTTS.stop(); } catch (_) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
  }

  function startListening(lang, callback, promptText) {
    stopSpeaking();
    const targetLang = lang || (window.EnglishGuruDB ? window.EnglishGuruDB.getProfileSync().ttsAccent : 'en-IN') || 'en-IN';
    const prompt = promptText || (targetLang.startsWith('mr') ? 'मराठीत प्रश्न विचारा...' : 'इंग्रजीत स्पष्ट बोला...');
    _sttCallback = callback;
    _setListening(true);

    if (window.AndroidSTT && typeof window.AndroidSTT.listen === 'function') {
      try {
        window.AndroidSTT.listen(targetLang, prompt);
        return true;
      } catch (err) {
        _setListening(false);
      }
    }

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
          _setListening(false);
          const t = ev.results?.[0]?.[0]?.transcript || '';
          const cb = _sttCallback; _sttCallback = null;
          if (cb) cb({ ok: true, text: t.trim() });
        };
        rec.onerror = (ev) => {
          if (settled) return;
          settled = true;
          _setListening(false);
          const cb = _sttCallback; _sttCallback = null;
          if (cb) cb({ ok: false, error: 'माईक त्रुटी: ' + (ev.error || 'पुन्हा प्रयत्न करा.') });
        };
        rec.onend = () => {
          if (!settled) {
            settled = true;
            _setListening(false);
            const cb = _sttCallback; _sttCallback = null;
            if (cb) cb({ ok: false, error: 'आवाज ऐकू आला नाही. कृपया पुन्हा बोला.' });
          }
        };
        rec.start();
        return true;
      } catch (_) {}
    }

    _setListening(false);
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
      .replace(/\bi'd\b/g, 'i would')
      .replace(/\bdon't\b/g, 'do not')
      .replace(/\bdoesn't\b/g, 'does not')
      .replace(/\bdidn't\b/g, 'did not')
      .replace(/\bwon't\b/g, 'will not')
      .replace(/\bcan't\b/g, 'cannot')
      .replace(/\bwouldn't\b/g, 'would not')
      .replace(/\bit's\b/g, 'it is')
      .replace(/\bwe've\b/g, 'we have')
      .replace(/\blet's\b/g, 'let us')
      .replace(/\byou're\b/g, 'you are')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function _levenshtein(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    const prev = new Array(n + 1);
    const curr = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      for (let j = 0; j <= n; j++) prev[j] = curr[j];
    }
    return prev[n];
  }

  function _wordSimilarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    const maxLen = Math.max(a.length, b.length);
    if (maxLen <= 2) return 0;
    return 1 - (_levenshtein(a, b) / maxLen);
  }

  function compareSpokenToTarget(spoken, target) {
    const tWords = normalizeText(target).split(' ').filter(Boolean);
    const sWords = normalizeText(spoken).split(' ').filter(Boolean);
    const usedSpoken = new Array(sWords.length).fill(false);

    let matchedCount = 0;
    let closeCount = 0;
    let missCount = 0;
    let weightedSum = 0;

    const breakdown = tWords.map((tw) => {
      // Pass 1: exact unused match
      let exactIdx = -1;
      for (let i = 0; i < sWords.length; i++) {
        if (!usedSpoken[i] && sWords[i] === tw) { exactIdx = i; break; }
      }
      if (exactIdx >= 0) {
        usedSpoken[exactIdx] = true;
        matchedCount++;
        weightedSum += 1;
        return { word: tw, hit: true, status: 'hit', heard: sWords[exactIdx] };
      }

      // Pass 2: fuzzy / close pronunciation match (>= 0.60 similarity)
      let bestIdx = -1;
      let bestSim = 0;
      for (let i = 0; i < sWords.length; i++) {
        if (usedSpoken[i]) continue;
        const sim = _wordSimilarity(tw, sWords[i]);
        if (sim > bestSim) { bestSim = sim; bestIdx = i; }
      }
      if (bestIdx >= 0 && bestSim >= 0.6) {
        usedSpoken[bestIdx] = true;
        closeCount++;
        weightedSum += 0.55;
        return { word: tw, hit: false, status: 'close', heard: sWords[bestIdx] };
      }

      missCount++;
      return { word: tw, hit: false, status: 'miss', heard: '' };
    });

    const pct = tWords.length ? Math.round((weightedSum / tWords.length) * 100) : 0;
    return {
      scorePct: Math.max(0, Math.min(100, pct)),
      matchedCount,
      closeCount,
      missCount,
      totalWords: tWords.length,
      breakdown
    };
  }

  function onStateChange(fn) {
    if (typeof fn === 'function') _stateListeners.add(fn);
    return () => _stateListeners.delete(fn);
  }

  window.VoiceEngine = {
    speak,
    stopSpeaking,
    startListening,
    isListening: () => _listening,
    isSpeaking: () => _speaking,
    getState: () => (_listening ? 'listening' : (_speaking ? 'speaking' : 'idle')),
    onStateChange,
    normalizeText,
    compareSpokenToTarget
  };
})();
