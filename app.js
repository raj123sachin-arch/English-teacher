/* ============================================================================
   इंग्रजी गुरु (English Guru) — Main Application Controller (app.js v1.0)
   4 Clean Tabs: आज (Today) | अभ्यास (Learn) | सराव (AI Lab) | प्रगती (Progress)
   100% Offline Core + Optional Online Multi-Provider AI API
   ============================================================================ */
(function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let _curView = 'today';
  let _learnTab = 'grammar';    // 'grammar' | 'vocab' | 'scenarios'
  let _labTab = 'chat';         // 'chat' | 'writing' | 'voice'
  let _vocabFilter = 'all';     // 'all' | 'due' | 'A1' | 'A2' | 'B1' | 'B2'
  let _vocabQuery = '';
  let _toastTimer = null;

  // Active modals / sessions state
  let _assessIdx = 0;
  let _assessScore = 0;
  let _assessWeak = {};

  let _activeLesson = null;
  let _lessonPhase = 'learn';   // 'learn' | 'quiz' | 'done'
  let _lessonQuizIdx = 0;
  let _lessonCorrect = 0;
  let _lessonFeedback = null;

  let _srsQueue = [];
  let _srsIdx = 0;
  let _srsFlipped = false;

  let _activeRoleplay = null;   // scenario object or null
  let _chatBusy = false;

  let _writeMode = 'mr_to_en';  // 'mr_to_en' | 'check_en' | 'email_msg'
  let _writeInput = '';
  let _writeResult = null;
  let _writeBusy = false;

  let _voiceSubMode = 'speak';  // 'speak' | 'dictation'
  let _drillIdx = 0;
  let _drillSpoken = '';
  let _drillEval = null;
  let _dictReveal = false;

  function showBusy(msg) {
    const el = $('busy-loader');
    const tx = $('busy-loader-text');
    if (tx) tx.textContent = msg || 'प्रक्रिया सुरू आहे...';
    if (el) el.classList.remove('hidden');
  }
  function hideBusy() {
    $('busy-loader')?.classList.add('hidden');
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#f6f8fc' : '#090c12');
  }

  function formatChatMarkdown(text) {
    return esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br />');
  }

  const App = {
    async init() {
      await window.EnglishGuruDB.init();
      const p = window.EnglishGuruDB.getProfileSync();
      applyTheme(p.theme || 'dark');
      this.bindBackupInput();
      this.showView('today');

      if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }
    },

    bindBackupInput() {
      const inp = $('input-import-backup');
      if (!inp) return;
      inp.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        inp.value = '';
        if (!f) return;
        try {
          const data = JSON.parse(await f.text());
          await window.EnglishGuruDB.importBackup(data);
          applyTheme(window.EnglishGuruDB.getProfileSync().theme || 'dark');
          this.toast('✓ बॅकअप यशस्वीरीत्या रिस्टोअर झाला!');
          this.renderCurrentView();
        } catch (err) {
          this.toast('बॅकअप त्रुटी: ' + err.message);
        }
      });
    },

    showView(name) {
      _curView = name;
      ['today', 'learn', 'lab', 'progress'].forEach((v) => {
        const el = $('view-' + v);
        if (el) el.classList.toggle('hidden', v !== name);
      });
      document.querySelectorAll('.bnav-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.view === name);
      });
      this.renderCurrentView();
    },

    renderCurrentView() {
      if (_curView === 'today') this.renderToday();
      if (_curView === 'learn') this.renderLearn();
      if (_curView === 'lab') this.renderLab();
      if (_curView === 'progress') this.renderProgress();
    },

    // =========================================================================
    // TAB 1: TODAY (DAILY 15-MIN PLAN + ASSESSMENT + QUICK ACCESS)
    // =========================================================================
    async renderToday() {
      const [stats, vocab, lessonMap, mistakes] = await Promise.all([
        window.EnglishGuruDB.getDashboardStats(),
        window.EnglishGuruDB.getAllVocab(),
        window.EnglishGuruDB.getAllLessonProgress(),
        window.EnglishGuruDB.getMistakes(false)
      ]);
      const p = stats.profile;
      const aiReady = window.AIEngine.hasApiKey();

      const subEl = $('today-status-sub');
      if (subEl) subEl.textContent = aiReady ? `ऑफलाईन + AI सज्ज (${p.apiProvider})` : 'ऑफलाईन मोड (AI ऐच्छिक)';
      const lvlEl = $('hdr-level-badge');
      if (lvlEl) lvlEl.textContent = p.level || 'A1';
      const stkEl = $('hdr-streak-badge');
      if (stkEl) stkEl.textContent = `🔥 ${stats.streak}`;

      // Pick next uncompleted grammar lesson
      const lessons = window.CurriculumData.LESSONS;
      const nextLesson = lessons.find((l) => !lessonMap[l.id]?.completed) || lessons[0];

      // Pick up to 5 new/unstudied words matching level (or any new words)
      const unstudied = vocab.filter((w) => !w.srs || !w.srs.lastReviewed);
      const dailyNewCount = Math.min(p.dailyWordGoal || 5, unstudied.length);
      const goalPct = Math.min(100, Math.round(((stats.today.wordsStudied + stats.today.exercisesDone) / 8) * 100));

      const body = $('today-body');
      if (!body) return;

      body.innerHTML = `
        ${!p.assessmentDone ? `
          <div class="hero-card assess-banner">
            <div class="hc-kicker">सुरुवातीची ५ मिनिटांची चाचणी</div>
            <div class="hc-title">तुमची इंग्रजी पातळी (A1–B2) ओळखा</div>
            <div class="hc-sub">१२ सोप्या प्रश्नांतून तुमचे कमकुवत विषय ओळखून वैयक्तिक अभ्यासक्रम तयार करूया.</div>
            <div style="display:flex;gap:8px;margin-top:12px">
              <button type="button" class="btn btn-primary btn-sm" onclick="EnglishGuruApp.startAssessment()">🎯 चाचणी सुरू करा</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.skipAssessment()">नंतर घेईन</button>
            </div>
          </div>
        ` : ''}

        <div class="goal-strip">
          <div class="goal-ring" style="--pct:${goalPct}"><span>${goalPct}%</span></div>
          <div class="goal-meta">
            <div class="goal-title">आजचा सराव: ${stats.today.wordsStudied} शब्द • ${stats.today.exercisesDone} सराव</div>
            <div class="goal-sub">एकूण ${stats.totalXp} XP • ${stats.completedLessons}/${stats.totalLessons} ग्रामर धडे पूर्ण</div>
          </div>
        </div>

        <div class="sec-heading">आजचा १५ मिनिटांचा डोस</div>

        <div class="task-card" onclick="EnglishGuruApp.openVocabSession('daily')">
          <div class="tc-ic amber">🧠</div>
          <div class="tc-main">
            <div class="tc-title">१. आजचे ५ नवीन शब्द (Oxford 3000)</div>
            <div class="tc-sub">${dailyNewCount > 0 ? `${dailyNewCount} नवीन शब्द उच्चार, जोड्या व ट्रिक्ससह तयार आहेत` : 'सगळे ऑफलाईन शब्द शिकून झाले — AI ने नवीन जोडा!'}</div>
          </div>
          <div class="tc-go">▶</div>
        </div>

        <div class="task-card" onclick="EnglishGuruApp.openLesson('${nextLesson.id}')">
          <div class="tc-ic blue">📘</div>
          <div class="tc-main">
            <div class="tc-title">२. पुढचा धडा: ${esc(nextLesson.titleMr)}</div>
            <div class="tc-sub">स्तर ${nextLesson.level} • ${esc(nextLesson.subtitle)}</div>
          </div>
          <div class="tc-go">▶</div>
        </div>

        <div class="task-card" onclick="EnglishGuruApp.openVocabSession('due')">
          <div class="tc-ic teal">🔁</div>
          <div class="tc-main">
            <div class="tc-title">३. स्मार्ट उजळणी (SRS Revision)</div>
            <div class="tc-sub">${stats.vocabDueCount > 0 ? `आज ${stats.vocabDueCount} शब्दांची उजळणी बाकी आहे` : 'आजची उजळणी पूर्ण झाली आहे ✓'}</div>
          </div>
          <div class="tc-go">▶</div>
        </div>

        ${mistakes.length > 0 ? `
          <div class="mistake-banner" onclick="EnglishGuruApp.practiceMistakeWithAI('${mistakes[0].id}')">
            <div class="mb-kicker">⚠️ तुमच्या स्मृतीतील ताजी चूक (${mistakes.length} सक्रिय)</div>
            <div class="mb-wrong">✗ ${esc(mistakes[0].userSentence)}</div>
            <div class="mb-right">✓ ${esc(mistakes[0].correctSentence)}</div>
            <div class="mb-act">यावर AI शिक्षकाकडून सराव घ्या →</div>
          </div>
        ` : ''}

        <div class="sec-heading">झटपट सराव</div>
        <div class="quick-grid">
          <button type="button" class="quick-tile" onclick="EnglishGuruApp.goLab('chat')">
            <span class="qt-ic">🤖</span>
            <span class="qt-lbl">AI शिक्षकाशी बोला</span>
            <span class="qt-sub">${aiReady ? 'ऑनलाईन सज्ज' : 'API Key जोडा'}</span>
          </button>
          <button type="button" class="quick-tile" onclick="EnglishGuruApp.goLab('voice')">
            <span class="qt-ic">🎤</span>
            <span class="qt-lbl">बोलणे व ऐकणे</span>
            <span class="qt-sub">१००% ऑफलाईन</span>
          </button>
          <button type="button" class="quick-tile" onclick="EnglishGuruApp.goLab('writing')">
            <span class="qt-ic">✍️</span>
            <span class="qt-lbl">वाक्य व अनुवाद तपासा</span>
            <span class="qt-sub">मराठी ↔ इंग्रजी</span>
          </button>
          <button type="button" class="quick-tile" onclick="EnglishGuruApp.goLearn('scenarios')">
            <span class="qt-ic">💬</span>
            <span class="qt-lbl">रोजचे प्रसंग संवाद</span>
            <span class="qt-sub">८ प्रॅक्टिकल प्रसंग</span>
          </button>
        </div>
      `;
    },

    goLab(tab) {
      _labTab = tab;
      this.showView('lab');
    },

    goLearn(tab) {
      _learnTab = tab;
      this.showView('learn');
    },

    async skipAssessment() {
      await window.EnglishGuruDB.saveProfile({ assessmentDone: true });
      this.renderToday();
    },

    // =========================================================================
    // 12-QUESTION CEFR PLACEMENT ASSESSMENT
    // =========================================================================
    startAssessment() {
      _assessIdx = 0;
      _assessScore = 0;
      _assessWeak = {};
      this.renderAssessmentStep();
    },

    renderAssessmentStep() {
      const qs = window.CurriculumData.ASSESSMENT_QUESTIONS;
      if (_assessIdx >= qs.length) {
        this.finishAssessment();
        return;
      }
      const q = qs[_assessIdx];
      this.openModal(`पातळी चाचणी (${_assessIdx + 1}/${qs.length}) • ${q.level}`, `
        <div class="prog-track"><div class="prog-fill" style="width:${Math.round((_assessIdx / qs.length) * 100)}%"></div></div>
        <div class="quiz-prompt">${esc(q.promptMr)}</div>
        <div class="quiz-opts">
          ${q.options.map((opt, idx) => `
            <button type="button" class="quiz-opt-btn" onclick="EnglishGuruApp.answerAssessment(${idx})">${esc(opt)}</button>
          `).join('')}
        </div>
      `);
    },

    answerAssessment(chosenIdx) {
      const q = window.CurriculumData.ASSESSMENT_QUESTIONS[_assessIdx];
      const ok = chosenIdx === q.answer;
      if (ok) {
        _assessScore++;
      } else {
        _assessWeak[q.topic] = (_assessWeak[q.topic] || 0) + 1;
      }
      _assessIdx++;
      this.renderAssessmentStep();
    },

    async finishAssessment() {
      const total = window.CurriculumData.ASSESSMENT_QUESTIONS.length;
      const pct = Math.round((_assessScore / total) * 100);
      let level = 'A1';
      if (pct >= 85) level = 'B2';
      else if (pct >= 65) level = 'B1';
      else if (pct >= 42) level = 'A2';

      const weakTopics = Object.keys(_assessWeak).sort((a, b) => _assessWeak[b] - _assessWeak[a]).slice(0, 4);
      await window.EnglishGuruDB.saveProfile({
        level,
        assessmentDone: true,
        assessmentScore: pct,
        weakTopics
      });
      await window.EnglishGuruDB.logDailyActivity({ exercisesDone: total, xp: 40 });

      this.openModal('तुमचा चाचणी निकाल 🎯', `
        <div class="result-hero">
          <div class="rh-badge">${level}</div>
          <div class="rh-score">${_assessScore} / ${total} बरोबर (${pct}%)</div>
          <div class="rh-sub">तुमची सध्याची CEFR पातळी <strong>${level}</strong> सेट केली आहे. आता धडे व शब्द याच पातळीनुसार सुचवले जातील.</div>
          ${weakTopics.length ? `<div class="rh-weak">लक्ष देण्याचे विषय: <strong>${esc(weakTopics.join(', '))}</strong></div>` : '<div class="rh-weak">उत्कृष्ट पाया! आता नैसर्गिक बोलण्यावर भर देऊया.</div>'}
          <button type="button" class="btn btn-primary btn-block" style="margin-top:16px" onclick="EnglishGuruApp.closeModal();EnglishGuruApp.renderToday()">अभ्यास सुरू करा ▶</button>
        </div>
      `);
    },

    // =========================================================================
    // TAB 2: LEARN (GRAMMAR ACADEMY | VOCABULARY + SRS | REAL-LIFE SCENARIOS)
    // =========================================================================
    setLearnTab(t) {
      _learnTab = t;
      document.querySelectorAll('[data-ltab]').forEach((b) => b.classList.toggle('active', b.dataset.ltab === t));
      this.renderLearn();
    },

    async renderLearn() {
      document.querySelectorAll('[data-ltab]').forEach((b) => b.classList.toggle('active', b.dataset.ltab === _learnTab));
      const body = $('learn-body');
      if (!body) return;

      if (_learnTab === 'grammar') {
        const progMap = await window.EnglishGuruDB.getAllLessonProgress();
        const lessons = window.CurriculumData.LESSONS;
        body.innerHTML = `
          <div class="info-note">प्रत्येक धड्यात आधी सोपं मराठी स्पष्टीकरण आणि त्यानंतर सराव परीक्षा आहे. ६७% पेक्षा जास्त अचूक उत्तरे दिल्यावरच धडा 'पूर्ण' मानला जातो.</div>
          <div class="stack-list">
            ${lessons.map((l) => {
              const pr = progMap[l.id];
              const done = Boolean(pr && pr.completed);
              return `
                <div class="lesson-card ${done ? 'done' : ''}" onclick="EnglishGuruApp.openLesson('${l.id}')">
                  <div class="lc-top">
                    <span class="lvl-tag lvl-${l.level}">${l.level}</span>
                    ${done ? `<span class="done-tag">✓ पूर्ण (${pr.bestScore}%)</span>` : (pr ? `<span class="prog-tag">सर्वोत्तम ${pr.bestScore}%</span>` : '<span class="prog-tag">नवीन</span>')}
                  </div>
                  <div class="lc-title">${esc(l.titleMr)}</div>
                  <div class="lc-sub">${esc(l.subtitle)}</div>
                </div>
              `;
            }).join('')}
          </div>
        `;
        return;
      }

      if (_learnTab === 'vocab') {
        const all = await window.EnglishGuruDB.getAllVocab();
        const now = Date.now();
        const dueCount = all.filter((w) => w.srs && w.srs.nextDue > 0 && w.srs.nextDue <= now).length;
        const q = _vocabQuery.trim().toLowerCase();

        const filtered = all.filter((w) => {
          if (_vocabFilter === 'due' && !(w.srs && w.srs.nextDue > 0 && w.srs.nextDue <= now)) return false;
          if (['A1', 'A2', 'B1', 'B2'].includes(_vocabFilter) && w.level !== _vocabFilter) return false;
          if (q && !(w.word.toLowerCase().includes(q) || (w.meaningMr || '').toLowerCase().includes(q))) return false;
          return true;
        });

        body.innerHTML = `
          <div class="vocab-toolbar">
            <input type="search" class="search-input" value="${esc(_vocabQuery)}" placeholder="इंग्रजी किंवा मराठी शब्द शोधा..." oninput="EnglishGuruApp.onVocabSearch(this.value)" />
            <div class="action-strip">
              <button type="button" class="btn btn-primary btn-sm" onclick="EnglishGuruApp.openVocabSession('due')">🃏 उजळणी (${dueCount})</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.generateAiVocab()">🤖 AI +५ शब्द</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.openAddWordModal()">＋ स्वतः जोडा</button>
            </div>
            <div class="pill-row">
              ${[['all', `सर्व (${all.length})`], ['due', `उजळणी (${dueCount})`], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']].map(([k, lbl]) => `
                <button type="button" class="filter-pill ${_vocabFilter === k ? 'active' : ''}" onclick="EnglishGuruApp.setVocabFilter('${k}')">${lbl}</button>
              `).join('')}
            </div>
          </div>

          <div class="stack-list">
            ${filtered.length === 0 ? '<div class="empty-box">या फिल्टरमध्ये शब्द नाहीत.</div>' : filtered.map((w) => `
              <div class="vocab-card" onclick="EnglishGuruApp.openWordDetail('${w.id}')">
                <div class="vc-head">
                  <div>
                    <div class="vc-word-row">
                      <span class="vc-word">${esc(w.word)}</span>
                      <span class="lvl-tag lvl-${w.level || 'A2'}">${esc(w.level || 'A2')}</span>
                      ${w.srs && w.srs.mastered ? '<span class="master-dot" title="पक्का झालेला शब्द">★</span>' : ''}
                    </div>
                    <div class="vc-pron">${esc(w.marathiPron || '')} ${w.ipa ? `<span class="ipa">${esc(w.ipa)}</span>` : ''}</div>
                  </div>
                  <div class="vc-acts" onclick="event.stopPropagation()">
                    <button type="button" class="icon-btn sm" title="सामान्य उच्चार" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'))">🔊</button>
                    <button type="button" class="icon-btn sm" title="हळू उच्चार" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'), {slow:true})">🐢</button>
                  </div>
                </div>
                <div class="vc-meaning">${esc(w.meaningMr)}</div>
                ${w.collocations && w.collocations.length ? `<div class="vc-colloc">जोड्या: ${w.collocations.map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
              </div>
            `).join('')}
          </div>
        `;
        return;
      }

      // Scenarios
      const scenarios = window.CurriculumData.SCENARIOS;
      body.innerHTML = `
        <div class="info-note">कोणत्याही प्रसंगावर टॅप करून ऑफलाईन संवाद ऐका किंवा त्याच प्रसंगावर AI सोबत थेट इंग्रजीत Roleplay करा.</div>
        <div class="stack-list">
          ${scenarios.map((sc) => `
            <div class="task-card" onclick="EnglishGuruApp.openScenarioModal('${sc.id}')">
              <div class="tc-ic blue">${sc.icon}</div>
              <div class="tc-main">
                <div class="tc-title">${esc(sc.titleMr)} <span class="lvl-tag lvl-${sc.level}">${sc.level}</span></div>
                <div class="tc-sub">${esc(sc.descMr)}</div>
              </div>
              <div class="tc-go">▶</div>
            </div>
          `).join('')}
        </div>
      `;
    },

    setVocabFilter(f) { _vocabFilter = f; this.renderLearn(); },
    onVocabSearch(val) { _vocabQuery = val || ''; this.renderLearn(); },

    async openWordDetail(id) {
      const all = await window.EnglishGuruDB.getAllVocab();
      const w = all.find((x) => x.id === id);
      if (!w) return;
      this.openModal(w.word, `
        <div class="wd-top">
          <div>
            <div class="wd-word">${esc(w.word)} <span class="lvl-tag lvl-${w.level || 'A2'}">${esc(w.level || 'A2')}</span></div>
            <div class="wd-pron">${esc(w.marathiPron || '')} • ${esc(w.ipa || '')} • ${esc(w.pos || '')}</div>
          </div>
          <div style="display:flex;gap:6px">
            <button type="button" class="btn btn-secondary btn-sm" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'))">🔊 ऐका</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'), {slow:true})">🐢 हळू</button>
          </div>
        </div>
        <div class="wd-meaning">${esc(w.meaningMr)}</div>

        ${w.collocations && w.collocations.length ? `
          <div class="wd-block">
            <div class="wd-lbl">नैसर्गिक जोड्या (Collocations)</div>
            <div class="vc-colloc">${w.collocations.map((c) => `<span onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(c)}'))">🔊 ${esc(c)}</span>`).join('')}</div>
          </div>
        ` : ''}

        ${w.derivatives && w.derivatives.length ? `
          <div class="wd-block">
            <div class="wd-lbl">इतर रूपे (Word Family)</div>
            <div class="wd-txt">${esc(w.derivatives.join(' • '))}</div>
          </div>
        ` : ''}

        ${w.memoryHookMr ? `
          <div class="wd-hook">💡 <strong>लक्षात ठेवण्याची ट्रिक:</strong> ${esc(w.memoryHookMr)}</div>
        ` : ''}

        ${w.examples && w.examples.length ? `
          <div class="wd-block">
            <div class="wd-lbl">रोजची उदाहरण वाक्ये</div>
            ${w.examples.map((ex) => `
              <div class="ex-row" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(ex.en)}'))">
                <div class="ex-en">🔊 ${esc(ex.en)}</div>
                <div class="ex-mr">${esc(ex.mr)}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="wd-srs-row">
          <button type="button" class="btn btn-danger btn-sm" style="flex:1" onclick="EnglishGuruApp.rateWordSingle('${w.id}',1)">कठीण (उद्या पुन्हा)</button>
          <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="EnglishGuruApp.rateWordSingle('${w.id}',3)">समजलं</button>
          <button type="button" class="btn btn-primary btn-sm" style="flex:1" onclick="EnglishGuruApp.rateWordSingle('${w.id}',5)">पक्कं झालं ✓</button>
        </div>
      `);
    },

    async rateWordSingle(id, q) {
      await window.EnglishGuruDB.reviewVocabWord(id, q);
      this.closeModal();
      this.toast(q >= 5 ? 'छान! उजळणी शेड्यूल झाली.' : 'उजळणी यादीत जतन केले.');
      this.renderCurrentView();
    },

    async openVocabSession(mode) {
      const all = await window.EnglishGuruDB.getAllVocab();
      const now = Date.now();
      let queue = [];
      if (mode === 'due') {
        queue = all.filter((w) => w.srs && w.srs.nextDue > 0 && w.srs.nextDue <= now);
        if (!queue.length) {
          queue = all.filter((w) => w.srs && w.srs.lastReviewed > 0).slice(0, 8);
        }
      } else {
        queue = all.filter((w) => !w.srs || !w.srs.lastReviewed).slice(0, 5);
        if (!queue.length) queue = all.slice(0, 5);
      }

      if (!queue.length) {
        this.toast('सरावासाठी शब्द नाहीत — AI ने नवीन शब्द जोडा!');
        return;
      }
      _srsQueue = queue;
      _srsIdx = 0;
      _srsFlipped = false;
      this.renderSrsModal();
    },

    renderSrsModal() {
      if (_srsIdx >= _srsQueue.length) {
        this.openModal('शब्द सराव पूर्ण! 🎉', `
          <div class="result-hero">
            <div class="rh-badge">✓</div>
            <div class="rh-score">${_srsQueue.length} शब्दांचा सराव पूर्ण</div>
            <div class="rh-sub">तुमच्या उत्तरानुसार पुढची उजळणी (Spaced Repetition) आपोआप ठरवली गेली आहे.</div>
            <button type="button" class="btn btn-primary btn-block" style="margin-top:14px" onclick="EnglishGuruApp.closeModal();EnglishGuruApp.renderCurrentView()">छान! पुढे चला</button>
          </div>
        `);
        return;
      }

      const w = _srsQueue[_srsIdx];
      const ex0 = w.examples && w.examples[0];
      this.openModal(`शब्द कार्ड (${_srsIdx + 1}/${_srsQueue.length})`, `
        <div class="prog-track"><div class="prog-fill" style="width:${Math.round((_srsIdx / _srsQueue.length) * 100)}%"></div></div>
        <div class="srs-card ${_srsFlipped ? 'flipped' : ''}" onclick="EnglishGuruApp.flipSrsCard()">
          <div class="srs-lvl">${esc(w.level || 'A2')} • ${esc(w.pos || '')}</div>
          <div class="srs-word">${esc(w.word)}</div>
          <div class="srs-pron">${esc(w.marathiPron || '')} ${esc(w.ipa || '')}</div>
          <div style="display:flex;gap:8px;margin-top:12px" onclick="event.stopPropagation()">
            <button type="button" class="btn btn-secondary btn-sm" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'))">🔊 उच्चार</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'), {slow:true})">🐢 हळू</button>
          </div>

          ${_srsFlipped ? `
            <div class="srs-reveal">
              <div class="srs-meaning">${esc(w.meaningMr)}</div>
              ${w.memoryHookMr ? `<div class="srs-hook">💡 ${esc(w.memoryHookMr)}</div>` : ''}
              ${ex0 ? `<div class="srs-ex" onclick="event.stopPropagation();VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(ex0.en)}'))"><strong>🔊 ${esc(ex0.en)}</strong><div>${esc(ex0.mr)}</div></div>` : ''}
            </div>
          ` : '<div class="srs-tap-hint">अर्थ व उदाहरण पाहण्यासाठी कार्डवर टॅप करा</div>'}
        </div>

        ${_srsFlipped ? `
          <div class="wd-srs-row" style="margin-top:14px">
            <button type="button" class="btn btn-danger btn-sm" style="flex:1" onclick="EnglishGuruApp.rateSrsCurrent(1)">विसरलो (1d)</button>
            <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="EnglishGuruApp.rateSrsCurrent(3)">ठीक (2-4d)</button>
            <button type="button" class="btn btn-primary btn-sm" style="flex:1" onclick="EnglishGuruApp.rateSrsCurrent(5)">सोपं (3-7d)</button>
          </div>
        ` : `
          <button type="button" class="btn btn-primary btn-block" style="margin-top:14px" onclick="EnglishGuruApp.flipSrsCard()">अर्थ पहा</button>
        `}
      `);
    },

    flipSrsCard() { _srsFlipped = true; this.renderSrsModal(); },
    async rateSrsCurrent(q) {
      const w = _srsQueue[_srsIdx];
      await window.EnglishGuruDB.reviewVocabWord(w.id, q);
      _srsIdx++;
      _srsFlipped = false;
      this.renderSrsModal();
    },

    async generateAiVocab() {
      showBusy('AI तुमच्या पातळीनुसार ५ नवीन शब्द तयार करत आहे...');
      try {
        const added = await window.AIEngine.generateNewVocabBatch(5);
        hideBusy();
        if (added.length) {
          this.toast(`✓ ${added.length} नवीन शब्द ऑफलाईन शब्दबँकमध्ये कायमचे सेव्ह झाले!`);
          this.renderLearn();
        } else {
          this.toast('नवीन शब्द जोडता आले नाहीत — पुन्हा प्रयत्न करा.');
        }
      } catch (err) {
        hideBusy();
        this.toast('⚠️ ' + err.message, 4000);
      }
    },

    openAddWordModal() {
      this.openModal('नवीन शब्द जोडा (ऑफलाईन)', `
        <div class="field"><label>इंग्रजी शब्द</label><input id="aw-word" class="input" placeholder="उदा. reliable" /></div>
        <div class="field"><label>मराठी अर्थ</label><input id="aw-mr" class="input" placeholder="उदा. विश्वासार्ह" /></div>
        <div class="field"><label>मराठी उच्चार (ऐच्छिक)</label><input id="aw-pron" class="input" placeholder="उदा. रिलायबल" /></div>
        <div class="field"><label>उदाहरण वाक्य (इंग्रजी)</label><input id="aw-ex" class="input" placeholder="उदा. He is a reliable friend." /></div>
        <button type="button" class="btn btn-primary btn-block" onclick="EnglishGuruApp.saveManualWord()">शब्दबँक मध्ये सेव्ह करा</button>
      `);
    },

    async saveManualWord() {
      const word = ($('aw-word')?.value || '').trim();
      const meaningMr = ($('aw-mr')?.value || '').trim();
      if (!word || !meaningMr) return this.toast('कृपया इंग्रजी शब्द आणि मराठी अर्थ लिहा.');
      const marathiPron = ($('aw-pron')?.value || '').trim();
      const exEn = ($('aw-ex')?.value || '').trim();
      await window.EnglishGuruDB.addVocabWord({
        word, meaningMr, marathiPron, source: 'manual',
        examples: exEn ? [{ en: exEn, mr: '' }] : []
      });
      this.closeModal();
      this.toast(`✓ "${word}" शब्दबँकमध्ये सेव्ह झाला!`);
      this.renderLearn();
    },

    // =========================================================================
    // STRUCTURED INTERACTIVE GRAMMAR LESSON (CONCEPT -> EXAMPLES -> EVALUATION)
    // =========================================================================
    openLesson(lessonId) {
      const l = window.CurriculumData.LESSONS.find((x) => x.id === lessonId);
      if (!l) return;
      _activeLesson = l;
      _lessonPhase = 'learn';
      _lessonQuizIdx = 0;
      _lessonCorrect = 0;
      _lessonFeedback = null;
      this.renderLessonModal();
    },

    renderLessonModal() {
      const l = _activeLesson;
      if (!l) return;

      if (_lessonPhase === 'learn') {
        this.openModal(l.titleMr, `
          <div class="lesson-badge-row">
            <span class="lvl-tag lvl-${l.level}">${l.level}</span>
            <span class="sub-muted">${esc(l.subtitle)}</span>
          </div>

          <div class="l-box">
            <div class="l-sec-lbl">१. सोप्या मराठीत समजून घ्या</div>
            <div class="l-text">${esc(l.explanationMr).replace(/\n/g, '<br />')}</div>
          </div>

          <div class="formula-box">
            <div class="l-sec-lbl">२. वाक्यरचना सूत्र (Formula)</div>
            <pre class="formula-pre">${esc(l.formula)}</pre>
          </div>

          <div class="l-box">
            <div class="l-sec-lbl">३. रोजच्या वापरातील उदाहरणे (ऐकण्यासाठी टॅप करा)</div>
            ${l.examples.map((ex) => `
              <div class="ex-row" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(ex.en)}'))">
                <div class="ex-en">🔊 ${esc(ex.en)}</div>
                <div class="ex-mr">${esc(ex.mr)}</div>
              </div>
            `).join('')}
          </div>

          <div class="wd-hook">✨ <strong>नैसर्गिक बोलण्याची टीप:</strong> ${esc(l.naturalTipMr)}</div>

          <button type="button" class="btn btn-primary btn-block" style="margin-top:16px" onclick="EnglishGuruApp.startLessonQuiz()">सराव परीक्षा सुरू करा (${l.exercises.length} प्रश्न) ▶</button>
        `);
        return;
      }

      if (_lessonPhase === 'quiz') {
        const ex = l.exercises[_lessonQuizIdx];
        const total = l.exercises.length;
        this.openModal(`सराव परीक्षा (${_lessonQuizIdx + 1}/${total})`, `
          <div class="prog-track"><div class="prog-fill" style="width:${Math.round((_lessonQuizIdx / total) * 100)}%"></div></div>
          <div class="quiz-prompt">${esc(ex.promptMr)}</div>

          ${ex.type === 'mcq' ? `
            <div class="quiz-opts">
              ${ex.options.map((opt, idx) => `
                <button type="button" class="quiz-opt-btn ${_lessonFeedback ? (idx === ex.answer ? 'correct' : (idx === _lessonFeedback.chosen ? 'wrong' : '')) : ''}" ${_lessonFeedback ? 'disabled' : ''} onclick="EnglishGuruApp.submitLessonMcq(${idx})">${esc(opt)}</button>
              `).join('')}
            </div>
          ` : `
            <div class="field">
              <textarea id="lq-trans-input" class="textarea" placeholder="इंग्रजी वाक्य इथे लिहा किंवा माईकने बोला..." ${_lessonFeedback ? 'disabled' : ''}>${esc(_lessonFeedback ? _lessonFeedback.userText : '')}</textarea>
            </div>
            ${!_lessonFeedback ? `
              <div style="display:flex;gap:8px">
                <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.dictateIntoField('lq-trans-input')">🎤 बोला</button>
                <button type="button" class="btn btn-primary" style="flex:1" onclick="EnglishGuruApp.submitLessonTranslate()">उत्तर तपासा</button>
              </div>
            ` : ''}
          `}

          ${_lessonFeedback ? `
            <div class="fb-card ${_lessonFeedback.ok ? 'ok' : 'err'}">
              <div class="fb-title">${_lessonFeedback.ok ? '✓ बरोबर उत्तर!' : '✗ अजून थोडी सुधारणा हवी'}</div>
              ${!_lessonFeedback.ok && _lessonFeedback.correctAns ? `<div class="fb-ans">योग्य वाक्य: <strong>${esc(_lessonFeedback.correctAns)}</strong></div>` : ''}
              <div class="fb-exp">${esc(_lessonFeedback.explainMr)}</div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:12px" onclick="EnglishGuruApp.nextLessonQuizStep()">पुढे चला ▶</button>
            </div>
          ` : ''}
        `);
        return;
      }

      // Phase: done
      const total = l.exercises.length;
      const pct = Math.round((_lessonCorrect / total) * 100);
      const passed = pct >= 67;
      this.openModal(passed ? 'धडा यशस्वीरीत्या पूर्ण! 🎉' : 'पुन्हा सराव करूया', `
        <div class="result-hero">
          <div class="rh-badge">${pct}%</div>
          <div class="rh-score">${_lessonCorrect} / ${total} उत्तरे बरोबर</div>
          <div class="rh-sub">${passed ? 'उत्तम समज! हा धडा तुमच्या प्रगतीमध्ये पूर्ण म्हणून नोंदवला गेला आहे.' : 'हा धडा पक्का होण्यासाठी किमान ६७% अचूकता हवी. झालेल्या चुका तुमच्या स्मृतीमध्ये नोंदवल्या आहेत.'}</div>
          <div style="display:flex;gap:8px;margin-top:16px">
            ${!passed ? `<button type="button" class="btn btn-secondary" style="flex:1" onclick="EnglishGuruApp.openLesson('${l.id}')">पुन्हा प्रयत्न करा</button>` : ''}
            <button type="button" class="btn btn-primary" style="flex:1" onclick="EnglishGuruApp.closeModal();EnglishGuruApp.renderCurrentView()">छान!</button>
          </div>
        </div>
      `);
    },

    startLessonQuiz() {
      _lessonPhase = 'quiz';
      _lessonQuizIdx = 0;
      _lessonCorrect = 0;
      _lessonFeedback = null;
      this.renderLessonModal();
    },

    async submitLessonMcq(chosenIdx) {
      const l = _activeLesson;
      const ex = l.exercises[_lessonQuizIdx];
      const ok = chosenIdx === ex.answer;
      if (ok) {
        _lessonCorrect++;
      } else {
        await window.EnglishGuruDB.recordMistake({
          topic: l.topicTag,
          userSentence: ex.options[chosenIdx],
          correctSentence: ex.options[ex.answer],
          explanationMr: ex.explainMr
        });
      }
      _lessonFeedback = { ok, chosen: chosenIdx, correctAns: ex.options[ex.answer], explainMr: ex.explainMr };
      this.renderLessonModal();
    },

    async submitLessonTranslate() {
      const l = _activeLesson;
      const ex = l.exercises[_lessonQuizIdx];
      const raw = ($('lq-trans-input')?.value || '').trim();
      if (!raw) return this.toast('कृपया आधी इंग्रजी वाक्य लिहा.');
      const norm = window.VoiceEngine.normalizeText(raw);
      const ok = ex.accepted.some((a) => window.VoiceEngine.normalizeText(a) === norm);
      if (ok) {
        _lessonCorrect++;
      } else {
        await window.EnglishGuruDB.recordMistake({
          topic: l.topicTag,
          userSentence: raw,
          correctSentence: ex.sampleAnswer,
          explanationMr: ex.explainMr
        });
      }
      _lessonFeedback = { ok, userText: raw, correctAns: ex.sampleAnswer, explainMr: ex.explainMr };
      this.renderLessonModal();
    },

    async nextLessonQuizStep() {
      _lessonFeedback = null;
      _lessonQuizIdx++;
      if (_lessonQuizIdx >= _activeLesson.exercises.length) {
        const pct = Math.round((_lessonCorrect / _activeLesson.exercises.length) * 100);
        await window.EnglishGuruDB.saveLessonResult(_activeLesson.id, pct, pct >= 67);
        _lessonPhase = 'done';
      }
      this.renderLessonModal();
    },

    // =========================================================================
    // SCENARIOS MODAL -> OFFLINE DIALOGUE + LAUNCH AI ROLEPLAY
    // =========================================================================
    openScenarioModal(scId) {
      const sc = window.CurriculumData.SCENARIOS.find((x) => x.id === scId);
      if (!sc) return;
      this.openModal(sc.titleMr, `
        <div class="set-sub" style="margin-bottom:12px">${esc(sc.descMr)} (कोणत्याही वाक्यावर टॅप करून ऐका)</div>
        <div class="stack-list">
          ${sc.lines.map((ln) => `
            <div class="dialog-bubble ${ln.speaker === 'You' ? 'me' : 'other'}" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(ln.en)}'))">
              <div class="db-spk">${esc(ln.speaker === 'You' ? 'तुम्ही (You)' : ln.speaker)}</div>
              <div class="db-en">🔊 ${esc(ln.en)}</div>
              <div class="db-mr">${esc(ln.mr)}</div>
            </div>
          `).join('')}
        </div>
        <button type="button" class="btn btn-primary btn-block" style="margin-top:16px" onclick="EnglishGuruApp.startAiRoleplay('${sc.id}')">🤖 या प्रसंगावर AI Roleplay सुरू करा</button>
      `);
    },

    async startAiRoleplay(scId) {
      const sc = window.CurriculumData.SCENARIOS.find((x) => x.id === scId);
      if (!sc) return;
      this.closeModal();
      _activeRoleplay = sc;
      _labTab = 'chat';
      this.showView('lab');
      this.toast(`Roleplay सुरू: ${sc.titleMr}`);
    },

    stopRoleplay() {
      _activeRoleplay = null;
      this.renderLab();
    },

    // =========================================================================
    // TAB 3: AI LAB (AI TEACHER CHAT | WRITING STUDIO | SPEAK & LISTEN LAB)
    // =========================================================================
    setLabTab(t) {
      _labTab = t;
      document.querySelectorAll('[data-atab]').forEach((b) => b.classList.toggle('active', b.dataset.atab === t));
      this.renderLab();
    },

    async renderLab() {
      document.querySelectorAll('[data-atab]').forEach((b) => b.classList.toggle('active', b.dataset.atab === _labTab));
      const body = $('lab-body');
      if (!body) return;

      if (_labTab === 'chat') {
        const history = await window.EnglishGuruDB.getChatHistory(30);
        const hasKey = window.AIEngine.hasApiKey();
        body.innerHTML = `
          ${_activeRoleplay ? `
            <div class="rp-banner">
              <span>🎭 Roleplay: <strong>${esc(_activeRoleplay.titleMr)}</strong></span>
              <button type="button" class="btn btn-secondary btn-xs" onclick="EnglishGuruApp.stopRoleplay()">थांबवा</button>
            </div>
          ` : ''}

          ${!hasKey ? `
            <div class="api-warn-bar">
              <span>AI शिक्षकासाठी API Key जोडलेली नाही.</span>
              <button type="button" class="btn btn-primary btn-xs" onclick="EnglishGuruApp.showView('progress')">की जोडा</button>
            </div>
          ` : ''}

          <div id="chat-messages" class="chat-scroll">
            ${history.length === 0 ? `
              <div class="chat-welcome">
                <div class="cw-ic">🤖</div>
                <div class="cw-title">नमस्कार! मी तुमचा वैयक्तिक इंग्रजी गुरु.</div>
                <div class="cw-sub">मला कोणताही ग्रामर प्रश्न मराठीत विचार, एखादं इंग्रजी वाक्य तपासायला दे, किंवा खालील झटपट बटणांवरून सराव सुरू कर!</div>
                <div class="prompt-chips">
                  <button type="button" class="pchip" onclick="EnglishGuruApp.sendQuickChat('मला have/has आणि did मधला फरक सोप्या मराठीत समजाव आणि सरावासाठी १ वाक्य दे.')">have/has vs did समजाव</button>
                  <button type="button" class="pchip" onclick="EnglishGuruApp.sendQuickChat('माझ्या स्तरासाठी रोजच्या बोलण्यातील ५ उपयुक्त इंग्रजी वाक्ये मराठी अर्थासह शिकव.')">रोजची ५ वाक्ये</button>
                  <button type="button" class="pchip" onclick="EnglishGuruApp.sendQuickChat('माझ्या जुन्या चुकांवर आधारित मला ३ मराठी वाक्ये इंग्रजीत करायला दे.')">जुन्या चुकांवर सराव</button>
                </div>
              </div>
            ` : history.map((m) => `
              <div class="chat-msg ${m.role}">
                <div class="cm-bubble">
                  <div class="cm-text">${formatChatMarkdown(m.text)}</div>
                  ${m.meta && m.meta.mistakeSaved ? `<div class="cm-tag">📌 चूक स्मृतीमध्ये नोंदवली</div>` : ''}
                  ${m.role === 'assistant' ? `<button type="button" class="cm-spk" onclick="EnglishGuruApp.speakEnglishLines(decodeURIComponent('${encodeURIComponent(m.text)}'))">🔊 ऐका</button>` : ''}
                </div>
              </div>
            `).join('')}
            ${_chatBusy ? '<div class="chat-msg assistant"><div class="cm-bubble typing">इंग्रजी गुरु विचार करत आहे...</div></div>' : ''}
          </div>

          <div class="chat-composer">
            <button type="button" class="icon-btn sm" title="चॅट स्वच्छ करा" onclick="EnglishGuruApp.clearChat()">🗑</button>
            <button type="button" class="icon-btn sm" title="बोलून लिहा (Mic)" onclick="EnglishGuruApp.dictateIntoField('chat-input')">🎤</button>
            <input id="chat-input" type="text" class="chat-input" placeholder="${_activeRoleplay ? 'इंग्रजीत उत्तर द्या...' : 'प्रश्न विचारा किंवा इंग्रजी वाक्य लिहा...'}" onkeydown="if(event.key==='Enter')EnglishGuruApp.sendChat()" />
            <button type="button" class="btn btn-primary btn-sm" ${_chatBusy ? 'disabled' : ''} onclick="EnglishGuruApp.sendChat()">पाठवा</button>
          </div>
        `;
        const sc = $('chat-messages');
        if (sc) sc.scrollTop = sc.scrollHeight;
        return;
      }

      if (_labTab === 'writing') {
        body.innerHTML = `
          <div class="page-scroll" style="padding-top:10px">
            <div class="seg-row three" style="margin-bottom:12px">
              <button type="button" class="seg-btn ${_writeMode === 'mr_to_en' ? 'active' : ''}" onclick="EnglishGuruApp.setWriteMode('mr_to_en')">मराठी → इंग्रजी</button>
              <button type="button" class="seg-btn ${_writeMode === 'check_en' ? 'active' : ''}" onclick="EnglishGuruApp.setWriteMode('check_en')">इंग्रजी तपासा</button>
              <button type="button" class="seg-btn ${_writeMode === 'email_msg' ? 'active' : ''}" onclick="EnglishGuruApp.setWriteMode('email_msg')">मेसेज / ईमेल</button>
            </div>

            <div class="card-box">
              <div class="field" style="margin-bottom:10px">
                <label>${_writeMode === 'mr_to_en' ? 'मराठी वाक्य किंवा परिच्छेद लिहा:' : _writeMode === 'check_en' ? 'तुम्ही स्वतः बनवलेले इंग्रजी वाक्य लिहा:' : 'कोणताही कच्चा मेसेज किंवा ईमेल लिहा:'}</label>
                <textarea id="write-input" class="textarea" rows="4" placeholder="इथे लिहा किंवा माईक दाबून बोला...">${esc(_writeInput)}</textarea>
              </div>
              <div style="display:flex;gap:8px">
                <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.dictateIntoField('write-input')">🎤 माईक</button>
                <button type="button" class="btn btn-primary" style="flex:1" ${_writeBusy ? 'disabled' : ''} onclick="EnglishGuruApp.runWritingCheck()">${_writeBusy ? 'तपासत आहे...' : '✨ AI ने तपासा / सुधारा'}</button>
              </div>
            </div>

            ${_writeResult ? `
              <div class="card-box result-card">
                ${typeof _writeResult.score === 'number' && _writeMode === 'check_en' ? `<div class="wr-score">अचूकता गुण: <strong>${_writeResult.score}/100</strong></div>` : ''}
                <div class="wr-block">
                  <div class="wd-lbl">✓ अचूक व्याकरण (Correct English)</div>
                  <div class="wr-en" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(_writeResult.corrected || '')}'))">🔊 ${esc(_writeResult.corrected || '')}</div>
                </div>
                ${_writeResult.naturalVersion ? `
                  <div class="wr-block">
                    <div class="wd-lbl">✨ नैसर्गिक बोलणे (Natural Spoken English)</div>
                    <div class="wr-en nat" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(_writeResult.naturalVersion || '')}'))">🔊 ${esc(_writeResult.naturalVersion)}</div>
                  </div>
                ` : ''}
                ${_writeResult.marathiMeaning ? `<div class="wr-mr"><strong>मराठी अर्थ:</strong> ${esc(_writeResult.marathiMeaning)}</div>` : ''}
                ${_writeResult.explanationMr ? `<div class="wr-exp">${formatChatMarkdown(_writeResult.explanationMr)}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
        return;
      }

      // Speak & Listen Lab (100% OFFLINE)
      const drills = window.CurriculumData.SPEAK_DRILLS;
      _drillIdx = (_drillIdx + drills.length) % drills.length;
      const cur = drills[_drillIdx];

      body.innerHTML = `
        <div class="page-scroll" style="padding-top:10px">
          <div class="seg-row two" style="margin-bottom:12px">
            <button type="button" class="seg-btn ${_voiceSubMode === 'speak' ? 'active' : ''}" onclick="EnglishGuruApp.setVoiceSubMode('speak')">🎤 बोलण्याचा सराव</button>
            <button type="button" class="seg-btn ${_voiceSubMode === 'dictation' ? 'active' : ''}" onclick="EnglishGuruApp.setVoiceSubMode('dictation')">🎧 ऐकून लिहा (Dictation)</button>
          </div>

          <div class="card-box">
            <div class="vc-head" style="margin-bottom:10px">
              <span class="lvl-tag lvl-${cur.level}">${cur.level} • वाक्य ${_drillIdx + 1}/${drills.length}</span>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn btn-secondary btn-xs" onclick="EnglishGuruApp.stepDrill(-1)">◀</button>
                <button type="button" class="btn btn-secondary btn-xs" onclick="EnglishGuruApp.stepDrill(1)">पुढचे ▶</button>
              </div>
            </div>

            ${_voiceSubMode === 'speak' ? `
              <div class="drill-en">${esc(cur.en)}</div>
              <div class="drill-mr">${esc(cur.mr)}</div>
              <div style="display:flex;gap:8px;margin-top:14px">
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(cur.en)}'))">🔊 सामान्य ऐका</button>
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(cur.en)}'), {slow:true})">🐢 हळू ऐका</button>
              </div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:10px" onclick="EnglishGuruApp.runSpeakDrill()">🎤 माईक दाबून हे वाक्य बोला</button>
            ` : `
              <div class="set-sub" style="margin-bottom:10px">आधी वाक्य ऐका (मजकूर लपवलेला आहे), मग खाली जसं ऐकू आलं तसं इंग्रजीत लिहा:</div>
              <div style="display:flex;gap:8px;margin-bottom:12px">
                <button type="button" class="btn btn-primary btn-sm" style="flex:1" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(cur.en)}'))">🔊 वाक्य ऐका</button>
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(cur.en)}'), {slow:true})">🐢 हळू ऐका</button>
              </div>
              <div class="field" style="margin-bottom:10px">
                <input id="dict-input" type="text" class="input" value="${esc(_drillSpoken)}" placeholder="ऐकलेले इंग्रजी वाक्य इथे लिहा..." onkeydown="if(event.key==='Enter')EnglishGuruApp.checkDictation()" />
              </div>
              <div style="display:flex;gap:8px">
                <button type="button" class="btn btn-primary" style="flex:1" onclick="EnglishGuruApp.checkDictation()">तपासा</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.revealDictation()">उत्तर पहा</button>
              </div>
              ${_dictReveal ? `<div class="drill-reveal"><strong>${esc(cur.en)}</strong><div>${esc(cur.mr)}</div></div>` : ''}
            `}

            ${_drillEval ? `
              <div class="drill-eval-box">
                <div class="de-score">शब्द जुळणी अचूकता: <strong>${_drillEval.scorePct}%</strong> (${_drillEval.matchedCount}/${_drillEval.totalWords} शब्द)</div>
                <div class="de-heard">तुम्ही बोललेले/लिहिलेले: “${esc(_drillSpoken)}”</div>
                <div class="de-chips">
                  ${_drillEval.breakdown.map((b) => `<span class="wchip ${b.hit ? 'hit' : 'miss'}">${esc(b.word)}</span>`).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    },

    speakEnglishLines(fullText) {
      // Extract predominantly Latin-script sentences so TTS reads English cleanly
      const lines = String(fullText || '').split(/\n+/).map((l) => l.trim()).filter((l) => {
        const lat = (l.match(/[A-Za-z]/g) || []).length;
        const dev = (l.match(/[\u0900-\u097F]/g) || []).length;
        return lat > 6 && lat >= dev;
      });
      if (!lines.length) return this.toast('या उत्तरात ऐकण्यायोग्य इंग्रजी वाक्य सापडले नाही.');
      window.VoiceEngine.speak(lines.join('. '));
    },

    async sendQuickChat(promptText) {
      const inp = $('chat-input');
      if (inp) inp.value = promptText;
      await this.sendChat();
    },

    async sendChat() {
      const inp = $('chat-input');
      const text = (inp ? inp.value : '').trim();
      if (!text || _chatBusy) return;
      if (inp) inp.value = '';

      await window.EnglishGuruDB.addChatMessage('user', text);
      _chatBusy = true;
      this.renderLab();

      try {
        const hist = await window.EnglishGuruDB.getChatHistory(10);
        const prior = hist.slice(0, -1);
        const res = await window.AIEngine.sendTeacherMessage(text, prior, _activeRoleplay);
        await window.EnglishGuruDB.addChatMessage('assistant', res.text, {
          mistakeSaved: Boolean(res.savedMistake)
        });
      } catch (err) {
        await window.EnglishGuruDB.addChatMessage('assistant', '⚠️ ' + err.message);
      }
      _chatBusy = false;
      this.renderLab();
    },

    async clearChat() {
      if (!confirm('संपूर्ण AI चॅट इतिहास पुसायचा का?')) return;
      await window.EnglishGuruDB.clearChatHistory();
      _activeRoleplay = null;
      this.renderLab();
    },

    async practiceMistakeWithAI(mistakeId) {
      const all = await window.EnglishGuruDB.getMistakes(false);
      const m = all.find((x) => x.id === mistakeId);
      if (!m) return;
      _activeRoleplay = null;
      _labTab = 'chat';
      this.showView('lab');
      const p = await window.AIEngine.generateMistakePracticePrompt(m);
      await this.sendQuickChat(p);
    },

    setWriteMode(m) {
      _writeInput = $('write-input')?.value || _writeInput;
      _writeMode = m;
      _writeResult = null;
      this.renderLab();
    },

    async runWritingCheck() {
      const txt = ($('write-input')?.value || '').trim();
      if (!txt) return this.toast('कृपया आधी काहीतरी मजकूर लिहा.');
      _writeInput = txt;
      _writeBusy = true;
      this.renderLab();
      try {
        _writeResult = await window.AIEngine.evaluateWriting(_writeMode, txt);
      } catch (err) {
        this.toast('⚠️ ' + err.message, 4000);
      }
      _writeBusy = false;
      this.renderLab();
    },

    setVoiceSubMode(m) {
      _voiceSubMode = m;
      _drillSpoken = '';
      _drillEval = null;
      _dictReveal = false;
      this.renderLab();
    },

    stepDrill(delta) {
      _drillIdx += delta;
      _drillSpoken = '';
      _drillEval = null;
      _dictReveal = false;
      this.renderLab();
    },

    runSpeakDrill() {
      const cur = window.CurriculumData.SPEAK_DRILLS[_drillIdx];
      this.toast('🎤 माईक सुरू — आता वाक्य बोला...', 2000);
      window.VoiceEngine.startListening(null, async (res) => {
        if (!res.ok) {
          this.toast('⚠️ ' + res.error, 3200);
          return;
        }
        _drillSpoken = res.text;
        _drillEval = window.VoiceEngine.compareSpokenToTarget(res.text, cur.en);
        await window.EnglishGuruDB.logDailyActivity({ speakingDone: 1, xp: _drillEval.scorePct >= 70 ? 15 : 6 });
        this.renderLab();
      });
    },

    async checkDictation() {
      const cur = window.CurriculumData.SPEAK_DRILLS[_drillIdx];
      const txt = ($('dict-input')?.value || '').trim();
      if (!txt) return this.toast('कृपया ऐकलेले वाक्य आधी लिहा.');
      _drillSpoken = txt;
      _drillEval = window.VoiceEngine.compareSpokenToTarget(txt, cur.en);
      _dictReveal = true;
      await window.EnglishGuruDB.logDailyActivity({ exercisesDone: 1, xp: _drillEval.scorePct >= 75 ? 15 : 6 });
      this.renderLab();
    },

    revealDictation() {
      _dictReveal = true;
      this.renderLab();
    },

    dictateIntoField(fieldId) {
      this.toast('🎤 आता बोला...', 1800);
      window.VoiceEngine.startListening(null, (res) => {
        if (!res.ok) return this.toast('⚠️ ' + res.error, 3000);
        const el = $(fieldId);
        if (el) {
          el.value = (el.value ? el.value + ' ' : '') + res.text;
          el.focus();
        }
      });
    },

    // =========================================================================
    // TAB 4: PROGRESS, SHARED MISTAKE MEMORY & AI API / VOICE SETTINGS
    // =========================================================================
    async renderProgress() {
      const [stats, mistakes] = await Promise.all([
        window.EnglishGuruDB.getDashboardStats(),
        window.EnglishGuruDB.getMistakes(false)
      ]);
      const p = stats.profile;
      const maxXp = Math.max(30, ...stats.last7.map((d) => d.xp));
      const models = window.AIEngine.PROVIDER_MODELS[p.apiProvider || 'gemini'] || window.AIEngine.PROVIDER_MODELS.gemini;

      const body = $('progress-body');
      if (!body) return;

      body.innerHTML = `
        <div class="card-box level-card">
          <div>
            <div class="sub-muted">तुमची सध्याची CEFR पातळी</div>
            <div class="level-big">${esc(p.level || 'A1')} <span class="sub-muted" style="font-size:13px">${p.assessmentDone ? `(चाचणी: ${p.assessmentScore}%)` : '(अद्याप चाचणी नाही)'}</span></div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.startAssessment()">🎯 चाचणी द्या</button>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-val">🔥 ${stats.streak}</div><div class="kpi-lbl">सलग दिवस</div></div>
          <div class="kpi-card"><div class="kpi-val">📘 ${stats.completedLessons}/${stats.totalLessons}</div><div class="kpi-lbl">ग्रामर धडे</div></div>
          <div class="kpi-card"><div class="kpi-val">🧠 ${stats.vocabMastered}/${stats.vocabTotal}</div><div class="kpi-lbl">पक्के शब्द</div></div>
          <div class="kpi-card"><div class="kpi-val">⭐ ${stats.totalXp}</div><div class="kpi-lbl">एकूण XP</div></div>
        </div>

        <div class="card-box">
          <div class="sec-card-title">गेल्या ७ दिवसांचा सराव (XP)</div>
          <div class="stat-chart">
            ${stats.last7.map((d) => `
              <div class="stat-bar-col ${d.isToday ? 'today' : ''}">
                <div class="stat-bar-val">${d.xp > 0 ? d.xp : ''}</div>
                <div class="stat-bar-track"><div class="stat-bar-fill" style="height:${Math.max(6, Math.round((d.xp / maxXp) * 100))}%"></div></div>
                <div class="stat-bar-lbl">${d.label}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card-box">
          <div class="sec-card-title">माझ्या चुकांची नोंदवही (Shared Mistake Memory • ${mistakes.length})</div>
          ${mistakes.length === 0 ? '<div class="set-sub">अजून एकही सक्रिय चूक नाही — छान चाललंय!</div>' : `
            <div class="stack-list">
              ${mistakes.slice(0, 8).map((m) => `
                <div class="mistake-item">
                  <div class="mi-top">
                    <span class="lvl-tag">${esc(m.topic)} • x${m.count || 1}</span>
                    <button type="button" class="btn btn-secondary btn-xs" onclick="EnglishGuruApp.markMistakeResolved('${m.id}')">✓ सुधारली</button>
                  </div>
                  <div class="mb-wrong">✗ ${esc(m.userSentence)}</div>
                  <div class="mb-right">✓ ${esc(m.correctSentence)}</div>
                  ${m.explanationMr ? `<div class="mi-exp">${esc(m.explanationMr)}</div>` : ''}
                  <button type="button" class="btn btn-primary btn-xs" style="margin-top:8px" onclick="EnglishGuruApp.practiceMistakeWithAI('${m.id}')">🤖 यावर AI सराव घ्या</button>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="card-box">
          <div class="sec-card-title">🤖 ऑनलाइन AI शिक्षक सेटिंग्ज (ऐच्छिक)</div>
          <div class="set-sub" style="margin-bottom:10px">AI शिवायही सर्व धडे, शब्दबँक आणि बोलणे-ऐकणे १००% ऑफलाईन चालते. AI शिक्षक व लेखन तपासणीसाठी खालील API Key जोडा:</div>
          <div class="field">
            <label>AI प्रदाता (Provider)</label>
            <select id="set-provider" class="select" onchange="EnglishGuruApp.onProviderChange(this.value)">
              <option value="gemini" ${(p.apiProvider || 'gemini') === 'gemini' ? 'selected' : ''}>Google Gemini (शिफारस — मोफत टियर उपलब्ध)</option>
              <option value="openrouter" ${p.apiProvider === 'openrouter' ? 'selected' : ''}>OpenRouter (विविध मॉडेल्स)</option>
              <option value="openai" ${p.apiProvider === 'openai' ? 'selected' : ''}>OpenAI (GPT-4o)</option>
            </select>
          </div>
          <div class="field">
            <label>मॉडेल (Model)</label>
            <select id="set-model" class="select" onchange="EnglishGuruApp.saveProfileField('apiModel', this.value)">
              ${models.map((m) => `<option value="${esc(m.id)}" ${p.apiModel === m.id ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>API Key (फक्त तुमच्या फोनमध्ये सुरक्षित राहते)</label>
            <input id="set-apikey" type="password" class="input" value="${esc(p.apiKey || '')}" placeholder="AIzaSy... / sk-..." />
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1" onclick="EnglishGuruApp.saveApiKey()">सेव्ह करा</button>
            <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="EnglishGuruApp.testApiConn()">🔌 कनेक्शन तपासा</button>
          </div>
        </div>

        <div class="card-box">
          <div class="sec-card-title">🔊 आवाज व थीम सेटिंग्ज</div>
          <div class="field">
            <label>इंग्रजी उच्चार शैली (TTS Accent)</label>
            <select class="select" onchange="EnglishGuruApp.saveProfileField('ttsAccent', this.value)">
              <option value="en-IN" ${(p.ttsAccent || 'en-IN') === 'en-IN' ? 'selected' : ''}>Indian English (en-IN — स्पष्ट व परिचित)</option>
              <option value="en-US" ${p.ttsAccent === 'en-US' ? 'selected' : ''}>American English (en-US)</option>
              <option value="en-GB" ${p.ttsAccent === 'en-GB' ? 'selected' : ''}>British English (en-GB)</option>
            </select>
          </div>
          <div class="field">
            <label>बोलण्याचा वेग (TTS Speed): <strong id="lbl-tts-spd">${Number(p.ttsRate || 0.95).toFixed(2)}x</strong></label>
            <input type="range" min="0.65" max="1.35" step="0.05" value="${p.ttsRate || 0.95}" oninput="document.getElementById('lbl-tts-spd').textContent=Number(this.value).toFixed(2)+'x';EnglishGuruApp.saveProfileField('ttsRate', Number(this.value), true)" />
          </div>
          <div class="seg-row two">
            <button type="button" class="seg-btn ${(p.theme || 'dark') === 'dark' ? 'active' : ''}" onclick="EnglishGuruApp.setTheme('dark')">🌙 डार्क थीम</button>
            <button type="button" class="seg-btn ${p.theme === 'light' ? 'active' : ''}" onclick="EnglishGuruApp.setTheme('light')">☀️ लाईट थीम</button>
          </div>
        </div>

        <div class="card-box">
          <div class="sec-card-title">💾 डेटा बॅकअप व रिस्टोअर (ऑफलाईन)</div>
          <div class="set-sub" style="margin-bottom:10px">तुमची सर्व प्रगती, शब्दबँक, चुकांची नोंदवही आणि आकडेवारी सुरक्षित ठेवा (API Key बॅकअपमध्ये नसते).</div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1" onclick="EnglishGuruApp.downloadBackup()">⬇ बॅकअप घ्या</button>
            <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="document.getElementById('input-import-backup').click()">⬆ रिस्टोअर करा</button>
          </div>
        </div>

        <div class="card-box">
          <div class="sec-card-title">इंग्रजी गुरु (English Guru) v1.0</div>
          <div class="set-sub">मराठीतून अस्सल इंग्रजी शिकवणारे ऑफलाईन + ऑनलाइन AI शिक्षक ॲप.</div>
        </div>
      `;
    },

    async markMistakeResolved(id) {
      await window.EnglishGuruDB.resolveMistake(id);
      this.toast('उत्तम! चूक सुधारली म्हणून नोंदवले.');
      this.renderProgress();
    },

    async onProviderChange(prov) {
      const defModel = window.AIEngine.PROVIDER_MODELS[prov]?.[0]?.id || '';
      await window.EnglishGuruDB.saveProfile({ apiProvider: prov, apiModel: defModel });
      this.renderProgress();
    },

    async saveProfileField(key, val, silent) {
      await window.EnglishGuruDB.saveProfile({ [key]: val });
      if (!silent) this.toast('सेटिंग सेव्ह झाली!');
    },

    async saveApiKey() {
      const key = ($('set-apikey')?.value || '').trim();
      const prov = $('set-provider')?.value || 'gemini';
      const model = $('set-model')?.value || 'gemini-2.5-flash';
      await window.EnglishGuruDB.saveProfile({ apiKey: key, apiProvider: prov, apiModel: model });
      this.toast(key ? '✓ AI API Key सुरक्षितरीत्या सेव्ह झाली!' : 'API Key काढली — ऑफलाईन मोड सक्रिय.');
      this.renderProgress();
    },

    async testApiConn() {
      await this.saveApiKey();
      showBusy('AI कनेक्शन तपासत आहे...');
      try {
        const reply = await window.AIEngine.testConnection();
        hideBusy();
        this.toast('✓ ' + reply, 3800);
      } catch (err) {
        hideBusy();
        this.toast('❌ ' + err.message, 4500);
      }
    },

    async setTheme(t) {
      await window.EnglishGuruDB.saveProfile({ theme: t });
      applyTheme(t);
      this.renderProgress();
    },

    async downloadBackup() {
      const data = await window.EnglishGuruDB.exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `EnglishGuru_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      this.toast('बॅकअप फाईल डाऊनलोड झाली!');
    },

    // =========================================================================
    // MODAL & TOAST HELPERS
    // =========================================================================
    openModal(title, html) {
      const bd = $('modal-backdrop');
      const md = $('app-modal');
      if (!bd || !md) return;
      md.innerHTML = `
        <div class="modal-head">
          <div class="modal-title">${esc(title)}</div>
          <button type="button" class="icon-btn sm" onclick="EnglishGuruApp.closeModal()">✕</button>
        </div>
        <div class="modal-body">${html}</div>
      `;
      bd.classList.remove('hidden');
      md.classList.remove('hidden');
    },

    closeModal() {
      $('modal-backdrop')?.classList.add('hidden');
      $('app-modal')?.classList.add('hidden');
      window.VoiceEngine.stopSpeaking();
    },

    toast(msg, dur) {
      const t = $('app-toast');
      if (!t) return;
      t.textContent = msg;
      t.classList.remove('hidden');
      clearTimeout(_toastTimer);
      _toastTimer = setTimeout(() => t.classList.add('hidden'), dur || 2600);
    }
  };

  // Native Android Hardware Back Button Handler
  window.__egBackPressed = function () {
    const md = $('app-modal');
    if (md && !md.classList.contains('hidden')) {
      App.closeModal();
      return 'handled';
    }
    if (_curView !== 'today') {
      App.showView('today');
      return 'handled';
    }
    return 'exit';
  };

  window.EnglishGuruApp = App;
  document.addEventListener('DOMContentLoaded', () => App.init());
})();
