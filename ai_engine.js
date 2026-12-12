/* ============================================================================
   इंग्रजी गुरु (English Guru) — Interchangeable Multi-Provider AI Teacher Engine
   (ai_engine.js)
   - Supports Google Gemini, OpenRouter & OpenAI with identical interface.
   - Minimizes token cost by injecting ONLY compact Student Memory (CEFR level,
     weak topics & top 5 recurring mistakes).
   - Grounds all teaching in Marathi (Devanagari), separates Grammar Correctness
     from Natural Conversational English, and auto-saves detected mistakes.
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
      `Learner Profile: Native Marathi speaker, current CEFR level: ${p.level || 'A1'}.`,
      p.weakTopics && p.weakTopics.length ? `Weak areas: ${p.weakTopics.join(', ')}.` : '',
      topMistakes ? `Recent recurring mistakes to watch for:\n${topMistakes}` : ''
    ].filter(Boolean).join('\n');
  }

  async function callLLM({ systemPrompt, messages, temperature = 0.4, maxTokens = 900, jsonMode = false }) {
    if (!navigator.onLine) {
      throw new Error('ऑनलाईन AI साठी इंटरनेट सुरू करा. (ऑफलाईन धडे व शब्दबँक इंटरनेटशिवाय सुरूच आहेत!)');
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

    // OpenRouter or OpenAI (OpenAI-compatible Chat Completions endpoint)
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

  // ===== 1. AI PERSONAL ENGLISH TEACHER CHAT & ROLEPLAY =====
  async function sendTeacherMessage(userText, recentHistory, roleplayScenario) {
    const ctx = await buildCompactStudentContext();
    let sys = '';

    if (roleplayScenario) {
      sys = `You are acting as ${roleplayScenario.aiRole} for a real-life English speaking roleplay with a Marathi learner.
${ctx}

STRICT RULES:
1. Reply FIRST in natural, short conversational English (1–2 sentences) staying in character, and ask a natural follow-up question to keep the conversation moving.
2. Right below, add a short Marathi hint line: "मराठी अर्थ: ..."
3. If the learner wrote an English sentence with ANY grammar or naturalness mistake, add a brief block:
   "🔧 दुरुस्ती:" showing the exact correction, a more natural spoken alternative, and a 1-line explanation in simple Devanagari Marathi.
4. If there was a clear mistake, append at the very end a single hidden tag:
   <MISTAKE>{"topic":"tenses/prepositions/articles/vocab/sentence","userSentence":"...","correctSentence":"...","explanationMr":"..."}</MISTAKE>
5. Never invent fake rules. Keep replies concise and encouraging.`;
    } else {
      sys = `You are "इंग्रजी गुरु", a friendly, honest, practical personal English teacher for a Marathi-speaking adult learner.
${ctx}

STRICT TEACHING RULES:
1. ALWAYS explain in warm, natural, contemporary Devanagari Marathi (never formal/bookish Sanskritized Marathi). Keep English examples in Latin script.
2. Follow active pedagogy: explain one clear point at a time with 2–3 real-life examples, clearly distinguish Grammar Correctness vs Natural Conversational English, and ALWAYS end by asking the learner to translate or build 1 short sentence to test real understanding.
3. If the learner wrote an English sentence with any mistake, kindly point it out directly, give the grammatically correct sentence + a more natural spoken version, and explain WHY in 1–2 simple Marathi lines.
4. Whenever the learner makes a real English grammar/word mistake, append at the very end a single tag:
   <MISTAKE>{"topic":"tenses/prepositions/articles/modals/collocations/sentence","userSentence":"exact wrong sentence","correctSentence":"corrected sentence","explanationMr":"short Marathi reason"}</MISTAKE>
5. Never invent grammar rules or fake citations. Be concise and scannable.`;
    }

    const msgs = (recentHistory || []).slice(-8).map((m) => ({ role: m.role, content: m.text }));
    msgs.push({ role: 'user', content: userText });

    const raw = await callLLM({ systemPrompt: sys, messages: msgs, temperature: 0.45, maxTokens: 750 });

    // Extract optional <MISTAKE>...</MISTAKE> tag and save cleanly to Shared Student Memory
    let displayText = raw;
    let savedMistake = null;
    const mTag = raw.match(/<MISTAKE>([\s\S]*?)<\/MISTAKE>/i);
    if (mTag) {
      displayText = raw.replace(mTag[0], '').trim();
      try {
        const parsed = extractJsonSafe(mTag[1]);
        if (parsed && parsed.userSentence && parsed.correctSentence) {
          savedMistake = await window.EnglishGuruDB.recordMistake(parsed);
        }
      } catch (_) {}
    }

    await window.EnglishGuruDB.logDailyActivity({ exercisesDone: 1, xp: 12 });
    return { text: displayText, savedMistake };
  }

  // ===== 2. WRITING & TRANSLATION STUDIO EVALUATOR =====
  async function evaluateWriting(mode, inputText) {
    const ctx = await buildCompactStudentContext();
    const modeDesc = {
      'mr_to_en': 'Translate this Marathi text into accurate, natural everyday English AND explain key sentence structure in Marathi.',
      'check_en': 'Check this English sentence/paragraph written by the learner for grammar, naturalness, and clarity. Explain every correction in Devanagari Marathi.',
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
  "mistakeTopic": "tenses|prepositions|articles|collocations|sentence|vocab"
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

  // ===== 3. GENERATE 5 NEW OXFORD-3000 WORDS (SAVED PERMANENTLY OFFLINE!) =====
  async function generateNewVocabBatch(count) {
    const n = Math.max(3, Math.min(8, Number(count) || 5));
    const p = await window.EnglishGuruDB.getProfile();
    const existing = await window.EnglishGuruDB.getAllVocab();
    const skipList = existing.slice(-60).map((w) => w.word).join(', ');

    const sys = `Generate ${n} high-frequency practical English words (Oxford 3000 style, CEFR level ${p.level || 'A2'}) for a Marathi learner.
DO NOT repeat any of these words: ${skipList}.
Return STRICT JSON ONLY as an object:
{
  "words": [
    {
      "word": "english word",
      "ipa": "/.../",
      "marathiPron": "Devanagari pronunciation",
      "pos": "verb/noun/adjective/adverb/phrasal verb",
      "level": "${p.level || 'A2'}",
      "meaningMr": "Accurate contemporary Marathi meaning",
      "collocations": ["natural pair 1", "natural pair 2"],
      "derivatives": ["word family form"],
      "memoryHookMr": "Clever, simple Marathi memory trick",
      "examples": [
        {"en": "Natural daily life English sentence 1.", "mr": "Marathi translation 1."},
        {"en": "Natural daily life English sentence 2.", "mr": "Marathi translation 2."}
      ]
    }
  ]
}
No fabricated meanings or archaic Sanskritized Marathi.`;

    const raw = await callLLM({
      systemPrompt: sys,
      messages: [{ role: 'user', content: `Generate ${n} useful everyday English words for level ${p.level || 'A2'}.` }],
      temperature: 0.5,
      maxTokens: 1500,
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

  // ===== 4. GENERATE TARGETED PRACTICE FROM MISTAKE MEMORY =====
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
    sendTeacherMessage,
    evaluateWriting,
    generateNewVocabBatch,
    generateMistakePracticePrompt,
    testConnection
  };
})();
