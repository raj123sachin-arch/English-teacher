/* ============================================================================
   इंग्रजी गुरु (English Guru v1.1) — Main Application Controller (app.js)
   - Supernova-Style 5-Step Fluency Loop (Pattern -> Jumbles -> Rapid Drills ->
     Guided Voice Call -> Free Speaking + Day 1, 2, 4, 7, 14, 30 SRS!)
   - Bilingual AI Voice Call Mode (English Mic + Marathi Help Mic + Auto-TTS)
   - Strict Primary Meaning vs Idiomatic Meaning Separation on all Word Cards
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

  // Crisp official Lucide SVG icon library (100% offline, zero system emojis)
  const LUCIDE_PATHS = {
    'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    'moon': '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    'flame': '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    'zap': '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    'book-open': '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    'brain': '<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/>',
    'repeat': '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    'phone': '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    'mic': '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
    'pen-line': '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
    'message-circle': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    'bot': '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
    'volume-2': '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
    'volume-x': '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
    'gauge': '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    'sparkles': '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
    'lightbulb': '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    'target': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'x-circle': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    'star': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    'layers': '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    'wrench': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    'headphones': '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    'trash-2': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    'plug': '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    'hard-drive': '<line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/><line x1="10" x2="10.01" y1="16" y2="16"/>',
    'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    'languages': '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    'bookmark': '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    'wifi-off': '<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>',
    'award': '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',
    'coffee': '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
    'shopping-bag': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    'landmark': '<line x1="3" x2="22" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    'store': '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
    'train': '<rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><path d="M8 15h.01"/><path d="M16 15h.01"/>',
    'stethoscope': '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
    'laptop': '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>',
    'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
    'drama': '<path d="M10 11h.01"/><path d="M14 6h.01"/><path d="M18 6h.01"/><path d="M6.5 13.1h.01"/><path d="M22 5c0 9-4 12-6 12s-6-3-6-12c0-2 2-3 6-3s6 1 6 3"/><path d="M17.4 9.9c-.8.8-2 .8-2.8 0"/><path d="M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7"/><path d="M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4"/>',
    'check-square': '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/>',
    'briefcase': '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    'utensils': '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    'play': '<polygon points="6 3 20 12 6 21 6 3"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    'phone-off': '<path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="22" x2="2" y1="2" y2="22"/>',
    'send': '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>'
  };

  function ic(name, cls = 'eg-ic-sm') {
    const p = LUCIDE_PATHS[name] || LUCIDE_PATHS['sparkles'];
    return `<svg class="eg-ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }

  function mapScenarioIcon(rawIcon) {
    const map = {
      '☕': 'coffee', '🛒': 'shopping-bag', '📞': 'phone', '🏦': 'landmark',
      '🌾': 'store', '🚆': 'train', '🩺': 'stethoscope', '💻': 'laptop', '🎙️': 'mic'
    };
    if (LUCIDE_PATHS[rawIcon]) return ic(rawIcon, 'eg-ic-md');
    return ic(map[rawIcon] || 'message-circle', 'eg-ic-md');
  }

  function getScenarioAccent(sc) {
    if (sc && sc.accent) return sc.accent;
    const map = {
      sc_interview: 'indigo', sc_restaurant: 'amber', sc_doctor: 'rose', sc_office: 'emerald',
      sc_daily: 'sky', sc_shop: 'violet', sc_phone: 'indigo', sc_bank: 'sky',
      sc_trade: 'amber', sc_travel: 'emerald', sc_tech: 'violet'
    };
    return map[sc?.id] || 'indigo';
  }

  function getScenarioMeeraRole(sc) {
    if (sc && sc.meeraRoleMr) return sc.meeraRoleMr;
    const map = {
      sc_daily: 'मैत्रिण / शेजारी (Friendly Neighbor)',
      sc_shop: 'स्टोअर सहाय्यक (Store Clerk)',
      sc_phone: 'कस्टमर केअर (Coordinator)',
      sc_bank: 'बँक अधिकारी (Bank Officer)',
      sc_trade: 'घाऊक खरेदीदार (Wholesale Buyer)',
      sc_travel: 'हॉटेल रिसेप्शनिस्ट (Receptionist)',
      sc_doctor: 'डॉक्टर (General Physician)',
      sc_tech: 'सॉफ्टवेअर मित्र (Tech Peer)'
    };
    return map[sc?.id] || 'AI संभाषण भागीदार';
  }

  // ===== UPGRADE 1: MEERA (AI COACH) CIRCULAR HUMAN AVATAR & PULSING WAVEFORM =====
  function meeraAvatarSvg(size = 'md') {
    const cls = `meera-avatar-svg meera-av-${size}`;
    return `<svg class="${cls}" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="mBgG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#312E81"/>
          <stop offset="55%" stop-color="#4F46E5"/>
          <stop offset="100%" stop-color="#7C3AED"/>
        </linearGradient>
        <linearGradient id="mShirtG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#6366F1"/>
          <stop offset="100%" stop-color="#8B5CF6"/>
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="40" fill="url(#mBgG)"/>
      <circle cx="40" cy="30" r="24" fill="#1E1B4B" opacity="0.28"/>
      <!-- Soft dark hair back -->
      <path d="M18 42 C18 20, 26 12, 40 12 C54 12, 62 20, 62 42 L62 56 C62 60, 56 64, 52 62 L28 62 C24 64, 18 60, 18 56 Z" fill="#1E1B2E"/>
      <!-- Shoulders / modern kurti collar -->
      <path d="M14 80 C16 63, 27 57, 40 57 C53 57, 64 63, 66 80 Z" fill="url(#mShirtG)"/>
      <path d="M33 57 L40 65 L47 57" fill="#E0E7FF" opacity="0.9"/>
      <!-- Neck -->
      <rect x="35" y="48" width="10" height="11" rx="5" fill="#E0A986"/>
      <!-- Face -->
      <ellipse cx="40" cy="35" rx="14.5" ry="16.5" fill="#EDBA96"/>
      <!-- Subtle hair front sweep -->
      <path d="M25 32 C26 18, 35 15, 42 15 C51 15, 55 21, 55 32 C51 24, 44 21, 36 22 C30 23, 27 27, 25 32 Z" fill="#1E1B2E"/>
      <!-- Small modern bindi -->
      <circle cx="40" cy="27.5" r="1.2" fill="#A78BFA"/>
      <!-- Friendly expressive eyes -->
      <circle cx="34.5" cy="34.5" r="1.8" fill="#1E1B2E"/>
      <circle cx="45.5" cy="34.5" r="1.8" fill="#1E1B2E"/>
      <circle cx="35.1" cy="33.9" r="0.6" fill="#FFFFFF"/>
      <circle cx="46.1" cy="33.9" r="0.6" fill="#FFFFFF"/>
      <!-- Soft eyebrows -->
      <path d="M31.5 30.8 Q34.5 29.5 37.2 30.8" stroke="#1E1B2E" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <path d="M42.8 30.8 Q45.5 29.5 48.5 30.8" stroke="#1E1B2E" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <!-- Warm cheek blush -->
      <circle cx="30.5" cy="39" r="2.6" fill="#F472B6" opacity="0.22"/>
      <circle cx="49.5" cy="39" r="2.6" fill="#F472B6" opacity="0.22"/>
      <!-- Warm smile -->
      <path d="M35 42 Q40 46.5 45 42" stroke="#9A3412" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  function renderMeeraWaveform() {
    return `<span class="meera-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>`;
  }

  function syncMeeraVoiceStateUI(state) {
    const isSpk = state === 'speaking';
    const isLst = state === 'listening';
    document.querySelectorAll('[data-meera-live="1"]').forEach((el) => {
      el.classList.toggle('is-speaking', isSpk);
      el.classList.toggle('is-listening', isLst);
      const st = el.querySelector('.meera-live-status');
      if (st) {
        st.textContent = isLst
          ? 'तुमचं ऐकत आहे...'
          : (isSpk ? 'मीरा बोलत आहे...' : (el.dataset.idleLabel || 'सज्ज • बोलण्यासाठी माईक दाबा'));
      }
    });
  }

  // ===== UPGRADE 2: REAL-TIME 'MISTAKE VS. CORRECTION' WORD DIFF CARD =====
  function _cleanDiffToken(w) {
    return String(w || '').toLowerCase().replace(/[^a-z0-9']/g, '');
  }

  function buildWordDiffHtml(userSent, correctSent) {
    const uToks = String(userSent || '').trim().split(/\s+/).filter(Boolean);
    const cToks = String(correctSent || '').trim().split(/\s+/).filter(Boolean);
    const cCounts = {};
    for (const ct of cToks) {
      const k = _cleanDiffToken(ct);
      if (k) cCounts[k] = (cCounts[k] || 0) + 1;
    }
    const uCounts = {};
    for (const ut of uToks) {
      const k = _cleanDiffToken(ut);
      if (k) uCounts[k] = (uCounts[k] || 0) + 1;
    }

    const userHtml = uToks.map((ut) => {
      const k = _cleanDiffToken(ut);
      if (k && cCounts[k] > 0) {
        cCounts[k]--;
        return esc(ut);
      }
      return `<mark class="diff-wrong-word">${esc(ut)}</mark>`;
    }).join(' ');

    const rightHtml = cToks.map((ct) => {
      const k = _cleanDiffToken(ct);
      if (k && uCounts[k] > 0) {
        uCounts[k]--;
        return esc(ct);
      }
      return `<span class="diff-right-word">${esc(ct)}</span>`;
    }).join(' ');

    return { userHtml, rightHtml };
  }

  function analyzeOfflineMistake(userText) {
    const s = String(userText || '').trim();
    if (!/[a-zA-Z]{2,}/.test(s)) return null;
    const rules = [
      { re: /\bdidn'?t\s+went\b/i, fix: (m) => s.replace(m[0], "didn't go"), nat: "I didn't go there.", note: "'didn't' नंतर नेहमी क्रियापदाचं मूळ रूप (go) येतं, भूतकाळ (went) नाही." },
      { re: /\bdidn'?t\s+came\b/i, fix: (m) => s.replace(m[0], "didn't come"), nat: "He didn't come today.", note: "'didn't' नंतर 'came' ऐवजी मूळ रूप 'come' वापरा." },
      { re: /\bdidn'?t\s+ate\b/i, fix: (m) => s.replace(m[0], "didn't eat"), nat: "I haven't eaten yet.", note: "'didn't' सोबत 'ate' नाही तर 'eat' येतं." },
      { re: /\bdiscuss\s+about\b/i, fix: (m) => s.replace(m[0], 'discuss'), nat: "Let's discuss this plan.", note: "'discuss' मध्ये 'बद्दल' अर्थ आधीच असतो, त्यामुळे 'about' लावायचं नाही." },
      { re: /\brevert\s+back\b/i, fix: (m) => s.replace(m[0], 'reply'), nat: "I will get back to you soon.", note: "'revert back' ऐवजी 'reply' किंवा 'get back to you' जास्त नैसर्गिक आहे." },
      { re: /\breturn\s+back\b/i, fix: (m) => s.replace(m[0], 'return'), nat: "I'll come back by evening.", note: "'return' म्हणजेच परत येणे — त्यापुढे 'back' वापरू नका." },
      { re: /\bi\s+am\s+knowing\b/i, fix: (m) => s.replace(m[0], 'I know'), nat: "I know about this.", note: "'know' ला '-ing' लागत नाही — नेहमी 'I know' म्हणा." },
      { re: /\bdo\s+a\s+mistake\b/i, fix: (m) => s.replace(m[0], 'make a mistake'), nat: "Everyone makes mistakes while learning.", note: "इंग्रजीत चूक करण्यासाठी 'do' नाही तर 'make a mistake' वापरतात." },
      { re: /\bmore\s+better\b/i, fix: (m) => s.replace(m[0], 'much better'), nat: "This feels much better now.", note: "'better' आधीच तुलनात्मक आहे — त्याआधी 'more' नाही तर 'much' लावा." },
      { re: /\bin\s+night\b/i, fix: (m) => s.replace(m[0], 'at night'), nat: "I read a book at night.", note: "रात्रीसाठी इंग्रजीत 'in night' नाही तर नेहमी 'at night' वापरतात." },
      { re: /\b(he|she|it)\s+don'?t\b/i, fix: (m) => s.replace(m[0], `${m[1]} doesn't`), nat: '', note: "He/She/It सोबत 'don't' नाही तर 'doesn't' वापरतात." },
      { re: /\b(he|she)\s+have\b/i, fix: (m) => s.replace(m[0], `${m[1]} has`), nat: '', note: "He/She सोबत वर्तमानकाळात 'have' ऐवजी 'has' येतं." }
    ];
    for (const r of rules) {
      const m = s.match(r.re);
      if (m) {
        const corrected = r.fix(m);
        if (corrected.toLowerCase() !== s.toLowerCase()) {
          return { userSentence: s, correctSentence: corrected, naturalEn: r.nat || corrected, noteMr: r.note, topic: 'indian_trap' };
        }
      }
    }
    return null;
  }

  function renderMistakeDiffCard(fb) {
    if (!fb || !fb.correctSentence) return '';
    const uSent = String(fb.userSentence || '').trim();
    const cSent = String(fb.correctSentence || '').trim();
    if (!cSent) return '';
    const hasDiff = uSent && uSent.toLowerCase() !== cSent.toLowerCase();
    const diff = hasDiff ? buildWordDiffHtml(uSent, cSent) : { userHtml: esc(uSent), rightHtml: esc(cSent) };
    const nat = fb.naturalEn && fb.naturalEn.trim() && fb.naturalEn.trim().toLowerCase() !== cSent.toLowerCase() ? fb.naturalEn.trim() : '';

    return `
      <div class="diff-fb-card">
        ${hasDiff ? `
          <div class="diff-row diff-row-wrong">
            <div class="diff-lbl"><span class="diff-dot red"></span>तुम्ही म्हणालात</div>
            <div class="diff-text">${diff.userHtml}</div>
          </div>
        ` : ''}
        <div class="diff-row diff-row-right" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(cSent)}'))">
          <div class="diff-lbl"><span class="diff-dot green"></span>योग्य वाक्य <span class="diff-tap-spk">${ic('volume-2', 'eg-ic-xs')}</span></div>
          <div class="diff-text diff-green-txt">${diff.rightHtml}</div>
        </div>
        ${(fb.noteMr || nat) ? `
          <div class="diff-row diff-row-tip">
            <div class="diff-lbl diff-lbl-tip">${ic('lightbulb', 'eg-ic-xs')} मराठीत टीप व नैसर्गिक पर्याय</div>
            ${fb.noteMr ? `<div class="diff-note-mr">${esc(fb.noteMr)}</div>` : ''}
            ${nat ? `
              <div class="diff-nat-pill" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(nat)}'))">
                ${ic('sparkles', 'eg-ic-xs')}
                <span><strong>नैसर्गिक:</strong> ${esc(nat)}</span>
                ${ic('volume-2', 'eg-ic-xs')}
              </div>
            ` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  // ===== UPGRADE 3: SMART 'HINT CHIPS' FOR SPEAKING SUPPORT =====
  function getSmartHintChips(lastAiEn, topicId, activeRoleplay) {
    const q = String(lastAiEn || '').toLowerCase();
    if (/interview|yourself|experience|strength|role|company/.test(q) || activeRoleplay?.id === 'sc_interview') {
      return ["I have experience in...", "My biggest strength is...", "I'm excited about this role because..."];
    }
    if (/menu|order|spicy|restaurant|food|drink|table/.test(q) || activeRoleplay?.id === 'sc_restaurant') {
      return ["Could you recommend a...", "I would like to order...", "Medium spicy, please, and..."];
    }
    if (/troubling|doctor|headache|water|sleep|symptom|medicine|pain/.test(q) || activeRoleplay?.id === 'sc_doctor') {
      return ["I've been feeling...", "It started about two days ago...", "Should I take this medicine..."];
    }
    if (/meeting|update|task|blocker|deadline|project|draft/.test(q) || activeRoleplay?.id === 'sc_office') {
      return ["I've already completed...", "Currently, I'm working on...", "I'll share the final update by..."];
    }
    if (/day|going|morning|today|weekend|evening/.test(q)) {
      return ["My day is going great because...", "I was quite busy with...", "This evening I plan to..."];
    }
    if (/habit|routine|better|daily|health|hobby/.test(q) || topicId === 'daily') {
      return ["One habit that helps me is...", "Every morning I usually...", "It keeps me focused because..."];
    }
    if (/market|rate|stock|quality|ton|dispatch|payment/.test(q) || topicId === 'trade') {
      return ["Today's market rate is...", "The new stock quality is...", "We can dispatch the order by..."];
    }
    if (/help|looking for|price|discount|warranty|return|product/.test(q) || topicId === 'shop') {
      return ["I'm looking for a good...", "Could you tell me the final price...", "Does this come with a warranty?"];
    }
    if (/booking|reservation|room|hotel|station|travel/.test(q) || topicId === 'travel') {
      return ["Yes, I booked a room under...", "Could you check availability for...", "What is the best way to reach..."];
    }
    if (/technology|app|ai|feature|useful|phone/.test(q) || topicId === 'tech') {
      return ["The most useful app for me is...", "I really like it because...", "One feature I'd improve is..."];
    }
    if (/why\b/.test(q)) {
      return ["Mainly because I want to...", "I think the biggest reason is...", "In my experience, it helps when..."];
    }
    if (/how\b/.test(q)) {
      return ["Usually, I handle it by...", "It's going pretty well so far...", "I try to keep it simple by..."];
    }
    return ["I think that...", "In my daily life, I usually...", "Could you give me an example of..."];
  }



  let _curView = 'today';
  let _learnTab = 'fluency';    // 'fluency' | 'grammar' | 'vocab' | 'scenarios'
  let _labTab = 'call';         // 'call' | 'chat' | 'writing' | 'voice'
  let _vocabFilter = 'all';     // 'all' | 'due' | 'A1' | 'A2' | 'B1' | 'B2'
  let _vocabQuery = '';
  let _toastTimer = null;

  // Assessment state
  let _assessIdx = 0;
  let _assessScore = 0;
  let _assessWeak = {};

  // Grammar Lesson state
  let _activeLesson = null;
  let _lessonPhase = 'learn';   // 'learn' | 'quiz' | 'done'
  let _lessonQuizIdx = 0;
  let _lessonCorrect = 0;
  let _lessonFeedback = null;

  // Vocab SRS Flashcards state
  let _srsQueue = [];
  let _srsIdx = 0;
  let _srsFlipped = false;

  // 5-Step Fluency Loop state (Supernova-style)
  let _fm = null;
  let _fmStep = 1;              // 1..5, 6=done
  let _fmJumbleIdx = 0;
  let _fmJumblePicked = [];
  let _fmJumbleFeedback = null;
  let _fmRapidIdx = 0;
  let _fmRapidCorrect = 0;
  let _fmRapidFeedback = null;
  let _fmCallTurns = [];
  let _fmCallBusy = false;
  let _fmOfflineIdx = 0;
  let _fmFreeText = '';
  let _fmFreeReport = null;
  let _fmFreeBusy = false;
  let _fmSavedRec = null;

  // Standalone Voice Call Tutor state
  const VOICE_CALL_TOPICS = [
    { id: 'free',   icon: 'mic', title: 'मोकळ्या गप्पा (Free Talk)', focus: 'Natural everyday spoken English & Indian-English traps', openerEn: "Hi! I'm Meera, your AI English coach. Tell me how your day is going — or tap the Marathi mic anytime if you get stuck!", openerMr: "हाय! मी मीरा, तुमची AI इंग्रजी कोच. आजचा दिवस कसा चाललाय ते इंग्रजीत सांगा — आणि अडलात तर कधीही 'मराठीत विचारा' दाबा!" },
    { id: 'daily',  icon: 'coffee', title: 'रोजचे जीवन व सवयी', focus: 'Daily routines, hobbies, family & health', openerEn: "Good to hear from you! What is one habit that makes your day better?", openerMr: "बोलून छान वाटलं! तुझा दिवस चांगला करणारी एक सवय कोणती आहे?" },
    { id: 'trade',  icon: 'store', title: 'व्यापार व व्यवहार', focus: 'Wholesale rates, quality, negotiation & delivery', openerEn: "Hello! I'm calling to inquire about today's market rates and stock quality. How is the market looking this week?", openerMr: "हॅलो! मी आजचे बाजारभाव आणि मालाच्या दर्जाची चौकशी करायला फोन केलाय. या आठवड्यात बाजार कसा आहे?" },
    { id: 'shop',   icon: 'shopping-bag', title: 'दुकान व कस्टमर केअर', focus: 'Polite requests, prices, warranty & returns', openerEn: "Welcome! How can I help you today? Are you looking for anything specific?", openerMr: "स्वागत आहे! आज मी तुम्हाला कशी मदत करू? तुम्हाला काही खास वस्तू हवी आहे का?" },
    { id: 'travel', icon: 'train', title: 'प्रवास व हॉटेल', focus: 'Directions, check-in, timing & polite questions', openerEn: "Welcome to the front desk! Do you have a booking with us, or would you like to check room availability?", openerMr: "स्वागत आहे! तुमचं आमच्याकडे बुकिंग आहे का, की खोलीची उपलब्धता पाहायची आहे?" },
    { id: 'tech',   icon: 'laptop', title: 'तंत्रज्ञान व एआय', focus: 'Opinions, pros & cons, practical tech ideas', openerEn: "Hey! What technology or app has been most useful to you lately, and why?", openerMr: "हाय! अलीकडे तुला कोणतं तंत्रज्ञान किंवा ॲप सर्वात जास्त उपयोगी वाटलं, आणि का?" }
  ];
  let _vcTopicId = 'free';
  let _vcTurns = [];
  let _vcBusy = false;
  let _vcRoleplay = null;      // Active scenario when Meera roleplays inside Voice Call
  let _vcHints = [];           // Dynamic smart hint chips from Meera

  // Guided 'One-Click Daily Class' state (5 Words -> 1 Grammar Rule -> 2-Min Meera Call)
  let _dcActive = false;
  let _dcStage = 1;            // 1 = 5 Words, 2 = 1 Grammar Rule, 3 = 2-Min Call, 4 = Done
  let _dcWords = [];
  let _dcWordIdx = 0;
  let _dcWordFlipped = false;
  let _dcLesson = null;
  let _dcLessonQuizIdx = -1;   // -1 = reading rule, 0..1 = quick check Qs
  let _dcLessonFb = null;
  let _dcCallTurns = [];
  let _dcCallHints = [];
  let _dcCallBusy = false;
  let _dcCallSec = 120;
  let _dcCallTimer = null;

  // Chat, Writing & Offline Voice Drill state
  let _activeRoleplay = null;
  let _chatBusy = false;
  let _writeMode = 'mr_to_en';
  let _writeInput = '';
  let _writeResult = null;
  let _writeBusy = false;
  let _voiceSubMode = 'speak';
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
  function hideBusy() { $('busy-loader')?.classList.add('hidden'); }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#f4f7fb' : '#090D16');
  }

  function formatChatMarkdown(text) {
    return esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br />');
  }

  function formatDueLabel(rec) {
    if (!rec || !rec.completed) return 'नवीन • ५ पायऱ्या';
    const now = Date.now();
    if (rec.nextDue && rec.nextDue <= now) return `${ic('flame', 'eg-ic-xs')} आज उजळणी बाकी!`;
    const daysLeft = rec.nextDue ? Math.max(1, Math.ceil((rec.nextDue - now) / (24 * 60 * 60 * 1000))) : 1;
    return `${ic('check', 'eg-ic-xs')} पूर्ण • पुढची उजळणी ${daysLeft}d (Day ${rec.intervalDays || 1})`;
  }

  function ensureVoiceCallInit() {
    if (_vcTurns.length > 0) return;
    if (_vcRoleplay) {
      const firstLine = (_vcRoleplay.lines && _vcRoleplay.lines[0]) || { en: "Hello! Let's start our roleplay. How can I help you today?", mr: "नमस्कार! चला संभाषण सुरू करूया. आज मी तुम्हाला कशी मदत करू?" };
      _vcTurns = [{ role: 'ai', en: firstLine.en, mr: firstLine.mr }];
      _vcHints = getSmartHintChips(firstLine.en, _vcTopicId, _vcRoleplay);
      return;
    }
    const t = VOICE_CALL_TOPICS.find((x) => x.id === _vcTopicId) || VOICE_CALL_TOPICS[0];
    _vcTurns = [{ role: 'ai', en: t.openerEn, mr: t.openerMr }];
    _vcHints = getSmartHintChips(t.openerEn, _vcTopicId, null);
  }

  const App = {
    async init() {
      await window.EnglishGuruDB.init();
      const p = window.EnglishGuruDB.getProfileSync();
      applyTheme(p.theme || 'dark');
      this.bindBackupInput();
      if (window.VoiceEngine && typeof window.VoiceEngine.onStateChange === 'function') {
        window.VoiceEngine.onStateChange(syncMeeraVoiceStateUI);
      }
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
          this.toast('बॅकअप यशस्वीरीत्या रिस्टोअर झाला!');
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
    // TAB 1: TODAY (SUPERNOVA 5-STEP FLUENCY + VOCAB + GRAMMAR + SRS)
    // =========================================================================
    async renderToday() {
      const [stats, vocab, lessonMap, fluencyMap, mistakes] = await Promise.all([
        window.EnglishGuruDB.getDashboardStats(),
        window.EnglishGuruDB.getAllVocab(),
        window.EnglishGuruDB.getAllLessonProgress(),
        window.EnglishGuruDB.getAllFluencyProgress(),
        window.EnglishGuruDB.getMistakes(false)
      ]);
      const p = stats.profile;
      const aiReady = window.AIEngine.hasApiKey();

      const subEl = $('today-status-sub');
      if (subEl) subEl.textContent = aiReady ? `ऑफलाईन + AI सज्ज (${p.apiProvider})` : 'ऑफलाईन मोड (AI ऐच्छिक)';
      const lvlEl = $('hdr-level-badge');
      if (lvlEl) lvlEl.textContent = p.level || 'A1';
      const stkEl = $('hdr-streak-badge');
      if (stkEl) stkEl.innerHTML = `${ic('flame', 'eg-ic-xs')}<span>${stats.streak}</span>`;

      const fluencyMods = window.CurriculumData.FLUENCY_MODULES || [];
      const now = Date.now();
      const dueFluency = fluencyMods.find((m) => fluencyMap[m.id]?.nextDue > 0 && fluencyMap[m.id].nextDue <= now);
      const nextFluency = dueFluency || fluencyMods.find((m) => !fluencyMap[m.id]?.completed) || fluencyMods[0];

      const lessons = window.CurriculumData.LESSONS;
      const nextLesson = lessons.find((l) => !lessonMap[l.id]?.completed) || lessons[0];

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
              <button type="button" class="btn btn-primary btn-sm" onclick="EnglishGuruApp.startAssessment()">${ic('target', 'eg-ic-xs')} चाचणी सुरू करा</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.skipAssessment()">नंतर घेईन</button>
            </div>
          </div>
        ` : ''}

        <div class="goal-strip">
          <div class="goal-ring" style="--pct:${goalPct}"><span>${goalPct}%</span></div>
          <div class="goal-meta">
            <div class="goal-title">आजचा सराव: ${stats.today.wordsStudied} शब्द • ${stats.today.exercisesDone} सराव</div>
            <div class="goal-sub"><span class="eg-inline">${ic('zap', 'eg-ic-xs')} ${stats.fluencyCompleted}/${stats.fluencyTotal} फ्लुअन्सी</span> • <span class="eg-inline">${ic('book-open', 'eg-ic-xs')} ${stats.completedLessons}/${stats.totalLessons} ग्रामर</span> • <span class="eg-inline">${ic('star', 'eg-ic-xs')} ${stats.totalXp} XP</span></div>
          </div>
        </div>

        <div class="daily-class-hero">
          <div class="dch-top">
            <div class="dch-avatar-wrap">${meeraAvatarSvg('sm')}</div>
            <div class="dch-copy">
              <div class="dch-kicker">${ic('sparkles', 'eg-ic-xs')} मीरासोबत गाईडेड सेशन</div>
              <div class="dch-title">दैनिक स्मार्ट इंग्रजी क्लास</div>
              <div class="dch-sub">५ नवीन शब्द → १ ग्रामर नियम → २ मिनिटे मीरा कॉल</div>
            </div>
          </div>
          <div class="dch-steps-row">
            <span class="dch-step-pill ${stats.today.wordsStudied >= 5 ? 'done' : ''}">${stats.today.wordsStudied >= 5 ? ic('check', 'eg-ic-xs') : ic('brain', 'eg-ic-xs')} ५ शब्द</span>
            <span class="dch-step-pill ${stats.today.exercisesDone >= 1 ? 'done' : ''}">${stats.today.exercisesDone >= 1 ? ic('check', 'eg-ic-xs') : ic('book-open', 'eg-ic-xs')} ग्रामर</span>
            <span class="dch-step-pill ${(stats.today.speakingDone || 0) >= 1 ? 'done' : ''}">${(stats.today.speakingDone || 0) >= 1 ? ic('check', 'eg-ic-xs') : ic('phone', 'eg-ic-xs')} मीरा कॉल</span>
          </div>
          <button type="button" class="btn btn-primary btn-block dch-cta-btn" onclick="EnglishGuruApp.startDailyClass()">
            ${ic('play', 'eg-ic-sm')}
            <span>आजचा क्लास सुरू करा (१५ मिनिटे)</span>
          </button>
        </div>

        <div class="sec-heading">तुमची आजची प्रगती (पायरीनुसार सराव)</div>

        ${nextFluency ? `
          <div class="task-card fluency-highlight" onclick="EnglishGuruApp.openFluencyModule('${nextFluency.id}')">
            <div class="tc-ic purple">${ic('zap', 'eg-ic-md')}</div>
            <div class="tc-main">
              <div class="tc-title">${dueFluency ? `${ic('repeat', 'eg-ic-xs')} उजळणी बाकी: ` : '१. फ्लुअन्सी लूप: '}${esc(nextFluency.titleMr)}</div>
              <div class="tc-sub">५ पायऱ्या: साचा → शब्द जुळवा → झटपट सराव → व्हॉईस कॉल → मोकळे बोलणे</div>
            </div>
            <div class="tc-go">${ic('chevron-right', 'eg-ic-sm')}</div>
          </div>
        ` : ''}

        <div class="task-card ${stats.today.wordsStudied >= 5 ? 'task-done' : ''}" onclick="EnglishGuruApp.openVocabSession('daily')">
          <div class="tc-ic amber">${ic('brain', 'eg-ic-md')}</div>
          <div class="tc-main">
            <div class="tc-title">२. आजचे ५ नवीन शब्द ${stats.today.wordsStudied >= 5 ? `<span class="done-chip-mini">${ic('check', 'eg-ic-xs')} पूर्ण</span>` : ''}</div>
            <div class="tc-sub">${dailyNewCount > 0 ? `${dailyNewCount} नवीन शब्द उच्चार, जोड्या व ट्रिक्ससह तयार आहेत` : 'सगळे ऑफलाईन शब्द शिकून झाले — AI ने नवीन जोडा!'}</div>
          </div>
          <div class="tc-go">${ic('chevron-right', 'eg-ic-sm')}</div>
        </div>

        <div class="task-card ${stats.today.exercisesDone >= 1 ? 'task-done' : ''}" onclick="EnglishGuruApp.openLesson('${nextLesson.id}')">
          <div class="tc-ic blue">${ic('book-open', 'eg-ic-md')}</div>
          <div class="tc-main">
            <div class="tc-title">३. ग्रामर धडा: ${esc(nextLesson.titleMr)}</div>
            <div class="tc-sub">स्तर ${nextLesson.level} • ${esc(nextLesson.subtitle)}</div>
          </div>
          <div class="tc-go">${ic('chevron-right', 'eg-ic-sm')}</div>
        </div>

        <div class="task-card ${stats.vocabDueCount === 0 ? 'task-done' : ''}" onclick="EnglishGuruApp.openVocabSession('due')">
          <div class="tc-ic teal">${ic('repeat', 'eg-ic-md')}</div>
          <div class="tc-main">
            <div class="tc-title">४. शब्द स्मार्ट उजळणी (SRS Revision) ${stats.vocabDueCount === 0 ? `<span class="done-chip-mini">${ic('check', 'eg-ic-xs')} पूर्ण</span>` : ''}</div>
            <div class="tc-sub">${stats.vocabDueCount > 0 ? `आज ${stats.vocabDueCount} शब्दांची उजळणी बाकी आहे` : 'आजची शब्द उजळणी पूर्ण झाली आहे'}</div>
          </div>
          <div class="tc-go">${ic('chevron-right', 'eg-ic-sm')}</div>
        </div>

        ${mistakes.length > 0 ? `
          <div class="mistake-banner" onclick="EnglishGuruApp.practiceMistakeWithAI('${mistakes[0].id}')">
            <div class="mb-kicker">${ic('alert-triangle', 'eg-ic-xs')} तुमच्या स्मृतीतील ताजी चूक (${mistakes.length} सक्रिय)</div>
            <div class="mb-wrong">${ic('x', 'eg-ic-xs')} ${esc(mistakes[0].userSentence)}</div>
            <div class="mb-right">${ic('check', 'eg-ic-xs')} ${esc(mistakes[0].correctSentence)}</div>
            <div class="mb-act">यावर AI शिक्षकाकडून सराव घ्या ${ic('arrow-right', 'eg-ic-xs')}</div>
          </div>
        ` : ''}

        <div class="sec-heading">झटपट सराव</div>
        <div class="quick-grid">
          <button type="button" class="quick-tile" onclick="EnglishGuruApp.goLab('call')">
            <span class="qt-ic qt-indigo">${ic('phone', 'eg-ic-md')}</span>
            <span class="qt-lbl">व्हॉईस कॉल ट्यूटर</span>
            <span class="qt-sub">इंग्रजी + मराठी मदत</span>
          </button>
          <button type="button" class="quick-tile" onclick="EnglishGuruApp.goLab('voice')">
            <span class="qt-ic qt-emerald">${ic('mic', 'eg-ic-md')}</span>
            <span class="qt-lbl">बोलणे व ऐकणे</span>
            <span class="qt-sub">१००% ऑफलाईन</span>
          </button>
          <button type="button" class="quick-tile" onclick="EnglishGuruApp.goLab('writing')">
            <span class="qt-ic qt-amber">${ic('pen-line', 'eg-ic-md')}</span>
            <span class="qt-lbl">वाक्य व अनुवाद तपासा</span>
            <span class="qt-sub">मराठी ↔ इंग्रजी</span>
          </button>
          <button type="button" class="quick-tile" onclick="EnglishGuruApp.goLearn('scenarios')">
            <span class="qt-ic qt-violet">${ic('message-circle', 'eg-ic-md')}</span>
            <span class="qt-lbl">रोजचे प्रसंग संवाद</span>
            <span class="qt-sub">११ प्रॅक्टिकल प्रसंग</span>
          </button>
        </div>
      `;
    },

    goLab(tab) { _labTab = tab; this.showView('lab'); },
    goLearn(tab) { _learnTab = tab; this.showView('learn'); },
    async skipAssessment() {
      await window.EnglishGuruDB.saveProfile({ assessmentDone: true });
      this.renderToday();
    },

    // =========================================================================
    // 12-QUESTION CEFR PLACEMENT ASSESSMENT
    // =========================================================================
    startAssessment() {
      _assessIdx = 0; _assessScore = 0; _assessWeak = {};
      this.renderAssessmentStep();
    },

    renderAssessmentStep() {
      const qs = window.CurriculumData.ASSESSMENT_QUESTIONS;
      if (_assessIdx >= qs.length) { this.finishAssessment(); return; }
      const q = qs[_assessIdx];
      this.openModal(`पातळी चाचणी (${_assessIdx + 1}/${qs.length}) • ${q.level}`, `
        <div class="prog-track"><div class="prog-fill" style="width:${Math.round((_assessIdx / qs.length) * 100)}%"></div></div>
        <div class="quiz-prompt">${esc(q.promptMr)}</div>
        <div class="quiz-opts">
          ${q.options.map((opt, idx) => `<button type="button" class="quiz-opt-btn" onclick="EnglishGuruApp.answerAssessment(${idx})">${esc(opt)}</button>`).join('')}
        </div>
      `);
    },

    answerAssessment(chosenIdx) {
      const q = window.CurriculumData.ASSESSMENT_QUESTIONS[_assessIdx];
      if (chosenIdx === q.answer) _assessScore++;
      else _assessWeak[q.topic] = (_assessWeak[q.topic] || 0) + 1;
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
      await window.EnglishGuruDB.saveProfile({ level, assessmentDone: true, assessmentScore: pct, weakTopics });
      await window.EnglishGuruDB.logDailyActivity({ exercisesDone: total, xp: 40 });

      this.openModal('तुमचा चाचणी निकाल', `
        <div class="result-hero">
          <div class="rh-badge">${level}</div>
          <div class="rh-score">${_assessScore} / ${total} बरोबर (${pct}%)</div>
          <div class="rh-sub">तुमची सध्याची CEFR पातळी <strong>${level}</strong> सेट केली आहे.</div>
          ${weakTopics.length ? `<div class="rh-weak">लक्ष देण्याचे विषय: <strong>${esc(weakTopics.join(', '))}</strong></div>` : '<div class="rh-weak">उत्कृष्ट पाया! आता बोलण्याच्या प्रवाहावर भर देऊया.</div>'}
          <button type="button" class="btn btn-primary btn-block" style="margin-top:16px" onclick="EnglishGuruApp.closeModal();EnglishGuruApp.renderToday()">अभ्यास सुरू करा ▶</button>
        </div>
      `);
    },

    // =========================================================================
    // TAB 2: LEARN (FLUENCY 5-STEP | GRAMMAR | VOCAB + SRS | SCENARIOS)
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

      if (_learnTab === 'fluency') {
        const fMap = await window.EnglishGuruDB.getAllFluencyProgress();
        const mods = window.CurriculumData.FLUENCY_MODULES || [];
        const now = Date.now();
        body.innerHTML = `
          <div class="info-note"><strong class="eg-inline">${ic('zap', 'eg-ic-xs')} ५-पायऱ्यांचा फ्लुअन्सी लूप:</strong> नियम न रटता साचा → शब्द जुळवा → झटपट भाषांतर → व्हॉईस कॉल → मोकळे बोलणे! प्रत्येक पूर्ण मॉड्यूलची उजळणी <strong>Day 1, 2, 4, 7, 14, 30</strong> वर आपोआप येते.</div>
          <div class="stack-list">
            ${mods.map((m) => {
              const pr = fMap[m.id];
              const done = Boolean(pr && pr.completed);
              const due = Boolean(pr && pr.nextDue > 0 && pr.nextDue <= now);
              return `
                <div class="lesson-card ${done ? 'done' : ''} ${due ? 'due' : ''}" onclick="EnglishGuruApp.openFluencyModule('${m.id}')">
                  <div class="lc-top">
                    <span class="lvl-tag lvl-${m.level}">${m.level}</span>
                    <span class="${due ? 'due-tag' : (done ? 'done-tag' : 'prog-tag')}">${formatDueLabel(pr)}</span>
                  </div>
                  <div class="lc-title">${esc(m.titleMr)}</div>
                  <div class="lc-pattern">${esc(m.patternEn)}</div>
                </div>
              `;
            }).join('')}
          </div>
        `;
        return;
      }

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
                    ${done ? `<span class="done-tag">${ic('check', 'eg-ic-xs')} पूर्ण (${pr.bestScore}%)</span>` : (pr ? `<span class="prog-tag">सर्वोत्तम ${pr.bestScore}%</span>` : '<span class="prog-tag">नवीन</span>')}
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
              <button type="button" class="btn btn-primary btn-sm" onclick="EnglishGuruApp.openVocabSession('due')">${ic('layers', 'eg-ic-xs')} उजळणी (${dueCount})</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.generateAiVocab()">${ic('sparkles', 'eg-ic-xs')} AI +५ शब्द</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.openAddWordModal()">${ic('plus', 'eg-ic-xs')} स्वतः जोडा</button>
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
                      ${w.idiom ? '<span class="idiom-pill">+ वाक्प्रचार</span>' : ''}
                      ${w.srs && w.srs.mastered ? `<span class="master-dot" title="पक्का झालेला शब्द">${ic('star', 'eg-ic-xs')}</span>` : ''}
                    </div>
                    <div class="vc-pron">${esc(w.marathiPron || '')} ${w.ipa ? `<span class="ipa">${esc(w.ipa)}</span>` : ''}</div>
                  </div>
                  <div class="vc-acts" onclick="event.stopPropagation()">
                    <button type="button" class="icon-btn sm" title="सामान्य उच्चार" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'))">${ic('volume-2', 'eg-ic-sm')}</button>
                    <button type="button" class="icon-btn sm" title="हळू उच्चार" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'), {slow:true})">${ic('gauge', 'eg-ic-sm')}</button>
                  </div>
                </div>
                <div class="vc-meaning">${esc(w.meaningMr)}</div>
                ${w.idiom ? `<div class="vc-idiom-hint">${ic('sparkles', 'eg-ic-xs')} वाक्प्रचार: <strong>${esc(w.idiom.phrase)}</strong> = ${esc(w.idiom.meaningMr)}</div>` : ''}
                ${w.collocations && w.collocations.length ? `<div class="vc-colloc">जोड्या: ${w.collocations.map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
              </div>
            `).join('')}
          </div>
        `;
        return;
      }

      const scenarios = window.CurriculumData.SCENARIOS;
      body.innerHTML = `
        <div class="info-note">कोणत्याही प्रसंगात <strong>Meera (AI Coach)</strong> थेट त्या पात्राची भूमिका निभावेल — ऑफलाईन संवाद ऐका किंवा थेट लाईव्ह व्हॉईस कॉल Roleplay सुरू करा.</div>
        <div class="rp-cards-grid">
          ${scenarios.map((sc) => {
            const acc = getScenarioAccent(sc);
            const roleMr = getScenarioMeeraRole(sc);
            return `
              <div class="rp-visual-card rp-acc-${acc}">
                <div class="rp-vc-head">
                  <div class="rp-vc-ic rp-ic-${acc}">${mapScenarioIcon(sc.icon)}</div>
                  <span class="lvl-tag lvl-${sc.level}">${sc.level}</span>
                </div>
                <div class="rp-vc-title">${esc(sc.titleMr)}</div>
                <div class="rp-vc-desc">${esc(sc.descMr)}</div>
                <div class="rp-vc-role">
                  ${meeraAvatarSvg('xs')}
                  <span>मीरा: <strong>${esc(roleMr)}</strong></span>
                </div>
                <div class="rp-vc-acts">
                  <button type="button" class="btn btn-secondary btn-xs" style="flex:1" onclick="EnglishGuruApp.openScenarioModal('${sc.id}')">${ic('volume-2', 'eg-ic-xs')} संवाद ऐका</button>
                  <button type="button" class="btn btn-primary btn-xs" style="flex:1.25" onclick="EnglishGuruApp.startVoiceRoleplay('${sc.id}')">${ic('phone', 'eg-ic-xs')} मीरा Roleplay</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    },

    setVocabFilter(f) { _vocabFilter = f; this.renderLearn(); },
    onVocabSearch(val) { _vocabQuery = val || ''; this.renderLearn(); },

    // =========================================================================
    // SUPERNOVA-STYLE 5-STEP FLUENCY LOOP MODAL
    // =========================================================================
    openFluencyModule(moduleId) {
      const m = (window.CurriculumData.FLUENCY_MODULES || []).find((x) => x.id === moduleId);
      if (!m) return;
      _fm = m;
      _fmStep = 1;
      _fmJumbleIdx = 0;
      _fmJumblePicked = [];
      _fmJumbleFeedback = null;
      _fmRapidIdx = 0;
      _fmRapidCorrect = 0;
      _fmRapidFeedback = null;
      _fmCallTurns = [{ role: 'ai', en: m.voiceCallPrompt.aiOpenerEn, mr: m.voiceCallPrompt.aiOpenerMr }];
      _fmCallBusy = false;
      _fmOfflineIdx = 0;
      _fmFreeText = '';
      _fmFreeReport = null;
      _fmFreeBusy = false;
      _fmSavedRec = null;
      this.renderFluencyModal();
    },

    goFluencyStep(step) {
      _fmStep = step;
      this.renderFluencyModal();
      if (step === 4 && _fm && _fmCallTurns.length === 1) {
        const p = window.EnglishGuruDB.getProfileSync();
        if (p.autoSpeakCall !== false) window.VoiceEngine.speak(_fmCallTurns[0].en);
      }
    },

    renderFluencyModal() {
      const m = _fm;
      if (!m) return;

      const stepLabels = ['१. साचा', '२. जुळवा', '३. झटपट', '४. कॉल', '५. बोला'];
      const stepperHtml = _fmStep <= 5 ? `
        <div class="stepper-bar">
          ${stepLabels.map((lbl, idx) => {
            const sn = idx + 1;
            const cls = sn === _fmStep ? 'active' : (sn < _fmStep ? 'done' : '');
            return `<button type="button" class="step-pill ${cls}" onclick="EnglishGuruApp.goFluencyStep(${sn})">${lbl}</button>`;
          }).join('')}
        </div>
      ` : '';

      // STEP 1: PATTERN FIRST + INDIAN-ENGLISH TRAP
      if (_fmStep === 1) {
        this.openModal(m.titleMr, `
          ${stepperHtml}
          <div class="formula-box">
            <div class="l-sec-lbl">पायरी १ • मुख्य वाक्यरचना साचा (Pattern First)</div>
            <pre class="formula-pre">${esc(m.patternEn)}</pre>
          </div>
          <div class="l-box">
            <div class="l-text">${esc(m.patternExplainMr)}</div>
          </div>

          <div class="trap-box">
            <div class="trap-hdr">${ic('alert-triangle', 'eg-ic-xs')} भारतीय इंग्रजीतील सामान्य चूक टाळा!</div>
            <div class="mb-wrong">${ic('x', 'eg-ic-xs')} ${esc(m.indianTrap.wrongEn)}</div>
            <div class="mb-right" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(m.indianTrap.rightEn)}'))">${ic('check', 'eg-ic-xs')} ${ic('volume-2', 'eg-ic-xs')} ${esc(m.indianTrap.rightEn)}</div>
            <div class="trap-why">${esc(m.indianTrap.whyMr)}</div>
          </div>

          <div class="l-box">
            <div class="l-sec-lbl">ऐका आणि लक्षात ठेवा (टॅप करा)</div>
            ${m.step1Examples.map((ex) => `
              <div class="ex-row" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(ex.en)}'))">
                <div class="ex-en">${ic('volume-2', 'eg-ic-xs')} ${esc(ex.en)}</div>
                <div class="ex-mr">${esc(ex.mr)}</div>
              </div>
            `).join('')}
          </div>

          <button type="button" class="btn btn-primary btn-block" onclick="EnglishGuruApp.goFluencyStep(2)">पुढे: शब्द जुळवा (Step 2) ${ic('chevron-right', 'eg-ic-xs')}</button>
        `);
        return;
      }

      // STEP 2: WORD JUMBLES
      if (_fmStep === 2) {
        const j = m.jumbles[_fmJumbleIdx];
        const builtSentence = _fmJumblePicked.map((wi) => j.words[wi]).join(' ');
        this.openModal(`पायरी २: शब्द जुळवा (${_fmJumbleIdx + 1}/${m.jumbles.length})`, `
          ${stepperHtml}
          <div class="quiz-prompt">${esc(j.mr)}</div>
          <div class="set-sub" style="margin-bottom:10px">खालील विखुरलेले शब्द योग्य क्रमाने टॅप करून इंग्रजी वाक्य बनवा:</div>

          <div class="jumble-slot">
            ${_fmJumblePicked.length === 0 ? '<span class="sub-muted">शब्द इथे जोडले जातील...</span>' : _fmJumblePicked.map((wi, pos) => `
              <button type="button" class="jchip picked" ${_fmJumbleFeedback ? 'disabled' : ''} onclick="EnglishGuruApp.removeJumbleWord(${pos})">${esc(j.words[wi])}</button>
            `).join('')}
          </div>

          <div class="jumble-bank">
            ${j.words.map((w, wi) => {
              const used = _fmJumblePicked.includes(wi);
              return `<button type="button" class="jchip ${used ? 'used' : ''}" ${used || _fmJumbleFeedback ? 'disabled' : ''} onclick="EnglishGuruApp.pickJumbleWord(${wi})">${esc(w)}</button>`;
            }).join('')}
          </div>

          ${!_fmJumbleFeedback ? `
            <div style="display:flex;gap:8px;margin-top:14px">
              <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.resetJumble()">${ic('rotate-ccw', 'eg-ic-xs')} पुन्हा</button>
              <button type="button" class="btn btn-primary" style="flex:1" ${_fmJumblePicked.length < j.words.length ? 'disabled' : ''} onclick="EnglishGuruApp.checkJumble()">वाक्य तपासा</button>
            </div>
          ` : `
            <div class="fb-card ${_fmJumbleFeedback.ok ? 'ok' : 'err'}">
              <div class="fb-title">${_fmJumbleFeedback.ok ? `${ic('check-circle', 'eg-ic-xs')} एकदम बरोबर!` : `${ic('x-circle', 'eg-ic-xs')} क्रम थोडा चुकला`}</div>
              <div class="fb-ans" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(_fmJumbleFeedback.answerEn)}'))">${ic('volume-2', 'eg-ic-xs')} <strong>${esc(_fmJumbleFeedback.answerEn)}</strong></div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:12px" onclick="EnglishGuruApp.nextJumble()">${_fmJumbleIdx + 1 < m.jumbles.length ? 'पुढचे वाक्य' : 'पुढे: झटपट भाषांतर (Step 3)'}</button>
            </div>
          `}
        `);
        return;
      }

      // STEP 3: RAPID TRANSLATION DRILLS (SPEAK OR TYPE)
      if (_fmStep === 3) {
        const d = m.rapidDrills[_fmRapidIdx];
        this.openModal(`पायरी ३: झटपट सराव (${_fmRapidIdx + 1}/${m.rapidDrills.length})`, `
          ${stepperHtml}
          <div class="prog-track"><div class="prog-fill" style="width:${Math.round((_fmRapidIdx / m.rapidDrills.length) * 100)}%"></div></div>
          <div class="rapid-card">
            <div class="wd-lbl">पटकन इंग्रजीत बोला किंवा लिहा:</div>
            <div class="quiz-prompt" style="margin-bottom:0">${esc(d.mr)}</div>
          </div>

          <div class="field" style="margin-top:12px">
            <textarea id="fm-rapid-input" class="textarea" rows="2" placeholder="माईक दाबून थेट बोला किंवा इथे इंग्रजीत लिहा..." ${_fmRapidFeedback ? 'disabled' : ''}>${esc(_fmRapidFeedback ? _fmRapidFeedback.userText : '')}</textarea>
          </div>

          ${!_fmRapidFeedback ? `
            <div style="display:flex;gap:8px">
              <button type="button" class="btn btn-secondary" onclick="EnglishGuruApp.dictateIntoField('fm-rapid-input')">${ic('mic', 'eg-ic-xs')} बोला</button>
              <button type="button" class="btn btn-primary" style="flex:1" onclick="EnglishGuruApp.checkRapidDrill()">तपासा ${ic('chevron-right', 'eg-ic-xs')}</button>
            </div>
          ` : `
            <div class="fb-card ${_fmRapidFeedback.ok ? 'ok' : 'err'}">
              <div class="fb-title">${_fmRapidFeedback.ok ? `${ic('check-circle', 'eg-ic-xs')} शाब्बास! अचूक वाक्य!` : `${ic('x-circle', 'eg-ic-xs')} अजून थोडी सुधारणा हवी`}</div>
              <div class="fb-ans" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(_fmRapidFeedback.sampleEn)}'))">${ic('volume-2', 'eg-ic-xs')} योग्य: <strong>${esc(_fmRapidFeedback.sampleEn)}</strong></div>
              <div class="fb-exp">${ic('lightbulb', 'eg-ic-xs')} ${esc(_fmRapidFeedback.tipMr)}</div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:12px" onclick="EnglishGuruApp.nextRapidDrill()">${_fmRapidIdx + 1 < m.rapidDrills.length ? 'पुढचे वाक्य' : 'पुढे: व्हॉईस कॉल संवाद (Step 4)'}</button>
            </div>
          `}
        `);
        return;
      }

      // STEP 4: GUIDED VOICE CALL (ONLINE AI BILINGUAL OR OFFLINE 3-TURN CALL)
      if (_fmStep === 4) {
        const onlineAI = window.AIEngine.hasApiKey() && navigator.onLine;
        const userTurnsCount = _fmCallTurns.filter((t) => t.role === 'user').length;
        const offlineHint = !onlineAI && m.offlineCallTurns[_fmOfflineIdx] ? m.offlineCallTurns[_fmOfflineIdx].hintEn : '';

        this.openModal('पायरी ४: गाईडेड व्हॉईस कॉल', `
          ${stepperHtml}
          <div class="call-goal-strip">
            <div class="eg-inline">${ic('target', 'eg-ic-xs')} <strong>ध्येय:</strong> ${esc(m.voiceCallPrompt.goalMr)}</div>
            <div class="sub-muted">${onlineAI ? `${ic('bot', 'eg-ic-xs')} ऑनलाईन द्विभाषिक AI कोच सक्रिय` : `${ic('wifi-off', 'eg-ic-xs')} ऑफलाईन गाईडेड कॉल मोड सक्रिय`}</div>
          </div>

          <div class="call-feed" id="fm-call-feed">
            ${_fmCallTurns.map((t) => `
              <div class="call-turn ${t.role}">
                ${t.role === 'ai' ? `
                  <div class="ct-en" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(t.en)}'))">${ic('volume-2', 'eg-ic-xs')} ${esc(t.en)}</div>
                  ${t.mr ? `<div class="ct-mr">${esc(t.mr)}</div>` : ''}
                  ${t.correctionEn ? `
                    <div class="ct-fix">
                      <div class="eg-inline">${ic('wrench', 'eg-ic-xs')} <strong>दुरुस्ती:</strong> ${esc(t.correctionEn)}</div>
                      ${t.naturalEn && t.naturalEn !== t.correctionEn ? `<div class="eg-inline">${ic('sparkles', 'eg-ic-xs')} <strong>नैसर्गिक:</strong> ${esc(t.naturalEn)}</div>` : ''}
                      ${t.noteMr ? `<div class="ct-note">${esc(t.noteMr)}</div>` : ''}
                    </div>
                  ` : (t.naturalEn ? `<div class="ct-fix"><div class="eg-inline">${ic('sparkles', 'eg-ic-xs')} <strong>इंग्रजी पर्याय:</strong> ${esc(t.naturalEn)}</div>${t.noteMr ? `<div class="ct-note">${esc(t.noteMr)}</div>` : ''}</div>` : '')}
                ` : `
                  <div class="ct-user-txt">${esc(t.text)}</div>
                `}
              </div>
            `).join('')}
            ${_fmCallBusy ? '<div class="call-turn ai"><div class="ct-mr">कोच उत्तर तयार करत आहे...</div></div>' : ''}
          </div>

          ${offlineHint ? `<div class="wd-hook" style="margin-top:8px">${ic('lightbulb', 'eg-ic-xs')} <strong>ऑफलाईन मदतीचे वाक्य:</strong> ${esc(offlineHint)}</div>` : ''}

          <div class="bilingual-mic-row">
            <button type="button" class="btn btn-primary" style="flex:1.4" ${_fmCallBusy ? 'disabled' : ''} onclick="EnglishGuruApp.speakInFluencyCall('en')">${ic('mic', 'eg-ic-xs')} इंग्रजीत बोला</button>
            <button type="button" class="btn btn-secondary" style="flex:1" ${_fmCallBusy ? 'disabled' : ''} onclick="EnglishGuruApp.speakInFluencyCall('mr')">${ic('languages', 'eg-ic-xs')} मराठीत मदत</button>
          </div>
          <div style="display:flex;gap:6px;margin-top:8px">
            <input id="fm-call-text" type="text" class="input" placeholder="किंवा इथे टाईप करून पाठवा..." onkeydown="if(event.key==='Enter')EnglishGuruApp.sendFluencyCallText()" />
            <button type="button" class="btn btn-secondary btn-sm" ${_fmCallBusy ? 'disabled' : ''} onclick="EnglishGuruApp.sendFluencyCallText()">पाठवा</button>
          </div>

          <button type="button" class="btn ${userTurnsCount >= 2 ? 'btn-primary' : 'btn-secondary'} btn-block" style="margin-top:12px" onclick="EnglishGuruApp.goFluencyStep(5)">पुढे: मोकळे बोलणे (Step 5) ${ic('chevron-right', 'eg-ic-xs')}</button>
        `);
        const cf = $('fm-call-feed');
        if (cf) cf.scrollTop = cf.scrollHeight;
        return;
      }

      // STEP 5: FREE SPEAKING + AI / OFFLINE REPORT + DAY 1/2/4/7/14/30 SCHEDULE
      if (_fmStep === 5) {
        const wordCount = (_fmFreeText.trim().split(/\s+/).filter(Boolean)).length;
        const onlineAI = window.AIEngine.hasApiKey() && navigator.onLine;
        this.openModal('पायरी ५: मोकळे बोलणे', `
          ${stepperHtml}
          <div class="card-box">
            <div class="wd-lbl">तुमचा विषय:</div>
            <div class="quiz-prompt" style="margin-bottom:8px">${esc(m.freeSpeakTopic.promptMr)}</div>
            <div class="sub-muted">सुरुवातीसाठी आधार: <strong>"${esc(m.freeSpeakTopic.starterEn)}"</strong></div>
          </div>

          <div class="field">
            <label>तुम्ही बोललेले / लिहिलेले वाक्य (${wordCount} शब्द):</label>
            <textarea id="fm-free-text" class="textarea" rows="4" placeholder="खालील 'माईकने बोला' बटण दाबून ३–५ इंग्रजी वाक्ये सलग बोला..." oninput="EnglishGuruApp.onFreeTextChange(this.value)">${esc(_fmFreeText)}</textarea>
          </div>

          <div style="display:flex;gap:8px;margin-bottom:12px">
            <button type="button" class="btn btn-primary" style="flex:1" onclick="EnglishGuruApp.dictateFreeSpeech()">${ic('mic', 'eg-ic-xs')} माईकने बोला (जोडा)</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.clearFreeSpeech()">साफ</button>
          </div>

          <div class="l-box">
            <div class="l-sec-lbl">स्वतः तपासा (Checklist)</div>
            ${m.freeSpeakTopic.checklistMr.map((c) => `<div class="chk-row">${ic('check-square', 'eg-ic-xs')} ${esc(c)}</div>`).join('')}
          </div>

          ${onlineAI ? `
            <button type="button" class="btn btn-secondary btn-block" style="margin-bottom:10px" ${_fmFreeBusy ? 'disabled' : ''} onclick="EnglishGuruApp.runFreeSpeechAiReport()">${_fmFreeBusy ? 'AI रिपोर्ट तयार करत आहे...' : `${ic('sparkles', 'eg-ic-xs')} AI कोचिंग रिपोर्ट मिळवा`}</button>
          ` : ''}

          ${_fmFreeReport ? `
            <div class="card-box result-card">
              <div class="kpi-grid" style="margin-bottom:10px">
                <div class="kpi-card"><div class="kpi-val">${_fmFreeReport.fluencyScore || 0}%</div><div class="kpi-lbl">बोलण्याचा ओघ</div></div>
                <div class="kpi-card"><div class="kpi-val">${_fmFreeReport.grammarScore || 0}%</div><div class="kpi-lbl">व्याकरण अचूकता</div></div>
              </div>
              ${_fmFreeReport.praiseMr ? `<div class="wr-mr" style="color:var(--ok)">${ic('award', 'eg-ic-xs')} ${esc(_fmFreeReport.praiseMr)}</div>` : ''}
              ${_fmFreeReport.naturalVersion ? `<div class="wr-block" style="margin-top:8px"><div class="wd-lbl">${ic('sparkles', 'eg-ic-xs')} नैसर्गिक आवृत्ती (ऐकण्यासाठी टॅप करा)</div><div class="wr-en nat" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(_fmFreeReport.naturalVersion)}'))">${ic('volume-2', 'eg-ic-xs')} ${esc(_fmFreeReport.naturalVersion)}</div></div>` : ''}
              ${Array.isArray(_fmFreeReport.indianEnglishFixesMr) && _fmFreeReport.indianEnglishFixesMr.length ? `<div class="wr-exp"><strong>सुधारणा:</strong><br/>${_fmFreeReport.indianEnglishFixesMr.map((x) => '• ' + esc(x)).join('<br/>')}</div>` : ''}
              ${_fmFreeReport.nextTipMr ? `<div class="wr-mr">${ic('lightbulb', 'eg-ic-xs')} ${esc(_fmFreeReport.nextTipMr)}</div>` : ''}
            </div>
          ` : ''}

          <button type="button" class="btn btn-primary btn-block" onclick="EnglishGuruApp.completeFluencyModule()">${ic('check', 'eg-ic-xs')} फ्लुअन्सी लूप पूर्ण करा व उजळणी शेड्यूल करा</button>
        `);
        return;
      }

      // STEP 6: DONE + DAY 1, 2, 4, 7, 14, 30 SCHEDULE CONFIRMATION
      const nextDays = _fmSavedRec?.intervalDays || 1;
      const stage = _fmSavedRec?.srsStage || 1;
      const schedulePills = window.EnglishGuruDB.FLUENCY_INTERVALS.map((d, idx) =>
        `<span class="srs-day-pill ${idx < stage ? 'done' : (idx === stage ? 'next' : '')}">Day ${d}</span>`
      ).join('');
      this.openModal('फ्लुअन्सी लूप पूर्ण!', `
        <div class="result-hero">
          <div class="rh-badge">+45</div>
          <div class="rh-score">${esc(m.titleMr)}</div>
          <div class="rh-sub">शाब्बास! ५ पायऱ्यांचा सराव पूर्ण झाला. हा साचा कायम पक्का होण्यासाठी पुढची उजळणी <strong>${nextDays} दिवसांनी</strong> आपोआप 'आज' टॅबवर येईल.</div>
          <div class="srs-days-row">${schedulePills}</div>
          <button type="button" class="btn btn-primary btn-block" style="margin-top:16px" onclick="EnglishGuruApp.closeModal();EnglishGuruApp.renderCurrentView()">छान! पुढे चला</button>
        </div>
      `);
    },

    pickJumbleWord(wi) {
      if (_fmJumbleFeedback || _fmJumblePicked.includes(wi)) return;
      _fmJumblePicked.push(wi);
      this.renderFluencyModal();
    },
    removeJumbleWord(pos) {
      if (_fmJumbleFeedback) return;
      _fmJumblePicked.splice(pos, 1);
      this.renderFluencyModal();
    },
    resetJumble() {
      _fmJumblePicked = [];
      _fmJumbleFeedback = null;
      this.renderFluencyModal();
    },
    checkJumble() {
      const j = _fm.jumbles[_fmJumbleIdx];
      const built = _fmJumblePicked.map((wi) => j.words[wi]).join(' ');
      const ok = window.VoiceEngine.normalizeText(built) === window.VoiceEngine.normalizeText(j.answerEn);
      _fmJumbleFeedback = { ok, answerEn: j.answerEn };
      window.VoiceEngine.speak(j.answerEn);
      this.renderFluencyModal();
    },
    nextJumble() {
      _fmJumbleFeedback = null;
      _fmJumblePicked = [];
      _fmJumbleIdx++;
      if (_fmJumbleIdx >= _fm.jumbles.length) {
        _fmJumbleIdx = 0;
        this.goFluencyStep(3);
      } else {
        this.renderFluencyModal();
      }
    },

    async checkRapidDrill() {
      const d = _fm.rapidDrills[_fmRapidIdx];
      const raw = ($('fm-rapid-input')?.value || '').trim();
      if (!raw) return this.toast('कृपया आधी इंग्रजीत बोला किंवा लिहा.');
      const norm = window.VoiceEngine.normalizeText(raw);
      const exactOk = d.accepted.some((a) => window.VoiceEngine.normalizeText(a) === norm);
      const bestMatch = Math.max(...d.accepted.map((a) => window.VoiceEngine.compareSpokenToTarget(raw, a).scorePct));
      const ok = exactOk || bestMatch >= 85;
      if (ok) {
        _fmRapidCorrect++;
      } else {
        await window.EnglishGuruDB.recordMistake({
          topic: 'fluency_' + _fm.id,
          userSentence: raw,
          correctSentence: d.sampleEn,
          explanationMr: d.tipMr
        });
      }
      _fmRapidFeedback = { ok, userText: raw, sampleEn: d.sampleEn, tipMr: d.tipMr, scorePct: bestMatch };
      window.VoiceEngine.speak(d.sampleEn);
      this.renderFluencyModal();
    },
    nextRapidDrill() {
      _fmRapidFeedback = null;
      _fmRapidIdx++;
      if (_fmRapidIdx >= _fm.rapidDrills.length) {
        _fmRapidIdx = 0;
        this.goFluencyStep(4);
      } else {
        this.renderFluencyModal();
      }
    },

    speakInFluencyCall(langMode) {
      const lang = langMode === 'mr' ? 'mr-IN' : null;
      this.toast(langMode === 'mr' ? 'मराठीत प्रश्न विचारा...' : 'इंग्रजीत बोला...', 1800);
      window.VoiceEngine.startListening(lang, async (res) => {
        if (!res.ok) return this.toast(res.error, 3000);
        await this.processFluencyCallUserText(res.text);
      });
    },
    async sendFluencyCallText() {
      const inp = $('fm-call-text');
      const txt = (inp?.value || '').trim();
      if (!txt || _fmCallBusy) return;
      if (inp) inp.value = '';
      await this.processFluencyCallUserText(txt);
    },
    async processFluencyCallUserText(userText) {
      _fmCallTurns.push({ role: 'user', text: userText });
      const onlineAI = window.AIEngine.hasApiKey() && navigator.onLine;
      if (!onlineAI) {
        // Clean Offline 3-turn guided voice call!
        const nextTurn = _fm.offlineCallTurns[_fmOfflineIdx];
        _fmOfflineIdx = Math.min(_fmOfflineIdx + 1, _fm.offlineCallTurns.length);
        if (nextTurn) {
          _fmCallTurns.push({ role: 'ai', en: nextTurn.aiEn, mr: nextTurn.aiMr });
          const p = window.EnglishGuruDB.getProfileSync();
          if (p.autoSpeakCall !== false) window.VoiceEngine.speak(nextTurn.aiEn);
        } else {
          _fmCallTurns.push({ role: 'ai', en: "Great job practicing out loud! Let's move to Step 5 for free speaking.", mr: "मोठ्याने बोलून छान सराव केलास! आता पायरी ५ वर मोकळे बोलूया." });
        }
        await window.EnglishGuruDB.logDailyActivity({ speakingDone: 1, xp: 10 });
        this.renderFluencyModal();
        return;
      }

      _fmCallBusy = true;
      this.renderFluencyModal();
      try {
        const res = await window.AIEngine.sendVoiceCallTurn(userText, _fmCallTurns.slice(0, -1), {
          title: _fm.titleMr,
          patternFocus: _fm.voiceCallPrompt.patternFocus
        });
        _fmCallTurns.push({
          role: 'ai',
          en: res.replyEn || "That's great! Tell me a little more.",
          mr: res.replyMr || '',
          correctionEn: res.hasMistake ? res.correctionEn : '',
          naturalEn: res.naturalEn || '',
          noteMr: res.indianTrapNoteMr || ''
        });
        const p = window.EnglishGuruDB.getProfileSync();
        if (p.autoSpeakCall !== false && res.replyEn) window.VoiceEngine.speak(res.replyEn);
      } catch (err) {
        _fmCallTurns.push({ role: 'ai', en: 'Connection paused. You can continue offline or try again.', mr: err.message });
      }
      _fmCallBusy = false;
      this.renderFluencyModal();
    },

    onFreeTextChange(val) { _fmFreeText = val || ''; },
    clearFreeSpeech() { _fmFreeText = ''; _fmFreeReport = null; this.renderFluencyModal(); },
    dictateFreeSpeech() {
      this.toast('मोकळेपणाने इंग्रजीत बोला...', 1800);
      window.VoiceEngine.startListening(null, (res) => {
        if (!res.ok) return this.toast(res.error, 3000);
        _fmFreeText = (_fmFreeText ? _fmFreeText.trim() + ' ' : '') + res.text;
        this.renderFluencyModal();
      });
    },
    async runFreeSpeechAiReport() {
      const txt = ($('fm-free-text')?.value || _fmFreeText || '').trim();
      if (!txt) return this.toast('कृपया आधी किमान २ वाक्ये बोला किंवा लिहा.');
      _fmFreeText = txt;
      _fmFreeBusy = true;
      this.renderFluencyModal();
      try {
        _fmFreeReport = await window.AIEngine.evaluateFreeSpeech(_fm.freeSpeakTopic.promptMr, txt, _fm.voiceCallPrompt.patternFocus);
      } catch (err) {
        this.toast(err.message, 4000);
      }
      _fmFreeBusy = false;
      this.renderFluencyModal();
    },
    async completeFluencyModule() {
      const score = _fmFreeReport?.grammarScore || Math.round((_fmRapidCorrect / Math.max(1, _fm.rapidDrills.length)) * 100);
      _fmSavedRec = await window.EnglishGuruDB.saveFluencyProgress(_fm.id, 5, true, score);
      _fmStep = 6;
      this.renderFluencyModal();
    },

    // =========================================================================
    // WORD DETAIL & SRS FLASHCARDS (PRIMARY MEANING vs IDIOMATIC USE SEPARATED!)
    // =========================================================================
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
            <button type="button" class="btn btn-secondary btn-sm" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'))">${ic('volume-2', 'eg-ic-xs')} ऐका</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'), {slow:true})">${ic('gauge', 'eg-ic-xs')} हळू</button>
          </div>
        </div>

        <div class="meaning-primary-box">
          <div class="mp-kicker">१. मुख्य अर्थ (Primary Meaning)</div>
          <div class="wd-meaning" style="margin:4px 0 8px">${esc(w.meaningMr)}</div>
          ${w.examples && w.examples.length ? w.examples.map((ex) => `
            <div class="ex-row" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(ex.en)}'))">
              <div class="ex-en">${ic('volume-2', 'eg-ic-xs')} ${esc(ex.en)}</div>
              <div class="ex-mr">${esc(ex.mr)}</div>
            </div>
          `).join('') : ''}
        </div>

        ${w.idiom ? `
          <div class="idiom-box">
            <div class="id-kicker">२. वाक्प्रचार / खास वापर (Idiomatic Meaning)</div>
            <div class="id-phrase">${esc(w.idiom.phrase)} — <span>${esc(w.idiom.meaningMr)}</span></div>
            <div class="ex-row" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.idiom.en)}'))">
              <div class="ex-en">${ic('volume-2', 'eg-ic-xs')} ${esc(w.idiom.en)}</div>
              <div class="ex-mr">${esc(w.idiom.mr)}</div>
            </div>
          </div>
        ` : ''}

        ${w.collocations && w.collocations.length ? `
          <div class="wd-block">
            <div class="wd-lbl">नैसर्गिक जोड्या (Collocations)</div>
            <div class="vc-colloc">${w.collocations.map((c) => `<span onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(c)}'))">${ic('volume-2', 'eg-ic-xs')} ${esc(c)}</span>`).join('')}</div>
          </div>
        ` : ''}

        ${w.derivatives && w.derivatives.length ? `
          <div class="wd-block">
            <div class="wd-lbl">इतर रूपे (Word Family)</div>
            <div class="wd-txt">${esc(w.derivatives.join(' • '))}</div>
          </div>
        ` : ''}

        ${w.memoryHookMr ? `
          <div class="wd-hook">${ic('lightbulb', 'eg-ic-xs')} <strong>लक्षात ठेवण्याची ट्रिक:</strong> ${esc(w.memoryHookMr)}</div>
        ` : ''}

        <div class="wd-srs-row">
          <button type="button" class="btn btn-danger btn-sm" style="flex:1" onclick="EnglishGuruApp.rateWordSingle('${w.id}',1)">कठीण (उद्या पुन्हा)</button>
          <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="EnglishGuruApp.rateWordSingle('${w.id}',3)">समजलं</button>
          <button type="button" class="btn btn-primary btn-sm" style="flex:1" onclick="EnglishGuruApp.rateWordSingle('${w.id}',5)">पक्कं झालं ${ic('check', 'eg-ic-xs')}</button>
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
        if (!queue.length) queue = all.filter((w) => w.srs && w.srs.lastReviewed > 0).slice(0, 8);
      } else {
        queue = all.filter((w) => !w.srs || !w.srs.lastReviewed).slice(0, 5);
        if (!queue.length) queue = all.slice(0, 5);
      }
      if (!queue.length) { this.toast('सरावासाठी शब्द नाहीत — AI ने नवीन शब्द जोडा!'); return; }
      _srsQueue = queue; _srsIdx = 0; _srsFlipped = false;
      this.renderSrsModal();
    },

    renderSrsModal() {
      if (_srsIdx >= _srsQueue.length) {
        this.openModal('शब्द सराव पूर्ण!', `
          <div class="result-hero">
            <div class="rh-badge">${ic('award', 'eg-ic-lg')}</div>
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
            <button type="button" class="btn btn-secondary btn-sm" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'))">${ic('volume-2', 'eg-ic-xs')} उच्चार</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'), {slow:true})">${ic('gauge', 'eg-ic-xs')} हळू</button>
          </div>

          ${_srsFlipped ? `
            <div class="srs-reveal">
              <div class="mp-kicker">मुख्य अर्थ (Primary Meaning)</div>
              <div class="srs-meaning">${esc(w.meaningMr)}</div>
              ${w.memoryHookMr ? `<div class="srs-hook">${ic('lightbulb', 'eg-ic-xs')} ${esc(w.memoryHookMr)}</div>` : ''}
              ${ex0 ? `<div class="srs-ex" onclick="event.stopPropagation();VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(ex0.en)}'))"><strong>${ic('volume-2', 'eg-ic-xs')} ${esc(ex0.en)}</strong><div>${esc(ex0.mr)}</div></div>` : ''}
              ${w.idiom ? `
                <div class="srs-idiom-box" onclick="event.stopPropagation();VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.idiom.en)}'))">
                  <div class="id-kicker">${ic('sparkles', 'eg-ic-xs')} वाक्प्रचार: ${esc(w.idiom.phrase)} = ${esc(w.idiom.meaningMr)}</div>
                  <div><strong>${ic('volume-2', 'eg-ic-xs')} ${esc(w.idiom.en)}</strong></div>
                  <div class="sub-muted">${esc(w.idiom.mr)}</div>
                </div>
              ` : ''}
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
      _srsIdx++; _srsFlipped = false;
      this.renderSrsModal();
    },

    async generateAiVocab() {
      showBusy('AI तुमच्या पातळीनुसार ५ नवीन शब्द तयार करत आहे...');
      try {
        const added = await window.AIEngine.generateNewVocabBatch(5);
        hideBusy();
        if (added.length) {
          this.toast(`${added.length} नवीन शब्द ऑफलाईन शब्दबँकमध्ये कायमचे सेव्ह झाले!`);
          this.renderLearn();
        } else {
          this.toast('नवीन शब्द जोडता आले नाहीत — पुन्हा प्रयत्न करा.');
        }
      } catch (err) {
        hideBusy();
        this.toast(err.message, 4000);
      }
    },

    openAddWordModal() {
      this.openModal('नवीन शब्द जोडा (ऑफलाईन)', `
        <div class="field"><label>इंग्रजी शब्द</label><input id="aw-word" class="input" placeholder="उदा. reliable" /></div>
        <div class="field"><label>मुख्य मराठी अर्थ (Primary Meaning)</label><input id="aw-mr" class="input" placeholder="उदा. विश्वासार्ह" /></div>
        <div class="field"><label>मराठी उच्चार (ऐच्छिक)</label><input id="aw-pron" class="input" placeholder="उदा. रिलायबल" /></div>
        <div class="field"><label>मुख्य अर्थाचे उदाहरण (इंग्रजी)</label><input id="aw-ex" class="input" placeholder="उदा. He is a reliable friend." /></div>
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
      this.toast(`"${word}" शब्दबँकमध्ये सेव्ह झाला!`);
      this.renderLearn();
    },

    // =========================================================================
    // STRUCTURED INTERACTIVE GRAMMAR LESSON
    // =========================================================================
    openLesson(lessonId) {
      const l = window.CurriculumData.LESSONS.find((x) => x.id === lessonId);
      if (!l) return;
      _activeLesson = l; _lessonPhase = 'learn'; _lessonQuizIdx = 0; _lessonCorrect = 0; _lessonFeedback = null;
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
                <div class="ex-en">${ic('volume-2', 'eg-ic-xs')} ${esc(ex.en)}</div>
                <div class="ex-mr">${esc(ex.mr)}</div>
              </div>
            `).join('')}
          </div>
          <div class="wd-hook">${ic('sparkles', 'eg-ic-xs')} <strong>नैसर्गिक बोलण्याची टीप:</strong> ${esc(l.naturalTipMr)}</div>
          <button type="button" class="btn btn-primary btn-block" style="margin-top:16px" onclick="EnglishGuruApp.startLessonQuiz()">सराव परीक्षा सुरू करा (${l.exercises.length} प्रश्न) ${ic('chevron-right', 'eg-ic-xs')}</button>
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
            <div class="field"><textarea id="lq-trans-input" class="textarea" placeholder="इंग्रजी वाक्य इथे लिहा किंवा माईकने बोला..." ${_lessonFeedback ? 'disabled' : ''}>${esc(_lessonFeedback ? _lessonFeedback.userText : '')}</textarea></div>
            ${!_lessonFeedback ? `
              <div style="display:flex;gap:8px">
                <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.dictateIntoField('lq-trans-input')">${ic('mic', 'eg-ic-xs')} बोला</button>
                <button type="button" class="btn btn-primary" style="flex:1" onclick="EnglishGuruApp.submitLessonTranslate()">उत्तर तपासा</button>
              </div>
            ` : ''}
          `}
          ${_lessonFeedback ? `
            <div class="fb-card ${_lessonFeedback.ok ? 'ok' : 'err'}">
              <div class="fb-title">${_lessonFeedback.ok ? `${ic('check-circle', 'eg-ic-xs')} बरोबर उत्तर!` : `${ic('x-circle', 'eg-ic-xs')} अजून थोडी सुधारणा हवी`}</div>
              ${!_lessonFeedback.ok && _lessonFeedback.correctAns ? `<div class="fb-ans">योग्य वाक्य: <strong>${esc(_lessonFeedback.correctAns)}</strong></div>` : ''}
              <div class="fb-exp">${esc(_lessonFeedback.explainMr)}</div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:12px" onclick="EnglishGuruApp.nextLessonQuizStep()">पुढे चला ${ic('chevron-right', 'eg-ic-xs')}</button>
            </div>
          ` : ''}
        `);
        return;
      }

      const total = l.exercises.length;
      const pct = Math.round((_lessonCorrect / total) * 100);
      const passed = pct >= 67;
      this.openModal(passed ? 'धडा यशस्वीरीत्या पूर्ण!' : 'पुन्हा सराव करूया', `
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

    startLessonQuiz() { _lessonPhase = 'quiz'; _lessonQuizIdx = 0; _lessonCorrect = 0; _lessonFeedback = null; this.renderLessonModal(); },

    async submitLessonMcq(chosenIdx) {
      const l = _activeLesson; const ex = l.exercises[_lessonQuizIdx];
      const ok = chosenIdx === ex.answer;
      if (ok) _lessonCorrect++;
      else await window.EnglishGuruDB.recordMistake({ topic: l.topicTag, userSentence: ex.options[chosenIdx], correctSentence: ex.options[ex.answer], explanationMr: ex.explainMr });
      _lessonFeedback = { ok, chosen: chosenIdx, correctAns: ex.options[ex.answer], explainMr: ex.explainMr };
      this.renderLessonModal();
    },

    async submitLessonTranslate() {
      const l = _activeLesson; const ex = l.exercises[_lessonQuizIdx];
      const raw = ($('lq-trans-input')?.value || '').trim();
      if (!raw) return this.toast('कृपया आधी इंग्रजी वाक्य लिहा.');
      const norm = window.VoiceEngine.normalizeText(raw);
      const ok = ex.accepted.some((a) => window.VoiceEngine.normalizeText(a) === norm);
      if (ok) _lessonCorrect++;
      else await window.EnglishGuruDB.recordMistake({ topic: l.topicTag, userSentence: raw, correctSentence: ex.sampleAnswer, explanationMr: ex.explainMr });
      _lessonFeedback = { ok, userText: raw, correctAns: ex.sampleAnswer, explainMr: ex.explainMr };
      this.renderLessonModal();
    },

    async nextLessonQuizStep() {
      _lessonFeedback = null; _lessonQuizIdx++;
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
              <div class="db-en">${ic('volume-2', 'eg-ic-xs')} ${esc(ln.en)}</div>
              <div class="db-mr">${esc(ln.mr)}</div>
            </div>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;margin-top:16px">
          <button type="button" class="btn btn-primary" style="flex:1.3" onclick="EnglishGuruApp.startVoiceRoleplay('${sc.id}')">${ic('phone', 'eg-ic-xs')} मीरासोबत व्हॉईस कॉल</button>
          <button type="button" class="btn btn-secondary" style="flex:1" onclick="EnglishGuruApp.startAiRoleplay('${sc.id}')">${ic('message-circle', 'eg-ic-xs')} चॅट Roleplay</button>
        </div>
      `);
    },

    startVoiceRoleplay(scId) {
      const sc = window.CurriculumData.SCENARIOS.find((x) => x.id === scId);
      if (!sc) return;
      this.closeModal();
      _vcRoleplay = sc;
      _vcTurns = [];
      _vcHints = [];
      _labTab = 'call';
      ensureVoiceCallInit();
      this.showView('lab');
      this.toast(`मीरा Roleplay: ${sc.titleMr}`);
      const p = window.EnglishGuruDB.getProfileSync();
      if (p.autoSpeakCall !== false && _vcTurns[0]) window.VoiceEngine.speak(_vcTurns[0].en);
    },

    stopVoiceRoleplay() {
      _vcRoleplay = null;
      _vcTurns = [];
      _vcHints = [];
      ensureVoiceCallInit();
      this.renderLab();
    },

    async startAiRoleplay(scId) {
      const sc = window.CurriculumData.SCENARIOS.find((x) => x.id === scId);
      if (!sc) return;
      this.closeModal();
      _activeRoleplay = sc; _labTab = 'chat';
      this.showView('lab');
      this.toast(`मीरा Roleplay सुरू: ${sc.titleMr}`);
    },

    stopRoleplay() { _activeRoleplay = null; this.renderLab(); },

    // =========================================================================
    // TAB 3: AI LAB (VOICE CALL MODE | AI CHAT | WRITING STUDIO | SPEAK/LISTEN)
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

      // ===== 3A. STANDALONE BILINGUAL VOICE CALL — MEERA (AI COACH) + WAVEFORM + HINT CHIPS + DIFF CARD =====
      if (_labTab === 'call') {
        ensureVoiceCallInit();
        const p = window.EnglishGuruDB.getProfileSync();
        const hasKey = window.AIEngine.hasApiKey();
        const autoSpk = p.autoSpeakCall !== false;
        const vState = window.VoiceEngine.getState ? window.VoiceEngine.getState() : 'idle';
        const lastAiTurn = [..._vcTurns].reverse().find((x) => x.role === 'ai');
        const activeHints = (_vcHints && _vcHints.length)
          ? _vcHints.slice(0, 3)
          : getSmartHintChips(lastAiTurn ? lastAiTurn.en : '', _vcTopicId, _vcRoleplay);
        const meeraRoleSub = _vcRoleplay
          ? `Roleplay • ${getScenarioMeeraRole(_vcRoleplay)}`
          : 'Meera (AI Coach) • Live Voice Call';

        body.innerHTML = `
          <div id="meera-call-stage" class="meera-call-stage ${vState === 'speaking' ? 'is-speaking' : (vState === 'listening' ? 'is-listening' : '')}" data-meera-live="1" data-idle-label="${esc(meeraRoleSub)}">
            <div class="meera-av-ring">
              <span class="meera-pulse-ring r1"></span>
              <span class="meera-pulse-ring r2"></span>
              ${meeraAvatarSvg('md')}
            </div>
            <div class="meera-call-info">
              <div class="meera-name-row">
                <span class="meera-name">Meera (AI Coach)</span>
                <span class="meera-live-badge"><span class="meera-live-dot"></span>LIVE</span>
              </div>
              <div class="meera-status-row">
                <span class="meera-live-status">${vState === 'listening' ? 'तुमचं ऐकत आहे...' : (vState === 'speaking' ? 'मीरा बोलत आहे...' : esc(meeraRoleSub))}</span>
                ${renderMeeraWaveform()}
              </div>
            </div>
            <div class="meera-call-ctrls">
              <button type="button" class="icon-btn sm ${autoSpk ? 'active-ic' : ''}" title="ऑटो-बोलणे चालू/बंद" onclick="EnglishGuruApp.toggleAutoSpeakCall()">${autoSpk ? ic('volume-2', 'eg-ic-sm') : ic('volume-x', 'eg-ic-sm')}</button>
              <button type="button" class="icon-btn sm" title="नवीन कॉल" onclick="EnglishGuruApp.resetVoiceCall()">${ic('rotate-ccw', 'eg-ic-sm')}</button>
            </div>
          </div>

          ${_vcRoleplay ? `
            <div class="rp-banner">
              <span class="eg-inline">${mapScenarioIcon(_vcRoleplay.icon)} <span><strong>${esc(_vcRoleplay.titleMr)}</strong></span></span>
              <button type="button" class="btn btn-secondary btn-xs" onclick="EnglishGuruApp.stopVoiceRoleplay()">थांबवा</button>
            </div>
          ` : `
            <div class="vc-topbar">
              <div class="pill-row" style="flex:1">
                ${VOICE_CALL_TOPICS.map((t) => `
                  <button type="button" class="filter-pill ${_vcTopicId === t.id ? 'active' : ''}" onclick="EnglishGuruApp.selectVoiceCallTopic('${t.id}')">${ic(t.icon, 'eg-ic-xs')} ${esc(t.title.split(' ')[0])}</button>
                `).join('')}
              </div>
            </div>
          `}

          ${!hasKey ? `
            <div class="api-warn-bar">
              <span>लाईव्ह AI कॉलसाठी API Key जोडा (तोवर ऑफलाईन चूक तपासणी व फ्लुअन्सी लूप सुरूच आहे).</span>
              <button type="button" class="btn btn-primary btn-xs" onclick="EnglishGuruApp.showView('progress')">की जोडा</button>
            </div>
          ` : ''}

          <div id="vc-feed" class="chat-scroll">
            ${_vcTurns.map((t) => {
              if (t.role === 'user') {
                return `
                  <div class="call-turn-group user">
                    <div class="call-turn user">
                      <div class="ct-user-txt">${esc(t.text)}</div>
                    </div>
                    ${t.feedbackCard ? renderMistakeDiffCard(t.feedbackCard) : ''}
                  </div>
                `;
              }
              return `
                <div class="call-turn-group ai">
                  <div class="call-turn ai">
                    <div class="ct-meera-tag">${meeraAvatarSvg('xs')}<span>Meera</span></div>
                    <div class="ct-en" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(t.en)}'))">${ic('volume-2', 'eg-ic-xs')} ${esc(t.en)}</div>
                    ${t.mr ? `<div class="ct-mr">${esc(t.mr)}</div>` : ''}
                    ${(!t.attachedToUser && t.naturalEn && !t.correctionEn) ? `
                      <div class="ct-fix">
                        <div class="eg-inline">${ic('sparkles', 'eg-ic-xs')} <strong>इंग्रजी पर्याय:</strong> ${esc(t.naturalEn)}</div>
                        ${t.noteMr ? `<div class="ct-note">${esc(t.noteMr)}</div>` : ''}
                      </div>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('')}
            ${_vcBusy ? `<div class="call-turn ai"><div class="ct-mr eg-inline">${meeraAvatarSvg('xs')} मीरा ऐकून उत्तर तयार करत आहे...</div></div>` : ''}
          </div>

          <div class="vc-dock">
            ${activeHints.length ? `
              <div class="hint-chips-wrap">
                <div class="hint-chips-lbl">${ic('lightbulb', 'eg-ic-xs')} सुरू करण्यासाठी टॅप करा (Hint Chips)</div>
                <div class="hint-chips-row">
                  ${activeHints.map((h) => `
                    <button type="button" class="hint-chip" onclick="EnglishGuruApp.applyVoiceHint(decodeURIComponent('${encodeURIComponent(h)}'))">${esc(h)}</button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
            <div class="bilingual-mic-row">
              <button type="button" class="btn btn-primary call-mic-main" ${_vcBusy ? 'disabled' : ''} onclick="EnglishGuruApp.speakVoiceCall('en')">${ic('mic', 'eg-ic-xs')} इंग्रजीत बोला</button>
              <button type="button" class="btn btn-secondary call-mic-help" ${_vcBusy ? 'disabled' : ''} onclick="EnglishGuruApp.speakVoiceCall('mr')">${ic('languages', 'eg-ic-xs')} मराठीत विचारा</button>
            </div>
            <div class="vc-type-row">
              <input id="vc-input" type="text" class="chat-input" placeholder="किंवा इथे इंग्रजी/मराठी टाईप करा..." onkeydown="if(event.key==='Enter')EnglishGuruApp.sendVoiceCallInput()" />
              <button type="button" class="btn btn-primary btn-sm" ${_vcBusy ? 'disabled' : ''} onclick="EnglishGuruApp.sendVoiceCallInput()">पाठवा</button>
            </div>
          </div>
        `;
        const sc = $('vc-feed');
        if (sc) sc.scrollTop = sc.scrollHeight;
        return;
      }

      // ===== 3B. MEERA (AI COACH) CHAT + REAL-TIME DIFF CARD =====
      if (_labTab === 'chat') {
        const history = await window.EnglishGuruDB.getChatHistory(30);
        const hasKey = window.AIEngine.hasApiKey();
        const vState = window.VoiceEngine.getState ? window.VoiceEngine.getState() : 'idle';
        const chatRoleSub = _activeRoleplay ? `Roleplay • ${getScenarioMeeraRole(_activeRoleplay)}` : 'तुमची वैयक्तिक इंग्रजी कोच';

        body.innerHTML = `
          <div id="meera-chat-bar" class="meera-mini-bar ${vState === 'speaking' ? 'is-speaking' : (vState === 'listening' ? 'is-listening' : '')}" data-meera-live="1" data-idle-label="${esc(chatRoleSub)}">
            <div class="meera-av-ring sm">
              <span class="meera-pulse-ring r1"></span>
              ${meeraAvatarSvg('sm')}
            </div>
            <div class="meera-call-info">
              <div class="meera-name">Meera (AI Coach)</div>
              <div class="meera-status-row">
                <span class="meera-live-status">${vState === 'listening' ? 'तुमचं ऐकत आहे...' : (vState === 'speaking' ? 'मीरा बोलत आहे...' : esc(chatRoleSub))}</span>
                ${renderMeeraWaveform()}
              </div>
            </div>
            ${_activeRoleplay ? `<button type="button" class="btn btn-secondary btn-xs" onclick="EnglishGuruApp.stopRoleplay()">Roleplay थांबवा</button>` : ''}
          </div>

          ${!hasKey ? `
            <div class="api-warn-bar">
              <span>AI शिक्षकासाठी API Key जोडलेली नाही.</span>
              <button type="button" class="btn btn-primary btn-xs" onclick="EnglishGuruApp.showView('progress')">की जोडा</button>
            </div>
          ` : ''}

          <div id="chat-messages" class="chat-scroll">
            ${history.length === 0 ? `
              <div class="chat-welcome">
                <div class="cw-meera-wrap">
                  <div class="meera-av-ring lg">${meeraAvatarSvg('lg')}</div>
                </div>
                <div class="cw-title">नमस्कार! मी Meera (AI Coach).</div>
                <div class="cw-sub">मला कोणताही ग्रामर प्रश्न मराठीत विचार, एखादं इंग्रजी वाक्य तपासायला दे — मी लगेच लाल/हिरव्या रंगात अचूक दुरुस्ती दाखवेन!</div>
                <div class="prompt-chips">
                  <button type="button" class="pchip" onclick="EnglishGuruApp.sendQuickChat('मला have/has आणि did मधला फरक सोप्या मराठीत समजाव आणि सरावासाठी १ वाक्य दे.')">have/has vs did समजाव</button>
                  <button type="button" class="pchip" onclick="EnglishGuruApp.sendQuickChat('भारतीय इंग्रजीतील ५ सर्वात सामान्य चुका आणि त्यांचे नैसर्गिक पर्याय शिकव.')">भारतीय इंग्रजीतील चुका</button>
                  <button type="button" class="pchip" onclick="EnglishGuruApp.sendQuickChat('माझ्या जुन्या चुकांवर आधारित मला ३ मराठी वाक्ये इंग्रजीत करायला दे.')">जुन्या चुकांवर सराव</button>
                </div>
              </div>
            ` : history.map((m, idx) => {
              const nextMsg = history[idx + 1];
              const fbUnderUser = m.role === 'user'
                ? ((m.meta && m.meta.feedbackCard) || (nextMsg && nextMsg.role === 'assistant' && nextMsg.meta && nextMsg.meta.feedbackCard) || null)
                : null;
              if (m.role === 'user') {
                return `
                  <div class="chat-msg-wrap user">
                    <div class="chat-msg user">
                      <div class="cm-bubble">
                        <div class="cm-text">${formatChatMarkdown(m.text)}</div>
                      </div>
                    </div>
                    ${fbUnderUser ? renderMistakeDiffCard(fbUnderUser) : ''}
                  </div>
                `;
              }
              return `
                <div class="chat-msg assistant">
                  <div class="cm-meera-av">${meeraAvatarSvg('xs')}</div>
                  <div class="cm-bubble">
                    <div class="cm-sender-lbl">Meera (AI Coach)</div>
                    <div class="cm-text">${formatChatMarkdown(m.text)}</div>
                    ${m.meta && m.meta.mistakeSaved ? `<div class="cm-tag">${ic('bookmark', 'eg-ic-xs')} चूक स्मृतीमध्ये नोंदवली</div>` : ''}
                    <button type="button" class="cm-spk" onclick="EnglishGuruApp.speakEnglishLines(decodeURIComponent('${encodeURIComponent(m.text)}'))">${ic('volume-2', 'eg-ic-xs')} ऐका</button>
                  </div>
                </div>
              `;
            }).join('')}
            ${_chatBusy ? `<div class="chat-msg assistant"><div class="cm-meera-av">${meeraAvatarSvg('xs')}</div><div class="cm-bubble typing">मीरा तुमचं वाक्य तपासून उत्तर लिहीत आहे...</div></div>` : ''}
          </div>

          <div class="chat-composer">
            <button type="button" class="icon-btn sm" title="चॅट स्वच्छ करा" onclick="EnglishGuruApp.clearChat()">${ic('trash-2', 'eg-ic-sm')}</button>
            <button type="button" class="icon-btn sm" title="बोलून लिहा (Mic)" onclick="EnglishGuruApp.dictateIntoField('chat-input')">${ic('mic', 'eg-ic-sm')}</button>
            <input id="chat-input" type="text" class="chat-input" placeholder="${_activeRoleplay ? 'मीराशी इंग्रजीत संवाद साधा...' : 'प्रश्न विचारा किंवा इंग्रजी वाक्य लिहा...'}" onkeydown="if(event.key==='Enter')EnglishGuruApp.sendChat()" />
            <button type="button" class="btn btn-primary btn-sm" ${_chatBusy ? 'disabled' : ''} onclick="EnglishGuruApp.sendChat()">पाठवा</button>
          </div>
        `;
        const sc = $('chat-messages');
        if (sc) sc.scrollTop = sc.scrollHeight;
        return;
      }

      // ===== 3C. WRITING STUDIO =====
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
                <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.dictateIntoField('write-input')">${ic('mic', 'eg-ic-xs')} माईक</button>
                <button type="button" class="btn btn-primary" style="flex:1" ${_writeBusy ? 'disabled' : ''} onclick="EnglishGuruApp.runWritingCheck()">${_writeBusy ? 'तपासत आहे...' : `${ic('sparkles', 'eg-ic-xs')} AI ने तपासा / सुधारा`}</button>
              </div>
            </div>
            ${_writeResult ? `
              <div class="card-box result-card">
                ${typeof _writeResult.score === 'number' && _writeMode === 'check_en' ? `<div class="wr-score">अचूकता गुण: <strong>${_writeResult.score}/100</strong></div>` : ''}
                <div class="wr-block">
                  <div class="wd-lbl">${ic('check-circle', 'eg-ic-xs')} अचूक व्याकरण (Correct English)</div>
                  <div class="wr-en" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(_writeResult.corrected || '')}'))">${ic('volume-2', 'eg-ic-xs')} ${esc(_writeResult.corrected || '')}</div>
                </div>
                ${_writeResult.naturalVersion ? `
                  <div class="wr-block">
                    <div class="wd-lbl">${ic('sparkles', 'eg-ic-xs')} नैसर्गिक बोलणे (Natural Spoken English)</div>
                    <div class="wr-en nat" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(_writeResult.naturalVersion || '')}'))">${ic('volume-2', 'eg-ic-xs')} ${esc(_writeResult.naturalVersion)}</div>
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

      // ===== 3D. OFFLINE SPEAK & DICTATION DRILLS =====
      const drills = window.CurriculumData.SPEAK_DRILLS;
      _drillIdx = (_drillIdx + drills.length) % drills.length;
      const cur = drills[_drillIdx];

      body.innerHTML = `
        <div class="page-scroll" style="padding-top:10px">
          <div class="seg-row two" style="margin-bottom:12px">
            <button type="button" class="seg-btn ${_voiceSubMode === 'speak' ? 'active' : ''}" onclick="EnglishGuruApp.setVoiceSubMode('speak')">${ic('mic', 'eg-ic-xs')} बोलण्याचा सराव</button>
            <button type="button" class="seg-btn ${_voiceSubMode === 'dictation' ? 'active' : ''}" onclick="EnglishGuruApp.setVoiceSubMode('dictation')">${ic('headphones', 'eg-ic-xs')} ऐकून लिहा (Dictation)</button>
          </div>
          <div class="card-box">
            <div class="vc-head" style="margin-bottom:10px">
              <span class="lvl-tag lvl-${cur.level}">${cur.level} • वाक्य ${_drillIdx + 1}/${drills.length}</span>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn btn-secondary btn-xs" onclick="EnglishGuruApp.stepDrill(-1)">${ic('chevron-left', 'eg-ic-xs')}</button>
                <button type="button" class="btn btn-secondary btn-xs" onclick="EnglishGuruApp.stepDrill(1)">पुढचे ${ic('chevron-right', 'eg-ic-xs')}</button>
              </div>
            </div>
            ${_voiceSubMode === 'speak' ? `
              <div class="drill-en">${esc(cur.en)}</div>
              <div class="drill-mr">${esc(cur.mr)}</div>
              <div style="display:flex;gap:8px;margin-top:14px">
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(cur.en)}'))">${ic('volume-2', 'eg-ic-xs')} सामान्य ऐका</button>
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(cur.en)}'), {slow:true})">${ic('gauge', 'eg-ic-xs')} हळू ऐका</button>
              </div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:10px" onclick="EnglishGuruApp.runSpeakDrill()">${ic('mic', 'eg-ic-xs')} माईक दाबून हे वाक्य बोला</button>
            ` : `
              <div class="set-sub" style="margin-bottom:10px">आधी वाक्य ऐका (मजकूर लपवलेला आहे), मग खाली जसं ऐकू आलं तसं इंग्रजीत लिहा:</div>
              <div style="display:flex;gap:8px;margin-bottom:12px">
                <button type="button" class="btn btn-primary btn-sm" style="flex:1" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(cur.en)}'))">${ic('volume-2', 'eg-ic-xs')} वाक्य ऐका</button>
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(cur.en)}'), {slow:true})">${ic('gauge', 'eg-ic-xs')} हळू ऐका</button>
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
            ${_drillEval ? (() => {
              const scTier = _drillEval.scorePct >= 80 ? 'good' : (_drillEval.scorePct >= 55 ? 'mid' : 'low');
              const scHint = _drillEval.scorePct >= 85
                ? 'उत्कृष्ट उच्चार! अगदी स्पष्ट बोललात.'
                : (_drillEval.scorePct >= 60 ? 'छान प्रयत्न! पिवळे/लाल शब्द हळू ऐकून पुन्हा म्हणा.' : 'काळजी करू नका — "हळू ऐका" दाबून पुन्हा बोला.');
              return `
                <div class="drill-eval-box pron-meter-box">
                  <div class="pron-head">
                    <div>
                      <div class="pron-kicker">उच्चार अचूकता (Pronunciation Score)</div>
                      <div class="pron-sub">${scHint}</div>
                    </div>
                    <div class="pron-badge pron-${scTier}">${_drillEval.scorePct}%</div>
                  </div>
                  <div class="pron-bar-track">
                    <div class="pron-bar-fill pron-${scTier}" style="width:${_drillEval.scorePct}%"></div>
                  </div>
                  <div class="de-heard">तुम्ही बोललेले/लिहिलेले: “${esc(_drillSpoken)}”</div>
                  <div class="de-chips">
                    ${_drillEval.breakdown.map((b) => {
                      const cls = b.status === 'hit' ? 'hit' : (b.status === 'close' ? 'close' : 'miss');
                      return `<span class="wchip ${cls}">${esc(b.word)}</span>`;
                    }).join('')}
                  </div>
                  <div class="pron-legend">
                    <span><i class="leg-dot hit"></i>अचूक (${_drillEval.matchedCount || 0})</span>
                    <span><i class="leg-dot close"></i>जवळचा उच्चार (${_drillEval.closeCount || 0})</span>
                    <span><i class="leg-dot miss"></i>सुधारणा हवी (${_drillEval.missCount || 0})</span>
                  </div>
                </div>
              `;
            })() : ''}
          </div>
        </div>
      `;
    },

    // --- Standalone Voice Call Handlers ---
    selectVoiceCallTopic(tid) {
      _vcTopicId = tid;
      _vcRoleplay = null;
      _vcTurns = [];
      _vcHints = [];
      ensureVoiceCallInit();
      this.renderLab();
      const p = window.EnglishGuruDB.getProfileSync();
      if (p.autoSpeakCall !== false && _vcTurns[0]) window.VoiceEngine.speak(_vcTurns[0].en);
    },
    resetVoiceCall() {
      _vcTurns = [];
      _vcHints = [];
      ensureVoiceCallInit();
      this.renderLab();
      this.toast('नवीन व्हॉईस कॉल सुरू झाला!');
    },
    async toggleAutoSpeakCall() {
      const cur = window.EnglishGuruDB.getProfileSync().autoSpeakCall !== false;
      await window.EnglishGuruDB.saveProfile({ autoSpeakCall: !cur });
      this.toast(!cur ? 'ऑटो-बोलणे चालू' : 'ऑटो-बोलणे बंद');
      this.renderLab();
    },
    speakVoiceCall(langMode) {
      const lang = langMode === 'mr' ? 'mr-IN' : null;
      this.toast(langMode === 'mr' ? 'मराठीत प्रश्न विचारा...' : 'इंग्रजीत बोला...', 1800);
      window.VoiceEngine.startListening(lang, async (res) => {
        if (!res.ok) return this.toast(res.error, 3000);
        await this.processStandaloneVoiceCall(res.text);
      });
    },
    async sendVoiceCallInput() {
      const inp = $('vc-input');
      const txt = (inp?.value || '').trim();
      if (!txt || _vcBusy) return;
      if (inp) inp.value = '';
      await this.processStandaloneVoiceCall(txt);
    },
    applyVoiceHint(hintText) {
      const inp = $('vc-input');
      if (!inp) return;
      const clean = String(hintText || '').replace(/\.{3}$/, '').trim();
      inp.value = clean ? clean + ' ' : '';
      inp.focus();
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {}
      this.toast('वाक्य पूर्ण करून पाठवा किंवा माईकने बोला!', 2000);
    },
    async processStandaloneVoiceCall(userText) {
      ensureVoiceCallInit();
      const userTurn = { role: 'user', text: userText, feedbackCard: null };
      _vcTurns.push(userTurn);
      _vcBusy = true;
      this.renderLab();
      const topic = VOICE_CALL_TOPICS.find((x) => x.id === _vcTopicId) || VOICE_CALL_TOPICS[0];
      try {
        const res = await window.AIEngine.sendVoiceCallTurn(userText, _vcTurns.slice(0, -1), {
          title: _vcRoleplay ? _vcRoleplay.titleMr : topic.title,
          patternFocus: _vcRoleplay ? _vcRoleplay.descMr : topic.focus,
          roleplayRole: _vcRoleplay ? _vcRoleplay.aiRole : null
        });
        if (res.hasMistake && res.correctionEn && userText.trim().toLowerCase() !== String(res.correctionEn).trim().toLowerCase()) {
          userTurn.feedbackCard = {
            userSentence: userText.trim(),
            correctSentence: String(res.correctionEn).trim(),
            naturalEn: String(res.naturalEn || '').trim(),
            noteMr: String(res.indianTrapNoteMr || '').trim()
          };
        } else {
          const offFb = analyzeOfflineMistake(userText);
          if (offFb) userTurn.feedbackCard = offFb;
        }
        const replyEn = res.replyEn || "Interesting! Tell me more.";
        _vcTurns.push({
          role: 'ai',
          en: replyEn,
          mr: res.replyMr || '',
          correctionEn: res.hasMistake ? res.correctionEn : '',
          naturalEn: res.naturalEn || '',
          noteMr: res.indianTrapNoteMr || '',
          attachedToUser: Boolean(userTurn.feedbackCard)
        });
        _vcHints = (Array.isArray(res.hintChips) && res.hintChips.length >= 2)
          ? res.hintChips.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 3)
          : getSmartHintChips(replyEn, _vcTopicId, _vcRoleplay);
        const p = window.EnglishGuruDB.getProfileSync();
        if (p.autoSpeakCall !== false && replyEn) window.VoiceEngine.speak(replyEn);
      } catch (err) {
        const offFb = analyzeOfflineMistake(userText);
        if (offFb) userTurn.feedbackCard = offFb;
        _vcTurns.push({ role: 'ai', en: 'Please add your AI API key in Progress tab to use live AI Voice Call.', mr: err.message });
      }
      _vcBusy = false;
      this.renderLab();
    },

    // --- Chat, Writing & Offline Voice Handlers ---
    speakEnglishLines(fullText) {
      const lines = String(fullText || '').split(/\n+/).map((l) => l.trim()).filter((l) => {
        const lat = (l.match(/[A-Za-z]/g) || []).length;
        const dev = (l.match(/[\u0900-\u097F]/g) || []).length;
        return lat > 6 && lat >= dev;
      });
      if (!lines.length) return this.toast('या उत्तरात ऐकण्यायोग्य इंग्रजी वाक्य सापडले नाही.');
      window.VoiceEngine.speak(lines.join('. '));
    },
    async sendQuickChat(promptText) { const inp = $('chat-input'); if (inp) inp.value = promptText; await this.sendChat(); },
    async sendChat() {
      const inp = $('chat-input');
      const text = (inp ? inp.value : '').trim();
      if (!text || _chatBusy) return;
      if (inp) inp.value = '';
      const offlineFb = analyzeOfflineMistake(text);
      await window.EnglishGuruDB.addChatMessage('user', text, offlineFb ? { feedbackCard: offlineFb } : null);
      _chatBusy = true; this.renderLab();
      try {
        const hist = await window.EnglishGuruDB.getChatHistory(10);
        const res = await window.AIEngine.sendTeacherMessage(text, hist.slice(0, -1), _activeRoleplay);
        await window.EnglishGuruDB.addChatMessage('assistant', res.text, {
          mistakeSaved: Boolean(res.savedMistake),
          feedbackCard: res.feedbackCard || null
        });
      } catch (err) {
        await window.EnglishGuruDB.addChatMessage('assistant', err.message);
      }
      _chatBusy = false; this.renderLab();
    },
    async clearChat() {
      if (!confirm('संपूर्ण AI चॅट इतिहास पुसायचा का?')) return;
      await window.EnglishGuruDB.clearChatHistory(); _activeRoleplay = null; this.renderLab();
    },
    async practiceMistakeWithAI(mistakeId) {
      const all = await window.EnglishGuruDB.getMistakes(false);
      const m = all.find((x) => x.id === mistakeId);
      if (!m) return;
      _activeRoleplay = null; _labTab = 'chat'; this.showView('lab');
      const p = await window.AIEngine.generateMistakePracticePrompt(m);
      await this.sendQuickChat(p);
    },
    setWriteMode(m) { _writeInput = $('write-input')?.value || _writeInput; _writeMode = m; _writeResult = null; this.renderLab(); },
    async runWritingCheck() {
      const txt = ($('write-input')?.value || '').trim();
      if (!txt) return this.toast('कृपया आधी काहीतरी मजकूर लिहा.');
      _writeInput = txt; _writeBusy = true; this.renderLab();
      try { _writeResult = await window.AIEngine.evaluateWriting(_writeMode, txt); }
      catch (err) { this.toast(err.message, 4000); }
      _writeBusy = false; this.renderLab();
    },
    setVoiceSubMode(m) { _voiceSubMode = m; _drillSpoken = ''; _drillEval = null; _dictReveal = false; this.renderLab(); },
    stepDrill(delta) { _drillIdx += delta; _drillSpoken = ''; _drillEval = null; _dictReveal = false; this.renderLab(); },
    runSpeakDrill() {
      const cur = window.CurriculumData.SPEAK_DRILLS[_drillIdx];
      this.toast('माईक सुरू — आता वाक्य बोला...', 2000);
      window.VoiceEngine.startListening(null, async (res) => {
        if (!res.ok) return this.toast(res.error, 3200);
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
    revealDictation() { _dictReveal = true; this.renderLab(); },
    dictateIntoField(fieldId) {
      this.toast('आता बोला...', 1800);
      window.VoiceEngine.startListening(null, (res) => {
        if (!res.ok) return this.toast(res.error, 3000);
        const el = $(fieldId);
        if (el) { el.value = (el.value ? el.value + ' ' : '') + res.text; el.focus(); }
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
          <button type="button" class="btn btn-secondary btn-sm" onclick="EnglishGuruApp.startAssessment()">${ic('target', 'eg-ic-xs')} चाचणी द्या</button>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-ic kpi-amber">${ic('flame', 'eg-ic-md')}</div><div class="kpi-val">${stats.streak}</div><div class="kpi-lbl">सलग दिवस</div></div>
          <div class="kpi-card"><div class="kpi-ic kpi-indigo">${ic('zap', 'eg-ic-md')}</div><div class="kpi-val">${stats.fluencyCompleted}/${stats.fluencyTotal}</div><div class="kpi-lbl">फ्लुअन्सी लूप</div></div>
          <div class="kpi-card"><div class="kpi-ic kpi-sky">${ic('book-open', 'eg-ic-md')}</div><div class="kpi-val">${stats.completedLessons}/${stats.totalLessons}</div><div class="kpi-lbl">ग्रामर धडे</div></div>
          <div class="kpi-card"><div class="kpi-ic kpi-emerald">${ic('brain', 'eg-ic-md')}</div><div class="kpi-val">${stats.vocabMastered}/${stats.vocabTotal}</div><div class="kpi-lbl">पक्के शब्द</div></div>
        </div>

        <div class="card-box">
          <div class="sec-card-title">गेल्या ७ दिवसांचा सराव (XP • एकूण ${stats.totalXp})</div>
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
                    <button type="button" class="btn btn-secondary btn-xs" onclick="EnglishGuruApp.markMistakeResolved('${m.id}')">${ic('check', 'eg-ic-xs')} सुधारली</button>
                  </div>
                  <div class="mb-wrong">${ic('x', 'eg-ic-xs')} ${esc(m.userSentence)}</div>
                  <div class="mb-right">${ic('check', 'eg-ic-xs')} ${esc(m.correctSentence)}</div>
                  ${m.explanationMr ? `<div class="mi-exp">${esc(m.explanationMr)}</div>` : ''}
                  <button type="button" class="btn btn-primary btn-xs" style="margin-top:8px" onclick="EnglishGuruApp.practiceMistakeWithAI('${m.id}')">${ic('bot', 'eg-ic-xs')} यावर AI सराव घ्या</button>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="card-box">
          <div class="sec-card-title">${ic('bot', 'eg-ic-sm')} ऑनलाइन AI शिक्षक सेटिंग्ज (ऐच्छिक)</div>
          <div class="set-sub" style="margin-bottom:10px">AI शिवायही सर्व फ्लुअन्सी लूप, ग्रामर धडे, शब्दबँक व बोलणे-ऐकणे १००% ऑफलाईन चालते. लाईव्ह AI व्हॉईस कॉल व लेखन तपासणीसाठी की जोडा:</div>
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
            <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="EnglishGuruApp.testApiConn()">${ic('plug', 'eg-ic-xs')} कनेक्शन तपासा</button>
          </div>
        </div>

        <div class="card-box">
          <div class="sec-card-title">${ic('volume-2', 'eg-ic-sm')} आवाज व थीम सेटिंग्ज</div>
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
            <button type="button" class="seg-btn ${(p.theme || 'dark') === 'dark' ? 'active' : ''}" onclick="EnglishGuruApp.setTheme('dark')">${ic('moon', 'eg-ic-xs')} डार्क थीम</button>
            <button type="button" class="seg-btn ${p.theme === 'light' ? 'active' : ''}" onclick="EnglishGuruApp.setTheme('light')">${ic('sun', 'eg-ic-xs')} लाईट थीम</button>
          </div>
        </div>

        <div class="card-box">
          <div class="sec-card-title">${ic('hard-drive', 'eg-ic-sm')} डेटा बॅकअप व रिस्टोअर (ऑफलाईन)</div>
          <div class="set-sub" style="margin-bottom:10px">तुमची सर्व प्रगती, फ्लुअन्सी उजळणी, शब्दबँक व चुकांची नोंदवही सुरक्षित ठेवा (API Key बॅकअपमध्ये नसते).</div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1" onclick="EnglishGuruApp.downloadBackup()">${ic('download', 'eg-ic-xs')} बॅकअप घ्या</button>
            <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="document.getElementById('input-import-backup').click()">${ic('upload', 'eg-ic-xs')} रिस्टोअर करा</button>
          </div>
        </div>

        <div class="card-box">
          <div class="sec-card-title">इंग्रजी गुरु (English Guru) v1.1</div>
          <div class="set-sub">सुपरनोव्हा-स्टाईल ५-पायऱ्यांचा फ्लुअन्सी लूप + द्विभाषिक व्हॉईस कॉल ट्यूटर + मुख्य व वाक्प्रचार वेगळे शब्द कार्ड्स.</div>
        </div>
      `;
    },

    async markMistakeResolved(id) { await window.EnglishGuruDB.resolveMistake(id); this.toast('उत्तम! चूक सुधारली म्हणून नोंदवले.'); this.renderProgress(); },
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
      this.toast(key ? 'AI API Key सुरक्षितरीत्या सेव्ह झाली!' : 'API Key काढली — ऑफलाईन मोड सक्रिय.');
      this.renderProgress();
    },
    async testApiConn() {
      await this.saveApiKey();
      showBusy('AI कनेक्शन तपासत आहे...');
      try {
        const reply = await window.AIEngine.testConnection();
        hideBusy(); this.toast(reply, 3800);
      } catch (err) {
        hideBusy(); this.toast(err.message, 4500);
      }
    },
    async setTheme(t) { await window.EnglishGuruDB.saveProfile({ theme: t }); applyTheme(t); this.renderProgress(); },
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
          <button type="button" class="icon-btn sm" onclick="EnglishGuruApp.closeModal()">${ic('x', 'eg-ic-sm')}</button>
        </div>
        <div class="modal-body">${html}</div>
      `;
      bd.classList.remove('hidden');
      md.classList.remove('hidden');
    },

    // =========================================================================
    // UPGRADE 4: GUIDED 'ONE-CLICK DAILY CLASS' FLOW (5 Words -> 1 Rule -> 2-Min Call)
    // =========================================================================
    _stopDailyClassTimer() {
      if (_dcCallTimer) { clearInterval(_dcCallTimer); _dcCallTimer = null; }
    },

    async startDailyClass() {
      const [vocab, lessonMap] = await Promise.all([
        window.EnglishGuruDB.getAllVocab(),
        window.EnglishGuruDB.getAllLessonProgress()
      ]);
      const now = Date.now();
      const unstudied = vocab.filter((w) => !w.srs || !w.srs.lastReviewed);
      const due = vocab.filter((w) => w.srs && w.srs.nextDue > 0 && w.srs.nextDue <= now);
      let picked = unstudied.slice(0, 5);
      if (picked.length < 5) {
        for (const w of due) {
          if (picked.length >= 5) break;
          if (!picked.some((x) => x.id === w.id)) picked.push(w);
        }
      }
      if (picked.length < 5) {
        for (const w of vocab) {
          if (picked.length >= 5) break;
          if (!picked.some((x) => x.id === w.id)) picked.push(w);
        }
      }
      const lessons = window.CurriculumData.LESSONS || [];
      const nextLesson = lessons.find((l) => !lessonMap[l.id]?.completed) || lessons[0];

      this._stopDailyClassTimer();
      _dcActive = true;
      _dcStage = 1;
      _dcWords = picked;
      _dcWordIdx = 0;
      _dcWordFlipped = false;
      _dcLesson = nextLesson;
      _dcLessonQuizIdx = -1;
      _dcLessonFb = null;
      _dcCallTurns = [{
        role: 'ai',
        en: "Welcome to your 2-minute speaking round! Tell me one thing you did today or plan to do this evening.",
        mr: "तुमच्या २ मिनिटांच्या बोलण्याच्या सरावात स्वागत! आज तुम्ही केलेली एक गोष्ट किंवा संध्याकाळचा प्लॅन इंग्रजीत सांगा."
      }];
      _dcCallHints = ["Today I spent time...", "This evening I plan to...", "My day has been busy because..."];
      _dcCallBusy = false;
      _dcCallSec = 120;
      this.renderDailyClassModal();
    },

    _formatSec(sec) {
      const s = Math.max(0, Number(sec) || 0);
      const mm = String(Math.floor(s / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      return `${mm}:${ss}`;
    },

    renderDailyClassModal() {
      if (!_dcActive) return;
      let pct = 10;
      if (_dcStage === 1) pct = Math.round((_dcWordIdx / Math.max(1, _dcWords.length)) * 33);
      else if (_dcStage === 2) pct = 33 + Math.round(((_dcLessonQuizIdx + 1) / 3) * 33);
      else if (_dcStage === 3) pct = 66 + Math.round(((120 - _dcCallSec) / 120) * 30);
      else pct = 100;

      const stepper = `
        <div class="prog-track"><div class="prog-fill" style="width:${Math.min(100, pct)}%"></div></div>
        <div class="dc-stepper">
          <div class="dc-st ${_dcStage === 1 ? 'active' : (_dcStage > 1 ? 'done' : '')}">१. ५ शब्द</div>
          <div class="dc-st ${_dcStage === 2 ? 'active' : (_dcStage > 2 ? 'done' : '')}">२. ग्रामर नियम</div>
          <div class="dc-st ${_dcStage === 3 ? 'active' : (_dcStage > 3 ? 'done' : '')}">३. २ मि. कॉल</div>
        </div>
      `;

      // STAGE 1: 5 NEW WORDS
      if (_dcStage === 1) {
        const w = _dcWords[_dcWordIdx];
        if (!w) { _dcStage = 2; this.renderDailyClassModal(); return; }
        const ex0 = w.examples && w.examples[0];
        this.openModal(`दैनिक क्लास • शब्द (${_dcWordIdx + 1}/${_dcWords.length})`, `
          ${stepper}
          <div class="srs-card ${_dcWordFlipped ? 'flipped' : ''}" onclick="EnglishGuruApp.flipDailyWord()">
            <div class="srs-lvl">${esc(w.level || 'A2')} • ${esc(w.pos || '')}</div>
            <div class="srs-word">${esc(w.word)}</div>
            <div class="srs-pron">${esc(w.marathiPron || '')} ${esc(w.ipa || '')}</div>
            <div style="display:flex;gap:8px;margin-top:12px" onclick="event.stopPropagation()">
              <button type="button" class="btn btn-secondary btn-sm" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'))">${ic('volume-2', 'eg-ic-xs')} उच्चार</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(w.word)}'), {slow:true})">${ic('gauge', 'eg-ic-xs')} हळू</button>
            </div>
            ${_dcWordFlipped ? `
              <div class="srs-reveal">
                <div class="mp-kicker">मुख्य अर्थ (Primary Meaning)</div>
                <div class="srs-meaning">${esc(w.meaningMr)}</div>
                ${w.memoryHookMr ? `<div class="srs-hook">${ic('lightbulb', 'eg-ic-xs')} ${esc(w.memoryHookMr)}</div>` : ''}
                ${ex0 ? `<div class="srs-ex" onclick="event.stopPropagation();VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(ex0.en)}'))"><strong>${ic('volume-2', 'eg-ic-xs')} ${esc(ex0.en)}</strong><div>${esc(ex0.mr)}</div></div>` : ''}
              </div>
            ` : '<div class="srs-tap-hint">अर्थ व उदाहरण पाहण्यासाठी कार्डवर टॅप करा</div>'}
          </div>
          ${_dcWordFlipped ? `
            <div class="wd-srs-row" style="margin-top:14px">
              <button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="EnglishGuruApp.nextDailyWord(3)">पुन्हा पाहू</button>
              <button type="button" class="btn btn-primary btn-sm" style="flex:1.4" onclick="EnglishGuruApp.nextDailyWord(5)">${ic('check', 'eg-ic-xs')} समजलं • पुढे</button>
            </div>
          ` : `
            <button type="button" class="btn btn-primary btn-block" style="margin-top:14px" onclick="EnglishGuruApp.flipDailyWord()">अर्थ पहा</button>
          `}
        `);
        return;
      }

      // STAGE 2: 1 QUICK GRAMMAR RULE + 2 QUICK CHECK QUESTIONS
      if (_dcStage === 2) {
        const l = _dcLesson;
        if (!l) { this.startDailyCallStage(); return; }
        const quickQs = (l.exercises || []).filter((x) => x.type === 'mcq').slice(0, 2);

        if (_dcLessonQuizIdx < 0) {
          this.openModal(`दैनिक क्लास • ग्रामर नियम`, `
            ${stepper}
            <div class="lesson-badge-row"><span class="lvl-tag lvl-${l.level}">${l.level}</span><strong>${esc(l.titleMr)}</strong></div>
            <div class="formula-box">
              <div class="l-sec-lbl">वाक्यरचना सूत्र (Formula)</div>
              <pre class="formula-pre">${esc(l.formula)}</pre>
            </div>
            <div class="l-box">
              <div class="l-text">${esc(l.explanationMr)}</div>
            </div>
            <div class="l-box">
              <div class="l-sec-lbl">उदाहरणे (ऐकण्यासाठी टॅप करा)</div>
              ${(l.examples || []).slice(0, 3).map((ex) => `
                <div class="ex-row" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(ex.en)}'))">
                  <div class="ex-en">${ic('volume-2', 'eg-ic-xs')} ${esc(ex.en)}</div>
                  <div class="ex-mr">${esc(ex.mr)}</div>
                </div>
              `).join('')}
            </div>
            <button type="button" class="btn btn-primary btn-block" onclick="EnglishGuruApp.startDailyGrammarCheck()">
              ${quickQs.length ? `झटपट सराव (${quickQs.length} प्रश्न)` : 'पुढे: मीरासोबत २ मिनिटे कॉल'} ${ic('chevron-right', 'eg-ic-xs')}
            </button>
          `);
          return;
        }

        const q = quickQs[_dcLessonQuizIdx];
        if (!q) { this.startDailyCallStage(); return; }
        this.openModal(`ग्रामर सराव (${_dcLessonQuizIdx + 1}/${quickQs.length})`, `
          ${stepper}
          <div class="quiz-prompt">${esc(q.promptMr)}</div>
          <div class="quiz-opts">
            ${q.options.map((opt, idx) => `
              <button type="button" class="quiz-opt-btn ${_dcLessonFb ? (idx === q.answer ? 'correct' : (idx === _dcLessonFb.chosen ? 'wrong' : '')) : ''}" ${_dcLessonFb ? 'disabled' : ''} onclick="EnglishGuruApp.answerDailyGrammar(${idx})">${esc(opt)}</button>
            `).join('')}
          </div>
          ${_dcLessonFb ? `
            <div class="fb-card ${_dcLessonFb.ok ? 'ok' : 'err'}">
              <div class="fb-title">${_dcLessonFb.ok ? `${ic('check-circle', 'eg-ic-xs')} एकदम बरोबर!` : `${ic('x-circle', 'eg-ic-xs')} योग्य उत्तर पहा`}</div>
              <div class="fb-exp">${esc(_dcLessonFb.explainMr)}</div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:12px" onclick="EnglishGuruApp.nextDailyGrammarStep()">
                ${_dcLessonQuizIdx + 1 < quickQs.length ? 'पुढचा प्रश्न' : 'पुढे: मीरासोबत २ मिनिटे कॉल'} ${ic('chevron-right', 'eg-ic-xs')}
              </button>
            </div>
          ` : ''}
        `);
        return;
      }

      // STAGE 3: 2-MINUTE AI VOICE CALL WITH MEERA
      if (_dcStage === 3) {
        const vState = window.VoiceEngine.getState ? window.VoiceEngine.getState() : 'idle';
        const userTurns = _dcCallTurns.filter((t) => t.role === 'user').length;
        this.openModal(`दैनिक क्लास • मीरासोबत कॉल`, `
          ${stepper}
          <div id="meera-dc-stage" class="meera-call-stage compact ${vState === 'speaking' ? 'is-speaking' : (vState === 'listening' ? 'is-listening' : '')}" data-meera-live="1" data-idle-label="Meera (AI Coach) • बोलण्यासाठी माईक दाबा">
            <div class="meera-av-ring sm">
              <span class="meera-pulse-ring r1"></span>
              ${meeraAvatarSvg('sm')}
            </div>
            <div class="meera-call-info">
              <div class="meera-name-row">
                <span class="meera-name">Meera (AI Coach)</span>
                <span id="dc-timer-pill" class="dc-timer-pill">${ic('clock', 'eg-ic-xs')} <span>${this._formatSec(_dcCallSec)}</span></span>
              </div>
              <div class="meera-status-row">
                <span class="meera-live-status">${vState === 'listening' ? 'तुमचं ऐकत आहे...' : (vState === 'speaking' ? 'मीरा बोलत आहे...' : 'बोलण्यासाठी माईक दाबा')}</span>
                ${renderMeeraWaveform()}
              </div>
            </div>
          </div>

          <div class="call-feed" id="dc-call-feed">
            ${_dcCallTurns.map((t) => {
              if (t.role === 'user') {
                return `
                  <div class="call-turn-group user">
                    <div class="call-turn user"><div class="ct-user-txt">${esc(t.text)}</div></div>
                    ${t.feedbackCard ? renderMistakeDiffCard(t.feedbackCard) : ''}
                  </div>
                `;
              }
              return `
                <div class="call-turn-group ai">
                  <div class="call-turn ai">
                    <div class="ct-en" onclick="VoiceEngine.speak(decodeURIComponent('${encodeURIComponent(t.en)}'))">${ic('volume-2', 'eg-ic-xs')} ${esc(t.en)}</div>
                    ${t.mr ? `<div class="ct-mr">${esc(t.mr)}</div>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
            ${_dcCallBusy ? `<div class="call-turn ai"><div class="ct-mr eg-inline">${meeraAvatarSvg('xs')} मीरा उत्तर तयार करत आहे...</div></div>` : ''}
          </div>

          ${_dcCallHints.length ? `
            <div class="hint-chips-wrap" style="margin-top:8px">
              <div class="hint-chips-row">
                ${_dcCallHints.slice(0, 3).map((h) => `
                  <button type="button" class="hint-chip" onclick="EnglishGuruApp.applyDailyCallHint(decodeURIComponent('${encodeURIComponent(h)}'))">${esc(h)}</button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div class="bilingual-mic-row">
            <button type="button" class="btn btn-primary" style="flex:1.4" ${_dcCallBusy ? 'disabled' : ''} onclick="EnglishGuruApp.speakInDailyClass('en')">${ic('mic', 'eg-ic-xs')} इंग्रजीत बोला</button>
            <button type="button" class="btn btn-secondary" style="flex:1" ${_dcCallBusy ? 'disabled' : ''} onclick="EnglishGuruApp.speakInDailyClass('mr')">${ic('languages', 'eg-ic-xs')} मराठीत मदत</button>
          </div>
          <div style="display:flex;gap:6px;margin-top:8px">
            <input id="dc-call-input" type="text" class="input" placeholder="किंवा इथे टाईप करून पाठवा..." onkeydown="if(event.key==='Enter')EnglishGuruApp.sendDailyCallText()" />
            <button type="button" class="btn btn-secondary btn-sm" ${_dcCallBusy ? 'disabled' : ''} onclick="EnglishGuruApp.sendDailyCallText()">पाठवा</button>
          </div>
          <button type="button" class="btn ${userTurns >= 2 || _dcCallSec === 0 ? 'btn-primary' : 'btn-secondary'} btn-block" style="margin-top:12px" onclick="EnglishGuruApp.finishDailyClass()">
            ${ic('check', 'eg-ic-xs')} आजचा क्लास पूर्ण करा (+60 XP)
          </button>
        `);
        const df = $('dc-call-feed');
        if (df) df.scrollTop = df.scrollHeight;
        return;
      }

      // STAGE 4: DAILY CLASS COMPLETE
      this.openModal('आजचा क्लास पूर्ण!', `
        ${stepper}
        <div class="result-hero">
          <div class="rh-badge">+60</div>
          <div class="rh-score">शाब्बास! आजचा १५ मिनिटांचा क्लास पूर्ण!</div>
          <div class="rh-sub">तुम्ही ५ नवीन शब्द, १ ग्रामर नियम आणि मीरासोबत बोलण्याचा सराव यशस्वीरीत्या पूर्ण केला आहे. उद्या पुन्हा भेटूया!</div>
          <button type="button" class="btn btn-primary btn-block" style="margin-top:18px" onclick="EnglishGuruApp.closeModal();EnglishGuruApp.renderToday()">छान! होमवर परत चला</button>
        </div>
      `);
    },

    flipDailyWord() { _dcWordFlipped = true; this.renderDailyClassModal(); },
    async nextDailyWord(q) {
      const w = _dcWords[_dcWordIdx];
      if (w) await window.EnglishGuruDB.reviewVocabWord(w.id, q);
      _dcWordIdx++;
      _dcWordFlipped = false;
      if (_dcWordIdx >= _dcWords.length) {
        _dcStage = 2;
      }
      this.renderDailyClassModal();
    },

    startDailyGrammarCheck() {
      const quickQs = (_dcLesson?.exercises || []).filter((x) => x.type === 'mcq').slice(0, 2);
      if (!quickQs.length) { this.startDailyCallStage(); return; }
      _dcLessonQuizIdx = 0;
      _dcLessonFb = null;
      this.renderDailyClassModal();
    },

    async answerDailyGrammar(chosenIdx) {
      const quickQs = (_dcLesson?.exercises || []).filter((x) => x.type === 'mcq').slice(0, 2);
      const q = quickQs[_dcLessonQuizIdx];
      if (!q) return;
      const ok = chosenIdx === q.answer;
      if (!ok) {
        await window.EnglishGuruDB.recordMistake({ topic: _dcLesson.topicTag || 'grammar', userSentence: q.options[chosenIdx], correctSentence: q.options[q.answer], explanationMr: q.explainMr });
      }
      await window.EnglishGuruDB.logDailyActivity({ exercisesDone: 1, xp: ok ? 10 : 4 });
      _dcLessonFb = { ok, chosen: chosenIdx, explainMr: q.explainMr };
      this.renderDailyClassModal();
    },

    nextDailyGrammarStep() {
      const quickQs = (_dcLesson?.exercises || []).filter((x) => x.type === 'mcq').slice(0, 2);
      _dcLessonFb = null;
      _dcLessonQuizIdx++;
      if (_dcLessonQuizIdx >= quickQs.length) {
        this.startDailyCallStage();
      } else {
        this.renderDailyClassModal();
      }
    },

    startDailyCallStage() {
      _dcStage = 3;
      this._stopDailyClassTimer();
      _dcCallSec = 120;
      _dcCallTimer = setInterval(() => {
        if (!_dcActive || _dcStage !== 3) { this._stopDailyClassTimer(); return; }
        if (_dcCallSec > 0) {
          _dcCallSec--;
          const pillSpan = document.querySelector('#dc-timer-pill span');
          if (pillSpan) pillSpan.textContent = this._formatSec(_dcCallSec);
        } else {
          this._stopDailyClassTimer();
        }
      }, 1000);
      this.renderDailyClassModal();
      const p = window.EnglishGuruDB.getProfileSync();
      if (p.autoSpeakCall !== false && _dcCallTurns[0]) window.VoiceEngine.speak(_dcCallTurns[0].en);
    },

    applyDailyCallHint(hintText) {
      const inp = $('dc-call-input');
      if (!inp) return;
      const clean = String(hintText || '').replace(/\.{3}$/, '').trim();
      inp.value = clean ? clean + ' ' : '';
      inp.focus();
    },

    speakInDailyClass(langMode) {
      const lang = langMode === 'mr' ? 'mr-IN' : null;
      this.toast(langMode === 'mr' ? 'मराठीत प्रश्न विचारा...' : 'इंग्रजीत बोला...', 1800);
      window.VoiceEngine.startListening(lang, async (res) => {
        if (!res.ok) return this.toast(res.error, 3000);
        await this.processDailyCallTurn(res.text);
      });
    },

    async sendDailyCallText() {
      const inp = $('dc-call-input');
      const txt = (inp?.value || '').trim();
      if (!txt || _dcCallBusy) return;
      if (inp) inp.value = '';
      await this.processDailyCallTurn(txt);
    },

    async processDailyCallTurn(userText) {
      const userTurn = { role: 'user', text: userText, feedbackCard: null };
      _dcCallTurns.push(userTurn);
      _dcCallBusy = true;
      this.renderDailyClassModal();

      const onlineAI = window.AIEngine.hasApiKey() && navigator.onLine;
      if (onlineAI) {
        try {
          const res = await window.AIEngine.sendVoiceCallTurn(userText, _dcCallTurns.slice(0, -1), {
            title: '2-Minute Daily Class Call',
            patternFocus: _dcLesson ? _dcLesson.titleMr : 'Natural daily spoken English'
          });
          if (res.hasMistake && res.correctionEn && userText.trim().toLowerCase() !== String(res.correctionEn).trim().toLowerCase()) {
            userTurn.feedbackCard = {
              userSentence: userText.trim(),
              correctSentence: String(res.correctionEn).trim(),
              naturalEn: String(res.naturalEn || '').trim(),
              noteMr: String(res.indianTrapNoteMr || '').trim()
            };
          } else {
            const offFb = analyzeOfflineMistake(userText);
            if (offFb) userTurn.feedbackCard = offFb;
          }
          const replyEn = res.replyEn || "That sounds great! What else happened today?";
          _dcCallTurns.push({ role: 'ai', en: replyEn, mr: res.replyMr || '' });
          _dcCallHints = (Array.isArray(res.hintChips) && res.hintChips.length >= 2)
            ? res.hintChips.slice(0, 3)
            : getSmartHintChips(replyEn, 'daily', null);
          window.VoiceEngine.speak(replyEn);
        } catch (err) {
          const offFb = analyzeOfflineMistake(userText);
          if (offFb) userTurn.feedbackCard = offFb;
          _dcCallTurns.push({ role: 'ai', en: "Good try! Tell me one more thing about your plan for tomorrow.", mr: "छान प्रयत्न! उद्याच्या नियोजनाबद्दल आणखी एक वाक्य इंग्रजीत सांगा." });
          _dcCallHints = ["Tomorrow I want to...", "First, I will...", "I'm looking forward to..."];
        }
      } else {
        const offFb = analyzeOfflineMistake(userText);
        if (offFb) userTurn.feedbackCard = offFb;
        const offlineFollowups = [
          { en: "Nice! Why do you enjoy doing that?", mr: "छान! तुम्हाला ते करायला का आवडतं?", hints: ["I enjoy it because...", "It helps me relax when...", "I've been doing it for..."] },
          { en: "That's interesting! What is one goal you want to achieve this week?", mr: "छान वाटलं! या आठवड्यात तुम्हाला कोणतं एक ध्येय पूर्ण करायचं आहे?", hints: ["This week I want to...", "My main goal is to...", "I plan to finish..."] },
          { en: "Awesome job speaking today! Ready to complete your daily class?", mr: "आज खूप छान बोललात! आजचा क्लास पूर्ण करायला तयार आहात का?", hints: ["Yes, I feel more confident now!", "Today's practice was helpful!"] }
        ];
        const idx = Math.min(_dcCallTurns.filter((t) => t.role === 'user').length - 1, offlineFollowups.length - 1);
        const nxt = offlineFollowups[Math.max(0, idx)];
        _dcCallTurns.push({ role: 'ai', en: nxt.en, mr: nxt.mr });
        _dcCallHints = nxt.hints;
        window.VoiceEngine.speak(nxt.en);
      }

      _dcCallBusy = false;
      this.renderDailyClassModal();
    },

    async finishDailyClass() {
      this._stopDailyClassTimer();
      await window.EnglishGuruDB.logDailyActivity({ speakingDone: 1, exercisesDone: 1, xp: 60 });
      _dcStage = 4;
      this.renderDailyClassModal();
    },

    closeModal() {
      this._stopDailyClassTimer();
      _dcActive = false;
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

  window.__egBackPressed = function () {
    const md = $('app-modal');
    if (md && !md.classList.contains('hidden')) { App.closeModal(); return 'handled'; }
    if (_curView !== 'today') { App.showView('today'); return 'handled'; }
    return 'exit';
  };

  window.EnglishGuruApp = App;
  document.addEventListener('DOMContentLoaded', () => App.init());
})();
