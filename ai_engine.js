/* ============================================================================
   इंग्रजी गुरु (English Guru v1.1) — Multi-Provider AI Teacher & Voice Coach
   - Supports Google Gemini, OpenRouter & OpenAI interchangeably.
   - Bilingual Supernova-style Voice Call Tutor (replyEn + Marathi meaning +
     Indian-English trap correction + auto-save to Shared Mistake Memory).
   - Step 5 Free Speaking Coach (fluency + grammar report).
   - Strict Primary Meaning vs Idiomatic Meaning separation in AI Vocab Generator.
   ============================================================================ */
(function () {
  const PROVIDER_MODELS = {
    gemini: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (वेगवान व उत्तम)' },
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash (हलके)' },
      { id: 'gemini-2.5-pro',   label: 'Gemini 2.5 Pro (सखोल स्पष्टीकरण)' }
    ],
    openrouter: [
      { id: 'google/gemini-2.0-flash-exp:free', label: 'Gemini 2.0 Flash Free (OpenRouter)' },
      { id: 'meta-llama/llama-3.3-70b-instruct:free', label: 'Llama 3.3 70B Free' },
      { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (OpenRouter)' }
    ],
    openai: [
      { id: 'gpt-4o-mini', label: 'GPT-4o Mini (किफायतशीर व वेगवान)' },
      { id: 'gpt-4o',      label: 'GPT-4o (प्रगत)' }
    ]
  };

  function hasApiKey() {
    const p = window.EnglishGuruDB.getProfileSync();
    return Boolean(p.apiKey && p.apiKey.trim().length >= 10);
  }

  async function buildCompactStudentContext() {
    const p = await window.EnglishGuruDB.getProfile();
    const mistakes = await window.EnglishGuruDB.getMistakes(false);
    const topMistakes = mistakes.slice(0, 5).map((m) =>
      `- [${m.topic}] "${m.userSentence}" -> "${m.correctSentence}" (x${m.count || 1})`
    ).join('\n');

    return [
      `Learner Profile: Native Marathi speaker in India, current CEFR level: ${p.level || 'A1'}.`,
      p.weakTopics && p.weakTopics.length ? `Weak areas: ${p.weakTopics.join(', ')}.` : '',
      topMistakes ? `Recent recurring mistakes to watch for:\n${topMistakes}` : ''
    ].filter(Boolean).join('\n');
  }

  async function callLLM({ systemPrompt, messages, temperature = 0.4, maxTokens = 900, jsonMode = false }) {
    if (!navigator.onLine) {
      throw new Error('ऑनलाईन AI साठी इंटरनेट सुरू करा. (ऑफलाईन धडे, फ्लुअन्सी लूप व शब्दबँक इंटरनेटशिवाय सुरूच आहेत!)');
    }
    const p = await window.EnglishGuruDB.getProfile();
    const key = (p.apiKey || '').trim();
    if (!key) {
      throw new Error('AI वापरण्यासाठी "प्रगती → AI API सेटिंग्ज" मध्ये तुमची API Key सेव्ह करा.');
    }
    const provider = p.apiProvider || 'gemini';
    const model = p.apiModel || (PROVIDER_MODELS[provider]?.[0]?.id) || 'gemini-2.5-flash';

    if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }]
      }));
      const body = {
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens
        }
      };
      if (jsonMode) body.generationConfig.responseMimeType = 'application/json';

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => '');
        throw new Error(`Gemini API त्रुटी (${res.status}): ${errTxt.slice(0, 140)}`);
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!text) throw new Error('AI कडून रिकामे उत्तर आले.');
      return text;
    }

    const endpoint = provider === 'openrouter'
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`
    };
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = 'https://englishguru.local';
      headers['X-Title'] = 'English Guru Marathi';
    }

    const body = {
      model,
      temperature,
      max_tokens: maxTokens,
      messages: [{ role: 'system', content: systemPrompt }].concat(
        messages.map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '') }))
      )
    };
    if (jsonMode && provider === 'openai') {
      body.response_format = { type: 'json_object' };
    }

    const res = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body) });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      throw new Error(`${provider} API त्रुटी (${res.status}): ${errTxt.slice(0, 140)}`);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('AI कडून रिकामे उत्तर आले.');
    return text;
  }

  function extractJsonSafe(raw) {
    const s = String(raw || '').trim();
    try { return JSON.parse(s); } catch (_) {}
    const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence) {
      try { return JSON.parse(fence[1].trim()); } catch (_) {}
    }
    const objStart = s.indexOf('{');
    const objEnd = s.lastIndexOf('}');
    if (objStart >= 0 && objEnd > objStart) {
      try { return JSON.parse(s.slice(objStart, objEnd + 1)); } catch (_) {}
    }
    const arrStart = s.indexOf('[');
    const arrEnd = s.lastIndexOf(']');
    if (arrStart >= 0 && arrEnd > arrStart) {
      try { return JSON.parse(s.slice(arrStart, arrEnd + 1)); } catch (_) {}
    }
    throw new Error('AI चे JSON उत्तर वाचता आले नाही. पुन्हा प्रयत्न करा.');
  }

  // ===== 1. BILINGUAL VOICE CALL TUTOR — MEERA (AI COACH) + SMART HINT CHIPS =====
  async function sendVoiceCallTurn(userText, callHistory, context) {
    const ctx = await buildCompactStudentContext();
    const focus = context?.patternFocus ? `Target spoken pattern to encourage: ${context.patternFocus}.` : 'Topic: Natural everyday spoken English.';
    const topicTitle = context?.title ? `Conversation topic: ${context.title}.` : '';
    const roleLine = context?.roleplayRole
      ? `ROLEPLAY PERSONA: You are Meera (AI Coach) currently acting in-character as ${context.roleplayRole}. Stay naturally in character during "replyEn" while coaching warmly in the feedback fields.`
      : `PERSONA: You are Meera, a warm, encouraging, sharp bilingual AI Spoken English Coach on a live voice call with a Marathi-speaking Indian learner.`;

    const sys = `${roleLine}
${ctx}
${topicTitle}
${focus}

SPECIAL BILINGUAL RULES:
1. If the learner speaks/asks in Marathi (e.g. asking how to say something in English), give them the exact natural English phrase in "naturalEn", explain briefly in Marathi in "indianTrapNoteMr", and keep the English voice conversation going warmly in "replyEn".
2. If the learner speaks in English, reply naturally in 1–2 short, clear spoken English sentences in "replyEn" (ending with a simple follow-up question so they speak again!). Watch closely for common Indian-English traps: didn't+V2, do a mistake, discuss about, revert back, return back, I am knowing/wanting, in night, from 5 years, missing a/an/the, subject-verb agreement.
3. Always provide 2 to 3 short, practical English sentence starters in "hintChips" directly answering YOUR follow-up question in "replyEn" (each ending with "...", e.g. "My day is going great because...", "I usually start my morning by...") so a beginner never freezes.
4. Return STRICT JSON ONLY:
{
  "replyEn": "Your natural short spoken English reply (1-2 sentences, conversational, no markdown).",
  "replyMr": "Short, natural Devanagari Marathi translation of your replyEn.",
  "hasMistake": true or false,
  "correctionEn": "If learner made an English mistake, the exact corrected sentence; else empty string.",
  "naturalEn": "A smoother, more natural spoken alternative (or the English phrase if learner asked in Marathi); else empty string.",
  "indianTrapNoteMr": "1 concise line in simple Devanagari Marathi explaining why it was wrong or giving a Marathi-to-English tip; else empty string.",
  "mistakeTopic": "tenses|prepositions|articles|collocations|indian_trap|sentence",
  "hintChips": ["Short starter 1...", "Short starter 2...", "Short starter 3..."]
}`;

    const msgs = (callHistory || []).slice(-8).map((t) => ({
      role: t.role === 'ai' ? 'assistant' : 'user',
      content: t.role === 'ai' ? t.en : t.text
    }));
    msgs.push({ role: 'user', content: userText });

    const raw = await callLLM({
      systemPrompt: sys,
      messages: msgs,
      temperature: 0.45,
      maxTokens: 550,
      jsonMode: true
    });

    const parsed = extractJsonSafe(raw);
    let savedMistake = null;
    if (parsed.hasMistake && parsed.correctionEn && userText.trim().toLowerCase() !== String(parsed.correctionEn).trim().toLowerCase()) {
      // Only log if user actually attempted English (contains Latin words)
      if (/[a-zA-Z]{2,}/.test(userText)) {
        savedMistake = await window.EnglishGuruDB.recordMistake({
          topic: parsed.mistakeTopic || 'indian_trap',
          userSentence: userText.trim(),
          correctSentence: String(parsed.correctionEn).trim(),
          explanationMr: String(parsed.indianTrapNoteMr || '').slice(0, 320)
        });
      }
    }
    await window.EnglishGuruDB.logDailyActivity({ speakingDone: 1, xp: 15 });
    return Object.assign({ savedMistake }, parsed);
  }

  // ===== 2. STEP 5 FREE SPEAKING EVALUATOR =====
  async function evaluateFreeSpeech(topicPromptMr, spokenText, patternFocus) {
    const ctx = await buildCompactStudentContext();
    const sys = `You are a practical Spoken English Coach evaluating a Marathi learner's short free-speech monologue.
${ctx}
Prompt given to learner: ${topicPromptMr}
Target pattern: ${patternFocus || 'Natural everyday English'}

Return STRICT JSON ONLY:
{
  "fluencyScore": 0 to 100,
  "grammarScore": 0 to 100,
  "praiseMr": "1 honest encouraging sentence in Devanagari Marathi about what they did well.",
  "correctedVersion": "Clean, grammatically accurate version of what they said.",
  "naturalVersion": "How a confident fluent speaker would say the same ideas naturally.",
  "indianEnglishFixesMr": ["Bullet 1 in Devanagari Marathi pointing out a specific grammar/Indian-English fix", "Bullet 2 if any"],
  "nextTipMr": "1 concrete speaking tip for next time in Devanagari Marathi."
}`;

    const raw = await callLLM({
      systemPrompt: sys,
      messages: [{ role: 'user', content: spokenText }],
      temperature: 0.3,
      maxTokens: 700,
      jsonMode: true
    });
    const data = extractJsonSafe(raw);
    await window.EnglishGuruDB.logDailyActivity({ speakingDone: 1, exercisesDone: 1, xp: 25 });
    return data;
  }

  // ===== 3. MEERA (AI COACH) CHAT & ROLEPLAY + REAL-TIME DIFF FEEDBACK =====
  async function sendTeacherMessage(userText, recentHistory, roleplayScenario) {
    const ctx = await buildCompactStudentContext();
    let sys = '';

    if (roleplayScenario) {
      sys = `You are Meera (AI Coach), acting in character as ${roleplayScenario.aiRole} for a real-life English speaking roleplay with a Marathi learner.
${ctx}

STRICT RULES:
1. Reply FIRST in natural, short conversational English (1–2 sentences) staying in character, and ask a natural follow-up question.
2. Right below, add a short Marathi hint line: "मराठी अर्थ: ..."
3. If the learner wrote an English sentence with ANY grammar, preposition, tense, article, or Indian-English mistake, append at the very end a single hidden JSON tag (do NOT repeat the full correction block in visible text since the app renders a rich Mistake vs. Correction card automatically):
   <FEEDBACK>{"hasMistake":true,"topic":"tenses|prepositions|articles|vocab|indian_trap|sentence","userSentence":"exact wrong sentence","correctSentence":"grammatically correct sentence","naturalEn":"a smoother natural spoken alternative","explanationMr":"1-line simple Devanagari Marathi explanation why it was wrong"}</FEEDBACK>
4. Never invent fake rules. Keep replies concise and encouraging.`;
    } else {
      sys = `You are Meera (AI Coach) inside "इंग्रजी गुरु", a friendly, honest, practical personal English coach for a Marathi-speaking Indian adult learner.
${ctx}

STRICT TEACHING RULES:
1. ALWAYS explain in warm, natural, contemporary Devanagari Marathi (never formal/bookish Sanskritized Marathi). Keep English examples in Latin script.
2. Watch specifically for common Indian-English mistakes (a/an/the, in/on/at, didn't+V2, discuss about, revert back, do a mistake, I am knowing).
3. Explain one clear point at a time with 2–3 real-life examples, clearly separate Primary Meaning vs Idiomatic Meaning and Grammar Correctness vs Natural Conversational English, and ALWAYS end by asking the learner to translate or build 1 short sentence to test real understanding.
4. Whenever the learner writes an English sentence with a real grammar/word mistake, append at the very end a single hidden JSON tag so the app shows a visual Mistake vs. Correction card:
   <FEEDBACK>{"hasMistake":true,"topic":"tenses|prepositions|articles|modals|collocations|indian_trap|sentence","userSentence":"exact wrong sentence","correctSentence":"corrected sentence","naturalEn":"better natural spoken way to say it","explanationMr":"1-line simple Devanagari Marathi explanation"}</FEEDBACK>
5. Never invent grammar rules or fake citations.`;
    }

    const msgs = (recentHistory || []).slice(-8).map((m) => ({ role: m.role, content: m.text }));
    msgs.push({ role: 'user', content: userText });

    const raw = await callLLM({ systemPrompt: sys, messages: msgs, temperature: 0.45, maxTokens: 780 });

    let displayText = raw;
    let savedMistake = null;
    let feedbackCard = null;

    const fbTag = raw.match(/<FEEDBACK>([\s\S]*?)<\/FEEDBACK>/i) || raw.match(/<MISTAKE>([\s\S]*?)<\/MISTAKE>/i);
    if (fbTag) {
      displayText = raw.replace(fbTag[0], '').trim();
      try {
        const parsed = extractJsonSafe(fbTag[1]);
        if (parsed && parsed.correctSentence) {
          const uSent = String(parsed.userSentence || userText || '').trim();
          const cSent = String(parsed.correctSentence || '').trim();
          if (uSent && cSent && uSent.toLowerCase() !== cSent.toLowerCase()) {
            feedbackCard = {
              userSentence: uSent,
              correctSentence: cSent,
              naturalEn: String(parsed.naturalEn || '').trim(),
              noteMr: String(parsed.explanationMr || parsed.noteMr || '').trim(),
              topic: String(parsed.topic || 'sentence').trim()
            };
            savedMistake = await window.EnglishGuruDB.recordMistake({
              topic: feedbackCard.topic,
              userSentence: feedbackCard.userSentence,
              correctSentence: feedbackCard.correctSentence,
              explanationMr: feedbackCard.noteMr
            });
          }
        }
      } catch (_) {}
    }

    await window.EnglishGuruDB.logDailyActivity({ exercisesDone: 1, xp: 12 });
    return { text: displayText, savedMistake, feedbackCard };
  }

  // ===== 4. WRITING & TRANSLATION STUDIO EVALUATOR =====
  async function evaluateWriting(mode, inputText) {
    const ctx = await buildCompactStudentContext();
    const modeDesc = {
      'mr_to_en': 'Translate this Marathi text into accurate, natural everyday English AND explain key sentence structure in Marathi.',
      'check_en': 'Check this English sentence/paragraph written by an Indian Marathi learner for grammar, Indian-English traps, naturalness, and clarity. Explain every correction in Devanagari Marathi.',
      'email_msg': 'Rewrite this message/email into polite, clear, natural professional English (plus a casual version), with Marathi notes.'
    }[mode] || 'Evaluate and improve this text with Devanagari Marathi explanation.';

    const sys = `You are a precise English-Marathi language evaluator.
${ctx}
Task: ${modeDesc}
Return STRICT JSON ONLY with this exact schema:
{
  "score": 0 to 100 (number; for pure mr_to_en translation set 100),
  "corrected": "Grammatically correct English version",
  "naturalVersion": "How a fluent speaker says it naturally in daily conversation",
  "marathiMeaning": "Clear Marathi meaning",
  "explanationMr": "Concise point-by-point explanation in simple Devanagari Marathi",
  "hasMistake": true or false,
  "mistakeTopic": "tenses|prepositions|articles|collocations|indian_trap|sentence|vocab"
}`;

    const raw = await callLLM({
      systemPrompt: sys,
      messages: [{ role: 'user', content: inputText }],
      temperature: 0.25,
      maxTokens: 700,
      jsonMode: true
    });

    const data = extractJsonSafe(raw);
    if (mode === 'check_en' && data.hasMistake && data.corrected && inputText.trim().toLowerCase() !== String(data.corrected).trim().toLowerCase()) {
      await window.EnglishGuruDB.recordMistake({
        topic: data.mistakeTopic || 'sentence',
        userSentence: inputText.trim(),
        correctSentence: String(data.corrected).trim(),
        explanationMr: String(data.explanationMr || '').slice(0, 320)
      });
    }
    await window.EnglishGuruDB.logDailyActivity({ exercisesDone: 1, xp: 15 });
    return data;
  }

  // ===== 5. GENERATE 5 NEW OXFORD-3000 WORDS (STRICT PRIMARY vs IDIOM SEPARATION!) =====
  async function generateNewVocabBatch(count) {
    const n = Math.max(3, Math.min(8, Number(count) || 5));
    const p = await window.EnglishGuruDB.getProfile();
    const existing = await window.EnglishGuruDB.getAllVocab();
    const skipList = existing.slice(-60).map((w) => w.word).join(', ');

    const sys = `Generate ${n} high-frequency practical English words (Oxford 3000 style, CEFR level ${p.level || 'A2'}) for a Marathi learner.
DO NOT repeat any of these words: ${skipList}.

CRITICAL QUALITY RULE:
- "examples" MUST directly match the literal PRIMARY meaning ("meaningMr")! NEVER put an idiom in "examples" when "meaningMr" is the literal meaning.
- If the word ALSO has a very common idiom (like "lend a hand"), put it separately inside the optional "idiom" object; otherwise set "idiom": null.

Return STRICT JSON ONLY as an object:
{
  "words": [
    {
      "word": "english word",
      "ipa": "/.../",
      "marathiPron": "Devanagari pronunciation",
      "pos": "verb/noun/adjective/adverb/phrasal verb",
      "level": "${p.level || 'A2'}",
      "meaningMr": "Accurate primary Marathi meaning",
      "collocations": ["natural pair 1", "natural pair 2"],
      "derivatives": ["word family form"],
      "memoryHookMr": "Clever, simple Marathi memory trick for the PRIMARY meaning",
      "examples": [
        {"en": "Sentence 1 strictly matching meaningMr.", "mr": "Marathi translation 1."},
        {"en": "Sentence 2 strictly matching meaningMr.", "mr": "Marathi translation 2."}
      ],
      "idiom": null
    }
  ]
}
No fabricated meanings or archaic Sanskritized Marathi.`;

    const raw = await callLLM({
      systemPrompt: sys,
      messages: [{ role: 'user', content: `Generate ${n} useful everyday English words for level ${p.level || 'A2'}.` }],
      temperature: 0.45,
      maxTokens: 1600,
      jsonMode: true
    });

    const parsed = extractJsonSafe(raw);
    const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.words) ? parsed.words : []);
    const added = [];
    for (const item of list) {
      if (item && item.word && item.meaningMr) {
        const saved = await window.EnglishGuruDB.addVocabWord(Object.assign({}, item, { source: 'ai' }));
        if (saved) added.push(saved);
      }
    }
    return added;
  }

  async function generateMistakePracticePrompt(mistake) {
    return `माझ्याकडून "${mistake.userSentence}" अशी चूक झाली होती (योग्य: "${mistake.correctSentence}"). या नियमावर मला मराठीत अगदी सोपं स्पष्टीकरण दे आणि माझ्याकडून सराव करून घेण्यासाठी ३ नवीन मराठी वाक्ये इंग्रजीत करायला दे (उत्तरे आधी देऊ नकोस, मी लिहिल्यावर तपास).`;
  }

  async function testConnection() {
    const reply = await callLLM({
      systemPrompt: 'Reply in 1 short friendly Devanagari Marathi sentence confirming connection works.',
      messages: [{ role: 'user', content: 'नमस्कार, कनेक्शन तपासा.' }],
      temperature: 0.2,
      maxTokens: 80
    });
    return reply;
  }

  window.AIEngine = {
    PROVIDER_MODELS,
    hasApiKey,
    sendVoiceCallTurn,
    evaluateFreeSpeech,
    sendTeacherMessage,
    evaluateWriting,
    generateNewVocabBatch,
    generateMistakePracticePrompt,
    testConnection
  };
})();
