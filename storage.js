/* ============================================================================
   इंग्रजी गुरु (English Guru v1.1) — IndexedDB Local Storage & Student Memory
   - 100% Offline persistence for profile, vocabulary + SM-2 SRS, grammar mastery,
     Supernova-style 5-step Fluency Loop progress (Day 1, 2, 4, 7, 14, 30 SRS),
     shared student mistake memory, AI chat history & daily learning logs.
   - Safe non-destructive curated content sync (fixes vocab meanings/idioms on
     update WITHOUT erasing user's SRS progress!).
   ============================================================================ */
(function () {
  const DB_NAME = 'EnglishGuruMarathiDB';
  const DB_VER = 2;
  const FLUENCY_INTERVALS = [1, 2, 4, 7, 14, 30];

  const DEFAULT_PROFILE = {
    level: 'A1',                  // 'A1' | 'A2' | 'B1' | 'B2' | 'C1'
    assessmentDone: false,
    assessmentScore: 0,
    weakTopics: [],
    dailyWordGoal: 5,
    dailyExerciseGoal: 5,
    theme: 'dark',                // 'dark' | 'light'
    ttsRate: 0.95,                // 0.65 .. 1.35
    ttsAccent: 'en-IN',           // 'en-IN' | 'en-US' | 'en-GB'
    autoSpeakCall: true,          // auto-speak AI replies in Voice Call Mode
    apiProvider: 'gemini',        // 'gemini' | 'openrouter' | 'openai'
    apiKey: '',
    apiModel: 'gemini-2.5-flash'
  };

  let _dbPromise = null;
  let _profileCache = null;

  function openDB() {
    if (_dbPromise) return _dbPromise;
    _dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
        if (!db.objectStoreNames.contains('vocab')) db.createObjectStore('vocab', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('lessonProgress')) db.createObjectStore('lessonProgress', { keyPath: 'lessonId' });
        if (!db.objectStoreNames.contains('fluencyProgress')) db.createObjectStore('fluencyProgress', { keyPath: 'moduleId' });
        if (!db.objectStoreNames.contains('mistakes')) db.createObjectStore('mistakes', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('chatHistory')) db.createObjectStore('chatHistory', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('dailyLogs')) db.createObjectStore('dailyLogs', { keyPath: 'date' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return _dbPromise;
  }

  async function txStore(storeName, mode, fn) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      let out;
      try {
        out = fn(store);
      } catch (err) {
        reject(err);
        return;
      }
      if (out && typeof out.onsuccess !== 'undefined') {
        out.onsuccess = () => resolve(out.result);
        out.onerror = () => reject(out.error);
      } else {
        tx.oncomplete = () => resolve(out);
        tx.onerror = () => reject(tx.error);
      }
    });
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function todayKey(d) {
    const dt = d || new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function prevDateKey(key) {
    const [y, m, d] = String(key).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    dt.setDate(dt.getDate() - 1);
    return todayKey(dt);
  }

  function defaultSrs() {
    return {
      ease: 2.5,
      intervalDays: 0,
      reps: 0,
      nextDue: 0,
      lastReviewed: 0,
      wrongCount: 0,
      mastered: false
    };
  }

  const DB = {
    DEFAULT_PROFILE,
    FLUENCY_INTERVALS,
    uid,
    todayKey,

    async init() {
      await openDB();
      await this.getProfile();
      await this.seedBaseVocabIfNeeded();
    },

    // --- Profile & API Config ---
    async getProfile() {
      if (_profileCache) return _profileCache;
      let saved = null;
      try {
        const rec = await txStore('meta', 'readonly', (s) => s.get('profile'));
        if (rec && rec.value) saved = rec.value;
      } catch (_) {}
      if (!saved) {
        try {
          const ls = localStorage.getItem('english_guru_profile_v1');
          if (ls) saved = JSON.parse(ls);
        } catch (_) {}
      }
      _profileCache = Object.assign({}, DEFAULT_PROFILE, saved || {});
      return _profileCache;
    },

    getProfileSync() {
      return _profileCache || Object.assign({}, DEFAULT_PROFILE);
    },

    async saveProfile(patch) {
      const cur = await this.getProfile();
      _profileCache = Object.assign({}, cur, patch || {});
      try { localStorage.setItem('english_guru_profile_v1', JSON.stringify(_profileCache)); } catch (_) {}
      try { await txStore('meta', 'readwrite', (s) => s.put({ key: 'profile', value: _profileCache })); } catch (_) {}
      return _profileCache;
    },

    // --- Non-Destructive Curated Vocab Sync (Updates fixed meanings/idioms while keeping SRS!) ---
    async seedBaseVocabIfNeeded() {
      const base = (window.CurriculumData && window.CurriculumData.VOCAB_BANK) || [];
      if (!base.length) return;
      const existing = await this.getAllVocab();
      const byWord = new Map(existing.map((w) => [w.word.toLowerCase(), w]));
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('vocab', 'readwrite');
        const store = tx.objectStore('vocab');
        for (const item of base) {
          const prev = byWord.get(item.word.toLowerCase());
          if (!prev) {
            store.put(Object.assign({
              source: 'curated',
              addedAt: Date.now(),
              srs: defaultSrs()
            }, item));
          } else if (prev.source === 'curated' || prev.id === item.id) {
            // Safely refresh curated definitions, primary examples & idiom block without losing user's SRS!
            const merged = Object.assign({}, prev, item, {
              id: prev.id,
              source: 'curated',
              addedAt: prev.addedAt || Date.now(),
              srs: prev.srs || defaultSrs()
            });
            store.put(merged);
          }
        }
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    },

    // --- Vocabulary & SM-2 Spaced Repetition ---
    async getAllVocab() {
      const all = await txStore('vocab', 'readonly', (s) => s.getAll()) || [];
      return all.sort((a, b) => (a.order || 9999) - (b.order || 9999));
    },

    async addVocabWord(item) {
      const clean = String(item.word || '').trim();
      if (!clean) return null;
      const all = await this.getAllVocab();
      const dup = all.find((x) => x.word.toLowerCase() === clean.toLowerCase());
      if (dup) return dup;
      const rec = Object.assign({
        id: uid('v'),
        word: clean,
        ipa: '',
        marathiPron: '',
        pos: 'word',
        level: this.getProfileSync().level || 'A2',
        meaningMr: '',
        collocations: [],
        derivatives: [],
        memoryHookMr: '',
        examples: [],
        idiom: null,
        source: 'ai',
        order: 5000 + all.length,
        addedAt: Date.now(),
        srs: defaultSrs()
      }, item);
      await txStore('vocab', 'readwrite', (s) => s.put(rec));
      return rec;
    },

    async deleteVocabWord(id) {
      await txStore('vocab', 'readwrite', (s) => s.delete(id));
    },

    async reviewVocabWord(id, quality) {
      const w = await txStore('vocab', 'readonly', (s) => s.get(id));
      if (!w) return null;
      const srs = Object.assign(defaultSrs(), w.srs || {});
      const now = Date.now();
      const DAY = 24 * 60 * 60 * 1000;

      if (quality < 3) {
        srs.reps = 0;
        srs.intervalDays = 1;
        srs.wrongCount = (srs.wrongCount || 0) + 1;
        srs.ease = Math.max(1.3, (srs.ease || 2.5) - 0.2);
        srs.mastered = false;
      } else {
        srs.reps = (srs.reps || 0) + 1;
        if (srs.reps === 1) srs.intervalDays = quality >= 5 ? 3 : 1;
        else if (srs.reps === 2) srs.intervalDays = quality >= 5 ? 7 : 4;
        else srs.intervalDays = Math.min(60, Math.round((srs.intervalDays || 4) * (srs.ease || 2.5)));
        srs.ease = Math.min(3.0, Math.max(1.3, (srs.ease || 2.5) + (quality >= 5 ? 0.12 : 0)));
        if (srs.reps >= 3) srs.mastered = true;
      }
      srs.lastReviewed = now;
      srs.nextDue = now + srs.intervalDays * DAY;
      w.srs = srs;
      await txStore('vocab', 'readwrite', (s) => s.put(w));
      await this.logDailyActivity({ wordsStudied: 1, xp: quality >= 3 ? 10 : 4 });
      return w;
    },

    // --- Grammar Lessons Progress ---
    async getAllLessonProgress() {
      const all = await txStore('lessonProgress', 'readonly', (s) => s.getAll()) || [];
      const map = {};
      for (const r of all) map[r.lessonId] = r;
      return map;
    },

    async saveLessonResult(lessonId, scorePct, passed) {
      const prev = await txStore('lessonProgress', 'readonly', (s) => s.get(lessonId));
      const rec = {
        lessonId,
        completed: Boolean((prev && prev.completed) || passed),
        bestScore: Math.max(prev ? (prev.bestScore || 0) : 0, Math.round(scorePct)),
        attempts: (prev ? (prev.attempts || 0) : 0) + 1,
        lastStudiedAt: Date.now()
      };
      await txStore('lessonProgress', 'readwrite', (s) => s.put(rec));
      await this.logDailyActivity({ exercisesDone: 3, xp: passed ? 30 : 12 });
      return rec;
    },

    // --- Supernova-Style 5-Step Fluency Loop Progress (Day 1, 2, 4, 7, 14, 30 SRS) ---
    async getAllFluencyProgress() {
      const all = await txStore('fluencyProgress', 'readonly', (s) => s.getAll()) || [];
      const map = {};
      for (const r of all) map[r.moduleId] = r;
      return map;
    },

    async saveFluencyProgress(moduleId, stepReached, completed, scorePct) {
      const prev = await txStore('fluencyProgress', 'readonly', (s) => s.get(moduleId));
      const now = Date.now();
      const DAY = 24 * 60 * 60 * 1000;
      let stage = prev ? (prev.srsStage || 0) : 0;
      let nextDue = prev ? (prev.nextDue || 0) : 0;
      let intervalDays = prev ? (prev.intervalDays || 0) : 0;

      if (completed) {
        const idx = Math.min(stage, FLUENCY_INTERVALS.length - 1);
        intervalDays = FLUENCY_INTERVALS[idx];
        nextDue = now + intervalDays * DAY;
        stage = Math.min(stage + 1, FLUENCY_INTERVALS.length);
      }

      const rec = {
        moduleId,
        stepReached: Math.max(prev ? (prev.stepReached || 1) : 1, stepReached || 1),
        completed: Boolean((prev && prev.completed) || completed),
        bestScore: Math.max(prev ? (prev.bestScore || 0) : 0, Math.round(scorePct || 0)),
        srsStage: stage,
        intervalDays,
        nextDue,
        lastPracticedAt: now
      };
      await txStore('fluencyProgress', 'readwrite', (s) => s.put(rec));
      if (completed) {
        await this.logDailyActivity({ exercisesDone: 5, speakingDone: 2, xp: 45 });
      }
      return rec;
    },

    // --- Shared Student Mistake Memory (Lessons + Fluency Loop + Voice Call + AI Chat) ---
    async recordMistake({ topic, userSentence, correctSentence, explanationMr }) {
      const cleanUser = String(userSentence || '').trim();
      const cleanCorrect = String(correctSentence || '').trim();
      if (!cleanUser && !cleanCorrect) return null;

      const all = await this.getMistakes();
      const existing = all.find((m) =>
        m.userSentence.toLowerCase() === cleanUser.toLowerCase() &&
        m.correctSentence.toLowerCase() === cleanCorrect.toLowerCase()
      );
      if (existing) {
        existing.count = (existing.count || 1) + 1;
        existing.lastSeen = Date.now();
        existing.resolved = false;
        if (explanationMr) existing.explanationMr = explanationMr;
        await txStore('mistakes', 'readwrite', (s) => s.put(existing));
        return existing;
      }

      const rec = {
        id: uid('m'),
        topic: String(topic || 'grammar').toLowerCase(),
        userSentence: cleanUser.slice(0, 240),
        correctSentence: cleanCorrect.slice(0, 240),
        explanationMr: String(explanationMr || '').slice(0, 400),
        count: 1,
        resolved: false,
        createdAt: Date.now(),
        lastSeen: Date.now()
      };
      await txStore('mistakes', 'readwrite', (s) => s.put(rec));

      const p = await this.getProfile();
      const weak = Array.isArray(p.weakTopics) ? p.weakTopics.slice() : [];
      if (rec.topic && !weak.includes(rec.topic)) {
        weak.unshift(rec.topic);
        await this.saveProfile({ weakTopics: weak.slice(0, 6) });
      }
      return rec;
    },

    async getMistakes(includeResolved) {
      const all = await txStore('mistakes', 'readonly', (s) => s.getAll()) || [];
      const list = includeResolved ? all : all.filter((m) => !m.resolved);
      return list.sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
    },

    async resolveMistake(id) {
      const rec = await txStore('mistakes', 'readonly', (s) => s.get(id));
      if (!rec) return;
      rec.resolved = true;
      rec.resolvedAt = Date.now();
      await txStore('mistakes', 'readwrite', (s) => s.put(rec));
    },

    async deleteMistake(id) {
      await txStore('mistakes', 'readwrite', (s) => s.delete(id));
    },

    // --- AI Chat History ---
    async addChatMessage(role, text, meta) {
      const rec = {
        id: uid('c'),
        role,
        text: String(text || ''),
        meta: meta || null,
        ts: Date.now()
      };
      await txStore('chatHistory', 'readwrite', (s) => s.put(rec));
      return rec;
    },

    async getChatHistory(limit) {
      const all = await txStore('chatHistory', 'readonly', (s) => s.getAll()) || [];
      all.sort((a, b) => (a.ts || 0) - (b.ts || 0));
      return limit ? all.slice(-limit) : all;
    },

    async clearChatHistory() {
      await txStore('chatHistory', 'readwrite', (s) => s.clear());
    },

    // --- Daily Logs & Learning Streak ---
    async logDailyActivity({ wordsStudied = 0, exercisesDone = 0, speakingDone = 0, xp = 0 }) {
      const key = todayKey();
      const prev = await txStore('dailyLogs', 'readonly', (s) => s.get(key));
      const rec = Object.assign({
        date: key,
        wordsStudied: 0,
        exercisesDone: 0,
        speakingDone: 0,
        xp: 0
      }, prev || {});
      rec.wordsStudied += wordsStudied;
      rec.exercisesDone += exercisesDone;
      rec.speakingDone += speakingDone;
      rec.xp += xp;
      rec.updatedAt = Date.now();
      await txStore('dailyLogs', 'readwrite', (s) => s.put(rec));
      return rec;
    },

    async getDashboardStats() {
      const [logs, vocab, lessonMap, fluencyMap, mistakes, profile] = await Promise.all([
        txStore('dailyLogs', 'readonly', (s) => s.getAll()),
        this.getAllVocab(),
        this.getAllLessonProgress(),
        this.getAllFluencyProgress(),
        this.getMistakes(false),
        this.getProfile()
      ]);

      const logMap = {};
      let totalXp = 0;
      let totalSpeaking = 0;
      for (const l of (logs || [])) {
        logMap[l.date] = l;
        totalXp += l.xp || 0;
        totalSpeaking += l.speakingDone || 0;
      }

      const tKey = todayKey();
      const today = logMap[tKey] || { date: tKey, wordsStudied: 0, exercisesDone: 0, speakingDone: 0, xp: 0 };

      let streak = 0;
      let cur = tKey;
      if (!logMap[cur] || (logMap[cur].xp || 0) <= 0) cur = prevDateKey(cur);
      while (logMap[cur] && (logMap[cur].xp || 0) > 0) {
        streak++;
        cur = prevDateKey(cur);
      }

      const now = Date.now();
      const dueVocab = vocab.filter((w) => w.srs && w.srs.nextDue > 0 && w.srs.nextDue <= now);
      const masteredVocab = vocab.filter((w) => w.srs && w.srs.mastered);
      const studiedVocab = vocab.filter((w) => w.srs && w.srs.lastReviewed > 0);
      const totalLessons = (window.CurriculumData && window.CurriculumData.LESSONS.length) || 12;
      const completedLessons = Object.values(lessonMap).filter((x) => x.completed).length;

      const fluencyMods = (window.CurriculumData && window.CurriculumData.FLUENCY_MODULES) || [];
      const fluencyCompleted = Object.values(fluencyMap).filter((x) => x.completed).length;
      const fluencyDueCount = Object.values(fluencyMap).filter((x) => x.nextDue > 0 && x.nextDue <= now).length;

      const dayNames = ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
      const last7 = [];
      for (let i = 6; i >= 0; i--) {
        const dt = new Date();
        dt.setDate(dt.getDate() - i);
        const k = todayKey(dt);
        last7.push({
          date: k,
          label: dayNames[dt.getDay()],
          xp: logMap[k]?.xp || 0,
          isToday: i === 0
        });
      }

      return {
        profile,
        today,
        streak,
        totalXp,
        totalSpeaking,
        vocabTotal: vocab.length,
        vocabStudied: studiedVocab.length,
        vocabMastered: masteredVocab.length,
        vocabDueCount: dueVocab.length,
        completedLessons,
        totalLessons,
        fluencyCompleted,
        fluencyTotal: fluencyMods.length,
        fluencyDueCount,
        activeMistakes: mistakes.length,
        last7
      };
    },

    // --- Safe JSON Backup & Restore (Never exports API key!) ---
    async exportBackup() {
      const [profile, vocab, lessonProgress, fluencyProgress, mistakes, dailyLogs] = await Promise.all([
        this.getProfile(),
        this.getAllVocab(),
        txStore('lessonProgress', 'readonly', (s) => s.getAll()),
        txStore('fluencyProgress', 'readonly', (s) => s.getAll()),
        this.getMistakes(true),
        txStore('dailyLogs', 'readonly', (s) => s.getAll())
      ]);
      const safeProfile = Object.assign({}, profile, { apiKey: '' });
      return {
        app: 'EnglishGuruMarathi',
        version: '1.1',
        exportedAt: new Date().toISOString(),
        profile: safeProfile,
        vocab,
        lessonProgress,
        fluencyProgress,
        mistakes,
        dailyLogs
      };
    },

    async importBackup(data) {
      if (!data || data.app !== 'EnglishGuruMarathi') throw new Error('अवैध बॅकअप फाईल.');
      if (data.profile) {
        const cur = await this.getProfile();
        await this.saveProfile(Object.assign({}, data.profile, { apiKey: cur.apiKey || '' }));
      }
      if (Array.isArray(data.vocab)) {
        for (const v of data.vocab) await txStore('vocab', 'readwrite', (s) => s.put(v));
      }
      if (Array.isArray(data.lessonProgress)) {
        for (const lp of data.lessonProgress) await txStore('lessonProgress', 'readwrite', (s) => s.put(lp));
      }
      if (Array.isArray(data.fluencyProgress)) {
        for (const fp of data.fluencyProgress) await txStore('fluencyProgress', 'readwrite', (s) => s.put(fp));
      }
      if (Array.isArray(data.mistakes)) {
        for (const m of data.mistakes) await txStore('mistakes', 'readwrite', (s) => s.put(m));
      }
      if (Array.isArray(data.dailyLogs)) {
        for (const dl of data.dailyLogs) await txStore('dailyLogs', 'readwrite', (s) => s.put(dl));
      }
    }
  };

  window.EnglishGuruDB = DB;
})();
