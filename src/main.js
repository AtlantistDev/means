import './style.css';
import { marked } from 'marked';
import hljs from 'highlight.js';

// ============================================================
// QBox.AI v2.0 — Ultra Premium Multi-Model Chat
// Features: Voice Input, Command Palette, Personas, Library,
//           Reactions, Focus Mode, Response Metadata
// ============================================================

// ===== PROVIDER DETECTION =====
const PROVIDER_DEFINITIONS = {
  'OpenAI': {
    badge: 'badge-openai', color: '#10a37f',
    keywords: ['gpt', 'o1', 'o3', 'o4', 'davinci', 'chatgpt'],
    logo: `<span class="prov-logo" style="background:#10a37f;color:#fff">⬡</span>`,
  },
  'Anthropic': {
    badge: 'badge-anthropic', color: '#cc8657',
    keywords: ['claude'],
    logo: `<span class="prov-logo" style="background:#cc8657;color:#fff">A</span>`,
  },
  'Google': {
    badge: 'badge-google', color: '#4285f4',
    keywords: ['gemma', 'gemini', 'palm', 'bard'],
    logo: `<span class="prov-logo" style="background:#4285f4;color:#fff">G</span>`,
  },
  'DeepSeek': {
    badge: 'badge-deepseek', color: '#4fc3f7', keywords: ['deepseek'],
    logo: `<span class="prov-logo" style="background:#4fc3f7;color:#0d1117">🐋</span>`,
  },
  'Meta': {
    badge: 'badge-meta', color: '#0081fb', keywords: ['llama'],
    logo: `<span class="prov-logo" style="background:#0081fb;color:#fff">∞</span>`,
  },
  'Qwen': {
    badge: 'badge-qwen', color: '#6246ea', keywords: ['qwen', 'qwq'],
    logo: `<span class="prov-logo" style="background:#6246ea;color:#fff">Q</span>`,
  },
  'Mistral': {
    badge: 'badge-mistral', color: '#ff7e38', keywords: ['mistral', 'mixtral', 'codestral', 'pixtral', 'ministral', 'devstral'],
    logo: `<span class="prov-logo" style="background:#ff7e38;color:#fff">M</span>`,
  },
  'Cohere': {
    badge: 'badge-cohere', color: '#f45d5d', keywords: ['command-r', 'command-a', 'aya'],
    logo: `<span class="prov-logo" style="background:#f45d5d;color:#fff">C</span>`,
  },
  'NVIDIA': {
    badge: 'badge-nvidia', color: '#76b900', keywords: ['nemotron', 'nvidia'],
    logo: `<span class="prov-logo" style="background:#76b900;color:#fff">N</span>`,
  },
  'xAI': {
    badge: 'badge-xai', color: '#e4e4e4', keywords: ['grok'],
    logo: `<span class="prov-logo" style="background:#222;color:#fff;border:1px solid #555">𝕏</span>`,
  },
  'Perplexity': {
    badge: 'badge-perplexity', color: '#20b2aa', keywords: ['pplx', 'sonar'],
    logo: `<span class="prov-logo" style="background:#20b2aa;color:#0d1117">P</span>`,
  },
};

function detectProvider(modelId) {
  const lower = (modelId || '').toLowerCase();
  for (const [name, def] of Object.entries(PROVIDER_DEFINITIONS)) {
    if (def.keywords.some(kw => lower.includes(kw))) return name;
  }
  return null;
}

function getProviderInfo(providerName) {
  return PROVIDER_DEFINITIONS[providerName] || {
    badge: 'badge-custom', color: '#c96442', keywords: [],
    logo: `<span class="prov-logo" style="background:#c96442;color:#fff">✦</span>`,
  };
}

// ===== PERSONAS =====
const PERSONAS = [
  { id: 'default', emoji: '✨', name: 'Default', prompt: '' },
  { id: 'developer', emoji: '👨‍💻', name: 'Developer', prompt: 'You are an expert software engineer. Provide clean, well-documented code. Use best practices and explain your technical decisions. Format code in appropriate code blocks.' },
  { id: 'writer', emoji: '✍️', name: 'Writer', prompt: 'You are a professional writer with expertise in clear, engaging prose. Focus on grammar, style, and narrative flow. Provide creative and polished writing.' },
  { id: 'analyst', emoji: '📊', name: 'Analyst', prompt: 'You are a data analyst expert. Provide structured, data-driven responses with clear insights. Use tables and numbered lists for clarity.' },
  { id: 'creative', emoji: '🎨', name: 'Creative', prompt: 'You are a creative genius. Think outside the box, provide unique ideas, and approach problems from unexpected angles. Be bold and imaginative.' },
  { id: 'tutor', emoji: '📚', name: 'Tutor', prompt: 'You are a patient and thorough tutor. Break down complex topics into simple steps. Use analogies and examples. Check understanding frequently.' },
  { id: 'translator', emoji: '🌐', name: 'Translator', prompt: 'You are an expert translator and linguist. Provide accurate translations while preserving meaning, tone, and cultural nuances.' },
];

// ===== COMMAND PALETTE COMMANDS =====
const COMMANDS = [
  { id: 'new-chat', icon: '✨', name: 'New Chat', desc: 'Start a fresh conversation', kbd: 'Ctrl+N', action: () => createNewConversation() },
  { id: 'focus', icon: '🧘', name: 'Toggle Focus Mode', desc: 'Enter distraction-free mode', kbd: 'Ctrl+Shift+F', action: () => toggleFocusMode() },
  { id: 'export', icon: '📤', name: 'Export Chat', desc: 'Download as Markdown', action: () => window.__exportChat() },
  { id: 'clear', icon: '🗑️', name: 'Clear Messages', desc: 'Delete all messages in current chat', action: () => clearCurrentChat() },
  { id: 'search', icon: '🔍', name: 'Search Chats', desc: 'Search conversation history', action: () => focusSidebarSearch() },
  { id: 'settings', icon: '⚙️', name: 'Open Settings', desc: 'Manage providers and models', action: () => { state.settingsOpen = true; render(); } },
  { id: 'library', icon: '📚', name: 'Prompt Library', desc: 'Browse saved prompts', kbd: 'Ctrl+L', action: () => { state.promptLibraryOpen = true; render(); } },
  { id: 'voice', icon: '🎤', name: 'Voice Input', desc: 'Start voice dictation', action: () => toggleVoiceInput() },
  { id: 'sidebar', icon: '📋', name: 'Toggle Sidebar', desc: 'Show/hide sidebar', kbd: 'Ctrl+B', action: () => { state.sidebarOpen = !state.sidebarOpen; render(); } },
];

// ===== DEFAULTS =====
const SYSTEM_MODEL_ALIAS = 'Queen SH4 (Default Models From QBox.AI)';
const SYSTEM_MODEL_REAL = 'openai/gpt-4o-mini';

// ===== STATE =====
let savedProviders = JSON.parse(localStorage.getItem('swift_providers') || '[]');

// Hard reset for version 2.2 to ensure zero providers + Queen SH4 default
if (localStorage.getItem('qbox_v2_2_reset') !== 'true') {
  savedProviders = [];
  localStorage.setItem('swift_providers', '[]');
  localStorage.setItem('qbox_v2_2_reset', 'true');
  localStorage.removeItem('swift_model');
  localStorage.removeItem('swift_provider');
}

let state = {
  conversations: JSON.parse(localStorage.getItem('swift_conversations') || '[]'),
  activeConversationId: null,
  selectedModel: localStorage.getItem('swift_model') || SYSTEM_MODEL_ALIAS,
  selectedProviderId: localStorage.getItem('swift_provider') || 'system_hidden',
  systemPrompt: localStorage.getItem('swift_system_prompt') || '',
  chatMode: localStorage.getItem('swift_mode') || 'fast',
  activePersona: localStorage.getItem('swift_persona') || 'default',
  isStreaming: false,
  abortController: null,
  sidebarOpen: window.innerWidth > 768,
  modelDropdownOpen: false,
  systemPromptOpen: false,
  personaPanelOpen: false,
  settingsOpen: false,
  settingsTab: 'providers',
  previewOpen: false,
  previewCode: '',
  commandPaletteOpen: false,
  promptLibraryOpen: false,
  focusMode: false,
  voiceRecording: false,
  currentView: 'chat',
  providers: savedProviders,
  fetchingModels: false,
  pendingAttachments: [],
  searchQuery: '',
  promptLibrary: JSON.parse(localStorage.getItem('swift_prompt_library') || '[]'),
  messageReactions: JSON.parse(localStorage.getItem('swift_reactions') || '{}'),
  auth: {
    user: JSON.parse(localStorage.getItem('qbox_user') || 'null'),
    token: localStorage.getItem('qbox_token') || null,
    anonId: localStorage.getItem('qbox_anon') || (() => { const h = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).substr(2); localStorage.setItem('qbox_anon', h); return h; })(),
  },
  authModalOpen: false,
  authTab: 'login', // 'login' or 'register'
  authError: '',
};

function saveState() {
  localStorage.setItem('swift_conversations', JSON.stringify(state.conversations));
  localStorage.setItem('swift_model', state.selectedModel);
  localStorage.setItem('swift_provider', state.selectedProviderId);
  localStorage.setItem('swift_system_prompt', state.systemPrompt);
  localStorage.setItem('swift_mode', state.chatMode);
  localStorage.setItem('swift_persona', state.activePersona);
  localStorage.setItem('swift_providers', JSON.stringify(state.providers));
  localStorage.setItem('swift_prompt_library', JSON.stringify(state.promptLibrary));
  localStorage.setItem('swift_reactions', JSON.stringify(state.messageReactions));
}

function getActiveConversation() { return state.conversations.find(c => c.id === state.activeConversationId); }
function getActiveProvider() { return state.providers.find(p => p.id === state.selectedProviderId) || state.providers[0]; }
function getActivePersona() { return PERSONAS.find(p => p.id === state.activePersona) || PERSONAS[0]; }

function getAllModels() {
  const models = [{ id: SYSTEM_MODEL_ALIAS, providerId: 'system_hidden', providerName: 'System Default', provider: 'Custom' }];
  for (const provider of state.providers) {
    for (const model of (provider.models || [])) {
      models.push({ ...model, providerId: provider.id, providerName: provider.name });
    }
  }
  return models;
}

function getModelGroups() {
  const groups = {};
  for (const model of getAllModels()) {
    const detected = model.provider || detectProvider(model.id) || 'Custom';
    if (!groups[detected]) groups[detected] = { info: getProviderInfo(detected), models: [] };
    groups[detected].models.push(model);
  }
  return groups;
}

function getSelectedModelProvider() {
  const found = getAllModels().find(m => m.id === state.selectedModel);
  return found ? state.providers.find(p => p.id === found.providerId) : getActiveProvider();
}

// ===== PROXY =====
async function proxyFetch(url, options = {}) {
  const parsed = new URL(url);
  const headers = { ...(options.headers || {}), 'HTTP-Referer': window.location.href, 'X-Title': 'QBox.AI' };
  headers['x-proxy-target'] = `${parsed.protocol}//${parsed.host}`;
  headers['x-proxy-path'] = `${parsed.pathname}${parsed.search}`;
  headers['x-anon-id'] = state.auth.anonId;
  if (state.auth.token) headers['x-internal-token'] = state.auth.token;
  
  const cleanOptions = { ...options };
  delete cleanOptions.headers; // Prevent duplicate header merging issues
  
  const res = await fetch('/api/proxy', { ...cleanOptions, headers });
  if (res.status === 402) {
    const data = await res.json().catch(() => ({}));
    state.authModalOpen = true;
    state.authError = data.error || 'Usage limit reached. Please login or register to continue.';
    render();
    throw new Error(data.error || 'Limit reached');
  }
  return res;
}

// ===== AUTH API =====
async function handleAuthSubmit(e) {
  e.preventDefault();
  const username = document.getElementById('authUsername')?.value;
  const password = document.getElementById('authPassword')?.value;
  if (!username || !password) return;
  state.authError = ''; render();

  try {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: state.authTab, username, password })
    });
    const data = await res.json();

    if (!res.ok) {
      state.authError = data.error || 'Authenication failed';
    } else {
      if (state.authTab === 'register') {
        state.authTab = 'login';
        state.authError = 'Registration successful. Please login.';
      } else {
        state.auth.token = data.token;
        state.auth.user = { username: data.username };
        localStorage.setItem('qbox_token', data.token);
        localStorage.setItem('qbox_user', JSON.stringify(state.auth.user));
        state.authModalOpen = false;
        showToast('Login successful', 'success');
      }
    }
  } catch (err) {
    state.authError = 'Network error connecting to auth server.';
  }
  render();
}

function handleLogout() {
  state.auth.token = null;
  state.auth.user = null;
  localStorage.removeItem('qbox_token');
  localStorage.removeItem('qbox_user');
  showToast('Logged out', 'success');
  render();
}

window.__handleAuthSubmit = handleAuthSubmit;
window.__handleLogout = handleLogout;
window.__setAuthTab = (t) => { state.authTab = t; state.authError = ''; render(); };
window.__openAuthModal = () => { state.authModalOpen = true; state.authError = ''; render(); };
window.__closeAuthModal = () => { state.authModalOpen = false; render(); };


// ===== FETCH MODELS =====
async function fetchModelsFromProvider(provider) {
  try {
    state.fetchingModels = true;
    render();
    const fetchM = async (baseUrl) => {
      const url = `${baseUrl.replace(/\/+$/, '')}/models`;
      const res = await proxyFetch(url, { headers: { 'Authorization': `Bearer ${provider.apiKey}` } });
      if (!res.ok) return { ok: false };
      const ct = res.headers.get('content-type');
      if (!ct || !ct.includes('json')) return { ok: false };
      return { ok: true, data: await res.json() };
    };
    let result = await fetchM(provider.baseUrl);
    if (!result.ok) {
      const base = provider.baseUrl.replace(/\/+$/, '');
      const r2 = await fetchM(`${base}/v1`);
      if (r2.ok) { result = r2; provider.baseUrl = `${base}/v1`; }
    }
    if (!result.ok) throw new Error('Cannot fetch models');
    const list = result.data.data || result.data.models || [];
    provider.models = list.map(m => ({ id: m.id, provider: detectProvider(m.id), ownedBy: m.owned_by || '' })).sort((a, b) => a.id.localeCompare(b.id));
    saveState();
    showToast(`✅ ${provider.models.length} models loaded from ${provider.name}`, 'success');
  } catch (e) {
    showToast(`❌ Failed: ${e.message}`, 'error');
  } finally {
    state.fetchingModels = false;
    render();
  }
}

// ===== MARKDOWN =====
marked.setOptions({
  breaks: true, gfm: true, highlight: (code, lang) => {
    if (lang && hljs.getLanguage(lang)) try { return hljs.highlight(code, { language: lang }).value; } catch { }
    try { return hljs.highlightAuto(code).value; } catch { } return code;
  }
});

const renderer = new marked.Renderer();
renderer.code = function (codeObj) {
  const text = typeof codeObj === 'object' ? codeObj.text : codeObj;
  const lang = typeof codeObj === 'object' ? codeObj.lang : arguments[1];
  const langDisplay = lang || 'code';
  const videoExts = ['.mp4', '.webm', '.ogg', '.mov'];
  const trimmed = text.trim();
  if (videoExts.some(ext => trimmed.endsWith(ext)) && trimmed.startsWith('http'))
    return `<div class="media-preview-wrapper"><video src="${trimmed}" controls class="generated-video"></video></div>`;
  let highlighted;
  try { highlighted = lang && hljs.getLanguage(lang) ? hljs.highlight(text, { language: lang }).value : hljs.highlightAuto(text).value; }
  catch { highlighted = text; }
  const enc = btoa(unescape(encodeURIComponent(text)));
  const isHtml = ['html', 'xml', 'svg'].includes(langDisplay.toLowerCase());
  const preview = isHtml ? `<button class="copy-code-btn" onclick="window.__previewCode('${enc}')">👁️ Preview</button>` : '';
  return `<div class="code-block-wrapper"><div class="code-header"><span>${langDisplay}</span><div style="display:flex;gap:5px">${preview}<button class="copy-code-btn" onclick="window.__copyCode(this,'${enc}')">📋 Copy</button></div></div><pre><code class="hljs language-${langDisplay}">${highlighted}</code></pre></div>`;
};
marked.use({ renderer });

function renderMarkdown(text) {
  // Normalize AI math blocks [ ... ] and ( ... ) used by some models
  let mathText = text.replace(/\[\n([\s\S]*?)\n\]/g, '\\[$1\\]')
                     .replace(/\(\n([\s\S]*?)\n\)/g, '\\($1\\)');
  let html = marked.parse(mathText);
  ['.mp4', '.webm', '.ogg', '.mov'].forEach(ext => {
    html = html.replace(new RegExp(`<a href="(https?://[^"]+${ext}[^"]*)">[^<]+</a>`, 'gi'), (_, url) =>
      `<div class="media-preview-wrapper"><video src="${url}" controls class="generated-video"></video></div>`);
  });
  ['.zip', '.rar', '.7z', '.tar', '.gz'].forEach(ext => {
    html = html.replace(new RegExp(`<a href="(https?://[^"]+${ext}[^"]*)">([ ^<]+)</a>`, 'gi'), (_, url, label) =>
      `<div class="archive-download-card"><div class="archive-icon">${icons.fileArchive}</div><div class="archive-info"><div class="archive-name">${label}</div><div class="archive-type">Archive (${ext.toUpperCase()})</div></div><a href="${url}" download class="archive-download-btn">${icons.download}</a></div>`);
  });
  return html;
}

// ===== GLOBAL HANDLERS =====
window.__previewCode = (b64) => { try { state.previewCode = decodeURIComponent(escape(atob(b64))); state.previewOpen = true; render(); } catch { } };
window.__closePreview = () => { state.previewOpen = false; render(); };
window.__copyCode = (btn, b64) => { try { navigator.clipboard.writeText(decodeURIComponent(escape(atob(b64)))); btn.textContent = '✅ Copied!'; setTimeout(() => btn.textContent = '📋 Copy', 2000); } catch { btn.textContent = '❌ Failed'; setTimeout(() => btn.textContent = '📋 Copy', 2000); } };
window.__copyMessage = (idx) => { const c = getActiveConversation(); if (!c?.messages[idx]) return; const t = getTextFromContent(c.messages[idx].content); navigator.clipboard.writeText(t).then(() => showToast('📋 Copied!', 'success')); };
window.__regenerate = () => { const c = getActiveConversation(); if (!c || c.messages.length < 2) return; if (c.messages[c.messages.length - 1].role === 'assistant') { c.messages.pop(); const last = [...c.messages].reverse().find(m => m.role === 'user'); if (last) { const t = getTextFromContent(last.content); c.messages.pop(); saveState(); sendMessage(t); } } };
window.__exportChat = () => { const c = getActiveConversation(); if (!c) return; let md = `# ${c.title}\n\n**Model:** ${c.model || '?'}\n**Date:** ${new Date(c.createdAt).toLocaleDateString()}\n\n---\n\n`; for (const m of c.messages) { if (m.role === 'system') continue; md += `### ${m.role === 'user' ? '👤 You' : '🤖 AI'}\n\n${getTextFromContent(m.content)}\n\n---\n\n`; } const b = new Blob([md], { type: 'text/markdown' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${c.title.replace(/[^a-z0-9]/gi, '_')}.md`; a.click(); URL.revokeObjectURL(a.href); showToast('📤 Exported!', 'success'); };
window.__pinConversation = (id) => { const c = state.conversations.find(x => x.id === id); if (c) { c.pinned = !c.pinned; saveState(); render(); } };
window.__reactMessage = (convId, idx, type) => { const key = `${convId}_${idx}`; if (state.messageReactions[key] === type) delete state.messageReactions[key]; else state.messageReactions[key] = type; saveState(); render(); };
window.__previewImage = (src) => { const o = document.createElement('div'); o.className = 'image-preview-overlay'; o.onclick = () => o.remove(); const img = document.createElement('img'); img.src = src; img.className = 'image-preview-full'; o.appendChild(img); document.body.appendChild(o); };
window.__usePrompt = (idx) => { const p = state.promptLibrary[idx]; if (p) { state.promptLibraryOpen = false; render(); setTimeout(() => { const input = document.getElementById('messageInput'); if (input) { input.value = p.text; input.focus(); input.dispatchEvent(new Event('input')); } }, 50); } };
window.__deletePrompt = (idx) => { state.promptLibrary.splice(idx, 1); saveState(); render(); };

// ===== TEXT-TO-SPEECH =====
let currentUtterance = null;
let isSpeaking = false;

window.__readAloud = (idx) => {
  // If already speaking this message, stop it
  if (isSpeaking) {
    window.speechSynthesis.cancel();
    isSpeaking = false;
    document.querySelectorAll('.tts-btn').forEach(b => { b.classList.remove('speaking'); b.title = 'Read aloud'; });
    return;
  }

  const conv = getActiveConversation();
  if (!conv?.messages[idx]) return;
  const text = getTextFromContent(conv.messages[idx].content);
  if (!text.trim()) return;

  // Clean markdown for reading
  const cleanText = text
    .replace(/```[\s\S]*?```/g, ' code block ') // code blocks
    .replace(/`[^`]+`/g, '') // inline code
    .replace(/#{1,6}\s/g, '') // headings
    .replace(/\*\*([^*]+)\*\*/g, '$1') // bold
    .replace(/\*([^*]+)\*/g, '$1') // italic
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '') // images
    .replace(/\[[^\]]*\]\([^)]+\)/g, '') // links
    .replace(/[\-\*]\s/g, '') // list markers
    .replace(/\n{2,}/g, '. ') // double newlines to periods
    .replace(/\n/g, ' ') // single newlines to spaces
    .trim();

  if (!cleanText) { showToast('Nothing readable to speak', 'error'); return; }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // Try to find a good voice
  const voices = window.speechSynthesis.getVoices();
  const preferredVoices = ['Google', 'Microsoft', 'Samantha', 'Daniel', 'Karen', 'Moira'];
  const idVoice = voices.find(v => v.lang.startsWith('id'));
  const enVoice = voices.find(v => preferredVoices.some(p => v.name.includes(p)) && v.lang.startsWith('en'));
  const fallback = voices.find(v => v.lang.startsWith('en')) || voices[0];

  // Detect language
  const hasIndonesian = /[a-z]*(nya|kan|lah|kah|itu|ini|dan|yang|untuk|dari|dengan|tidak|bisa|ada|akan|sudah|belum|saya|kamu|anda|kami|mereka)[a-z]*/i.test(cleanText);
  utterance.voice = hasIndonesian && idVoice ? idVoice : (enVoice || fallback);

  // Mark button as speaking
  const btn = document.querySelector(`.tts-btn[data-tts-idx="${idx}"]`);
  if (btn) { btn.classList.add('speaking'); btn.title = 'Stop reading'; }
  isSpeaking = true;

  utterance.onend = () => {
    isSpeaking = false;
    document.querySelectorAll('.tts-btn').forEach(b => { b.classList.remove('speaking'); b.title = 'Read aloud'; });
  };
  utterance.onerror = () => {
    isSpeaking = false;
    document.querySelectorAll('.tts-btn').forEach(b => { b.classList.remove('speaking'); b.title = 'Read aloud'; });
  };

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
};

// Preload voices
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  window.speechSynthesis.getVoices();
}

// ===== VOICE INPUT =====
let recognition = null;
function toggleVoiceInput() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    showToast('🎤 Voice not supported in this browser', 'error'); return;
  }
  if (state.voiceRecording) {
    recognition?.stop(); state.voiceRecording = false; render(); return;
  }
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRec();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = 'id-ID';
  state.voiceRecording = true; render();
  recognition.onresult = (e) => {
    let transcript = '';
    for (let i = 0; i < e.results.length; i++) transcript += e.results[i][0].transcript;
    const input = document.getElementById('messageInput');
    if (input) input.value = transcript;
  };
  recognition.onend = () => { state.voiceRecording = false; render(); };
  recognition.onerror = () => { state.voiceRecording = false; render(); showToast('🎤 Voice recognition error', 'error'); };
  recognition.start();
}

// ===== FOCUS MODE =====
function toggleFocusMode() { state.focusMode = !state.focusMode; if (state.focusMode) state.sidebarOpen = false; document.getElementById('app').parentElement.classList.toggle('focus-mode', state.focusMode); render(); }

function clearCurrentChat() { const c = getActiveConversation(); if (c) { if (confirm('Clear all messages?')) { c.messages = []; saveState(); render(); } } }

function focusSidebarSearch() { state.sidebarOpen = true; render(); setTimeout(() => document.getElementById('sidebarSearchInput')?.focus(), 100); }

// ===== ICONS =====
const icons = {
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  message: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  stop: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
  key: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  paperclip: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`,
  fileText: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  fileArchive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
  apps: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  layout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  rotateCcw: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24z"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  mic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
  command: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`,
  thumbUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>`,
  thumbDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>`,
  focus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
  bookmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
  speaker: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
};

// ===== HELPERS =====
function escapeHtml(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
function getGreeting() { const h = new Date().getHours(); if (h < 5) return 'Good night 🌙'; if (h < 12) return 'Good morning ☀️'; if (h < 17) return 'Good afternoon 🌤️'; return 'Good evening 🌅'; }
function formatFileSize(b) { if (!b) return '0 B'; const k = 1024, s = ['B', 'KB', 'MB', 'GB']; const i = Math.floor(Math.log(b) / Math.log(k)); return parseFloat((b / Math.pow(k, i)).toFixed(1)) + ' ' + s[i]; }
function getFileIcon(f) { const ext = f.split('.').pop()?.toLowerCase(); return ['zip', 'rar', '7z', 'tar', 'gz'].includes(ext) ? icons.fileArchive : icons.fileText; }
function getTextFromContent(c) { if (typeof c === 'string') return c; if (Array.isArray(c)) return c.filter(p => p.type === 'text').map(p => p.text).join('\n\n'); return ''; }
function estimateTokens(text) { if (!text) return 0; return Math.ceil(text.length / 4); }
function createNewConversation(title = 'New Chat') { const c = { id: crypto.randomUUID(), title, messages: [], model: state.selectedModel, createdAt: Date.now(), updatedAt: Date.now(), pinned: false }; state.conversations.unshift(c); state.activeConversationId = c.id; saveState(); render(); return c; }
function generateTitle(msg) { let t = (msg || '').replace(/\n/g, ' ').trim(); return t.length > 40 ? t.substring(0, 40) + '...' : t || 'New Chat'; }

// ===== RENDER =====
function render() {
  const conv = getActiveConversation();
  const app = document.getElementById('app');
  const totalModels = getAllModels().length;
  const detP = detectProvider(state.selectedModel);
  const pInfo = detP ? getProviderInfo(detP) : getProviderInfo('Custom');
  const persona = getActivePersona();

  app.innerHTML = `
    <div class="mesh-gradient"></div>
    <aside class="sidebar ${state.sidebarOpen ? '' : 'collapsed'}" id="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-brand-group">
          <div class="sidebar-logo">Q</div>
          <div class="sidebar-brand"><h1>QBox.AI</h1><span>Multi-Model Chat</span></div>
        </div>
        <button class="new-chat-btn" id="newChatBtn" title="New Chat">${icons.plus}</button>
      </div>
      <div class="sidebar-search">
        <input type="text" class="sidebar-search-input" id="sidebarSearchInput" placeholder="🔍 Search chats..." value="${escapeHtml(state.searchQuery)}"/>
      </div>
      <div class="sidebar-nav">
        <button class="nav-item ${state.currentView === 'chat' ? 'active' : ''}" data-view="chat">${icons.message}<span>Chat</span></button>
        <button class="nav-item coming-soon">${icons.apps}<span>Apps</span></button>
        <button class="nav-item coming-soon">${icons.layout}<span>Design</span></button>
      </div>
      <div class="persona-section">
        <button class="persona-toggle" id="personaToggle">${icons.sparkle}<span>Persona</span><span class="current-persona">${persona.emoji} ${persona.name}</span></button>
        <div class="persona-panel ${state.personaPanelOpen ? 'open' : ''}">
          <div class="persona-grid">
            ${PERSONAS.map(p => `<div class="persona-card ${p.id === state.activePersona ? 'active' : ''}" data-persona="${p.id}"><span class="persona-emoji">${p.emoji}</span><span class="persona-name">${p.name}</span></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="sidebar-user-section">
        ${state.auth.user ? `
          <div class="user-info">
            <div class="user-avatar">${state.auth.user.username.charAt(0).toUpperCase()}</div>
            <div>
              <div class="user-name">${escapeHtml(state.auth.user.username)}</div>
              <div class="user-status">Pro Access</div>
            </div>
          </div>
          <button class="btn-logout" onclick="window.__handleLogout()">${icons.stop} Logout</button>
        ` : `
          <button class="btn-logout" style="width:100%;justify-content:center" onclick="window.__openAuthModal()">Login / Register</button>
        `}
      </div>
      <div class="system-prompt-section">
        <button class="system-prompt-toggle" id="systemPromptToggle">${icons.settings}<span>System Prompt</span></button>
        <div class="system-prompt-panel ${state.systemPromptOpen ? 'open' : ''}">
          <textarea id="systemPromptInput" placeholder="Custom system prompt...">${state.systemPrompt}</textarea>
        </div>
      </div>
      <div class="chat-history" id="chatHistory">${renderChatHistory()}</div>
      <div class="sidebar-footer">
        <button class="settings-open-btn" id="openSettingsBtn">${icons.settings}<span>Settings</span><span class="settings-provider-count">${state.providers.length} providers</span></button>
        <div class="sidebar-stats">
          <span class="sidebar-stat">${totalModels} models</span>
          <span class="sidebar-stat">${state.conversations.length} chats</span>
        </div>
        <div class="sidebar-kbd-hint"><kbd>Ctrl</kbd>+<kbd>K</kbd> Commands · <kbd>Ctrl</kbd>+<kbd>N</kbd> New</div>
      </div>
    </aside>
    <main class="main-content">
      <header class="main-header">
        <button class="toggle-sidebar-btn" id="toggleSidebarBtn">${icons.menu}</button>
        <span class="header-title">${conv ? escapeHtml(conv.title) : 'QBox.AI'}</span>
        <div class="header-right-actions">
          <div class="header-model-info">
            <span class="header-provider-logo" style="color:${pInfo.color}">${pInfo.logo}</span>
            <span class="header-model-badge">${state.selectedModel.split('/').pop()}</span>
          </div>
          <button class="header-action-btn ${state.focusMode ? 'focus-btn active' : ''}" id="focusModeBtn" title="Focus mode">${icons.focus}</button>
          ${conv && conv.messages.length > 0 ? `
            <button class="header-action-btn" onclick="window.__exportChat()" title="Export">${icons.download}</button>
            <button class="header-action-btn danger" id="clearChatBtn" title="Clear">${icons.trash}</button>
          ` : ''}
        </div>
      </header>
      <div class="chat-area" id="chatArea">
        ${conv && conv.messages.length > 0 ? renderMessages(conv) : renderWelcome(totalModels)}
      </div>
      <div class="input-area">
        <div class="input-container">
          ${state.pendingAttachments.length > 0 ? `<div class="attachments-preview">${state.pendingAttachments.map((a, i) => `<div class="attachment-chip">${a.type === 'image' ? `<img src="${a.dataUrl}" class="attachment-thumb"/>` : `<span class="attachment-file-icon">${getFileIcon(a.name)}</span>`}<span class="attachment-name">${escapeHtml(a.name)}</span><span class="attachment-size">${formatFileSize(a.size)}</span><button class="attachment-remove" data-att-idx="${i}">${icons.close}</button></div>`).join('')}</div>` : ''}
          <div class="input-box" id="inputBox">
            <div class="input-actions">
              <button class="attach-btn" id="attachImageBtn" title="Image">${icons.image}</button>
              <button class="attach-btn" id="attachFileBtn" title="File">${icons.paperclip}</button>
              <button class="voice-btn ${state.voiceRecording ? 'recording' : ''}" id="voiceBtn" title="Voice input">
                ${state.voiceRecording ? `<div class="voice-waveform"><div class="bar" style="height:4px"></div><div class="bar" style="height:8px"></div><div class="bar" style="height:12px"></div><div class="bar" style="height:6px"></div><div class="bar" style="height:10px"></div></div>` : icons.mic}
              </button>
              <input type="file" id="imageFileInput" accept="image/*" multiple hidden/>
              <input type="file" id="generalFileInput" multiple hidden/>
            </div>
            <textarea id="messageInput" placeholder="Message QBox.AI... (Ctrl+K for commands)" rows="1" ${state.isStreaming ? 'disabled' : ''}></textarea>
            <div class="inline-model-selector-wrapper">
              <button class="inline-model-btn ${state.modelDropdownOpen ? 'open' : ''}" id="modelSelectorBtn"><span>${state.selectedModel.split('/').pop()}</span>${icons.chevron}</button>
              <div class="model-dropdown inline-dropdown ${state.modelDropdownOpen ? 'open' : ''}" id="modelDropdown">
                <div class="dropdown-section"><div class="dropdown-label">Mode</div>
                  <div class="mode-selector">
                    <button class="mode-btn ${state.chatMode === 'fast' ? 'active' : ''}" data-mode="fast">⚡ Fast</button>
                    <button class="mode-btn ${state.chatMode === 'medium' ? 'active' : ''}" data-mode="medium">🧠 Medium</button>
                    <button class="mode-btn ${state.chatMode === 'thinking' ? 'active' : ''}" data-mode="thinking">🤔 Think</button>
                  </div>
                </div>
                <div class="dropdown-section"><div class="dropdown-label">Model</div>
                  <div class="model-search"><input type="text" placeholder="Search..." id="modelSearchInput"/></div>
                  <div class="model-list" id="modelList">${renderModelList('')}</div>
                </div>
              </div>
            </div>
            ${state.isStreaming ? `<button class="send-btn stop-btn" id="stopBtn">${icons.stop}</button>` : `<button class="send-btn" id="sendBtn">${icons.send}</button>`}
          </div>
          <div class="input-footer">QBox.AI — ${totalModels}+ models · Persona: ${persona.emoji} ${persona.name}</div>
        </div>
      </div>
    </main>
    ${state.settingsOpen ? renderSettingsModal() : ''}
    ${state.commandPaletteOpen ? renderCommandPalette() : ''}
    ${state.promptLibraryOpen ? renderPromptLibrary() : ''}
    ${state.authModalOpen ? renderAuthModal() : ''}
    ${state.previewOpen ? `<div class="code-preview-overlay" id="codePreviewOverlay" onclick="if(event.target.id==='codePreviewOverlay')window.__closePreview()"><div class="code-preview-modal"><div class="code-preview-header"><h3>Preview</h3><button onclick="window.__closePreview()">${icons.close}</button></div><div class="code-preview-body"><iframe id="previewIframe" sandbox="allow-scripts allow-forms"></iframe></div></div></div>` : ''}
  `;

  attachEventListeners();
  if (state.previewOpen) { const iframe = document.getElementById('previewIframe'); if (iframe) iframe.srcdoc = state.previewCode; }
  const chatArea = document.getElementById('chatArea');
  if (chatArea) chatArea.scrollTop = chatArea.scrollHeight;
  if (!state.isStreaming && !state.settingsOpen && !state.commandPaletteOpen) document.getElementById('messageInput')?.focus();
}

function renderCommandPalette() {
  return `<div class="command-palette-overlay" id="cmdOverlay"><div class="command-palette"><div class="command-palette-search"><input type="text" id="cmdSearchInput" placeholder="Type a command..." autofocus/></div><div class="command-palette-list" id="cmdList">${COMMANDS.map(c => `<div class="command-item" data-cmd="${c.id}"><div class="command-icon">${c.icon}</div><div class="command-info"><div class="command-name">${c.name}</div><div class="command-desc">${c.desc}</div></div>${c.kbd ? `<span class="command-kbd">${c.kbd}</span>` : ''}</div>`).join('')}</div></div></div>`;
}

function renderPromptLibrary() {
  return `<div class="prompt-library-overlay" id="promptOverlay"><div class="prompt-library"><div class="prompt-library-header"><h2>📚 Prompt Library</h2><button class="settings-close-btn" id="closePromptLib">${icons.close}</button></div><div class="prompt-library-body">${state.promptLibrary.length === 0 ? '<div class="prompt-empty">No saved prompts yet. Use the save button below!</div>' : state.promptLibrary.map((p, i) => `<div class="prompt-card" onclick="window.__usePrompt(${i})"><div class="prompt-card-header"><span class="prompt-card-title">${escapeHtml(p.title)}</span><button class="prompt-card-delete" onclick="event.stopPropagation();window.__deletePrompt(${i})">${icons.trash}</button></div><div class="prompt-card-text">${escapeHtml(p.text)}</div></div>`).join('')}</div><div class="save-prompt-form"><input type="text" id="promptTitleInput" placeholder="Prompt title..."/><input type="text" id="promptTextInput" placeholder="Prompt text..." style="flex:2"/><button id="savePromptBtn">Save</button></div></div></div>`;
}

function renderSettingsModal() {
  const tab = state.settingsTab;
  return `<div class="settings-overlay" id="settingsOverlay"><div class="settings-modal"><div class="settings-header"><h2>⚙️ Settings</h2><button class="settings-close-btn" id="closeSettingsBtn">${icons.close}</button></div><div class="settings-tabs"><button class="settings-tab ${tab === 'providers' ? 'active' : ''}" data-tab="providers">${icons.globe} Providers</button><button class="settings-tab ${tab === 'models' ? 'active' : ''}" data-tab="models">${icons.sparkle} Models</button><button class="settings-tab ${tab === 'about' ? 'active' : ''}" data-tab="about">${icons.message} About</button></div><div class="settings-body" id="settingsContent">${tab === 'providers' ? renderProvidersTab() : tab === 'models' ? renderModelsTab() : renderAboutTab()}</div></div></div>`;
}

function renderProvidersTab() {
  return `<div class="tab-description"><p>Add OpenAI-compatible API providers.</p></div><div class="provider-list">${state.providers.map((p, i) => `<div class="provider-card ${p.id === state.selectedProviderId ? 'active' : ''}"><div class="provider-card-header"><div class="provider-card-info"><div class="provider-card-name">${p.name}</div><div class="provider-card-url">${p.baseUrl}</div></div><div class="provider-card-actions"><span class="provider-model-count">${(p.models || []).length}</span><button class="provider-action-btn fetch-models-btn" data-idx="${i}">${state.fetchingModels ? '<span class="spin">↻</span>' : icons.refresh}</button>${!p.isDefault ? `<button class="provider-action-btn delete-provider-btn" data-idx="${i}">${icons.trash}</button>` : ''}</div></div><div class="provider-card-fields"><div class="field-group"><label>Name</label><input type="text" class="settings-input prov-name" data-idx="${i}" value="${p.name}"/></div><div class="field-group"><label>${icons.globe} URL</label><input type="text" class="settings-input prov-url" data-idx="${i}" value="${p.baseUrl}"/></div><div class="field-group"><label>${icons.key} Key</label><div class="api-key-field"><input type="password" class="settings-input prov-key" data-idx="${i}" value="${p.apiKey}"/><button class="toggle-key-btn" data-idx="${i}">${icons.eye}</button></div></div></div>${(p.models || []).length ? `<div class="provider-models-preview"><div class="models-preview-header">Models (${p.models.length})</div><div class="models-preview-list">${p.models.slice(0, 6).map(m => { const d = detectProvider(m.id); const inf = d ? getProviderInfo(d) : getProviderInfo('Custom'); return `<div class="model-preview-chip" style="border-color:${inf.color}33;color:${inf.color}"><span class="model-chip-logo" style="color:${inf.color}">${inf.logo}</span>${m.id}</div>`; }).join('')}${p.models.length > 6 ? `<span class="models-more">+${p.models.length - 6}</span>` : ''}</div></div>` : ''}</div>`).join('')}</div><button class="add-provider-btn" id="addProviderBtn">${icons.plus} Add Provider</button>`;
}

function renderModelsTab() {
  const all = getAllModels();
  return `<div class="tab-description"><p>Add custom models or use "Fetch" in Providers tab.</p></div><div class="add-model-form"><h3>${icons.plus} Add Model</h3><div class="add-model-row"><div class="field-group" style="flex:2"><label>Model ID</label><input type="text" class="settings-input" id="customModelId" placeholder="e.g. gpt-4o"/></div><div class="field-group" style="flex:1"><label>Provider</label><select class="settings-input settings-select" id="customModelProvider">${state.providers.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}</select></div><button class="add-model-submit-btn" id="addCustomModelBtn">${icons.plus} Add</button></div></div><div class="all-models-header"><h3>All Models (${all.length})</h3><input type="text" class="settings-input models-filter-input" id="modelsFilterInput" placeholder="🔍 Filter..."/></div><div id="allModelsGrid">${renderAllModelsGrid(all, '')}</div>`;
}

function renderAllModelsGrid(models, filter) {
  const filtered = models.filter(m => m.id.toLowerCase().includes(filter.toLowerCase()));
  if (!filtered.length) return '<div class="no-models-msg">No models found.</div>';
  const groups = {};
  for (const m of filtered) { const p = detectProvider(m.id) || 'Custom'; if (!groups[p]) groups[p] = []; groups[p].push(m); }
  return Object.entries(groups).map(([prov, ms]) => { const inf = getProviderInfo(prov); return `<div class="model-grid-group"><div class="model-grid-group-header"><span class="model-grid-logo" style="color:${inf.color}">${inf.logo}</span><span class="model-grid-provider-name">${prov}</span><span class="model-grid-count">${ms.length}</span></div><div class="model-grid-items">${ms.map(m => `<div class="model-grid-item ${m.id === state.selectedModel ? 'selected' : ''}" data-model-id="${m.id}"><span class="model-grid-item-name">${m.id}</span><span class="model-grid-item-src">${m.providerName || ''}</span></div>`).join('')}</div></div>`; }).join('');
}

function renderAuthModal() {
  return `
    <div class="auth-overlay" id="authOverlay" onclick="if(event.target.id==='authOverlay')window.__closeAuthModal()">
      <div class="auth-modal">
        <div class="auth-header">
          <div class="auth-logo">Q</div>
          <h2>QBox.AI</h2>
          <p>Login to unlock unlimited AI models</p>
        </div>
        <div class="auth-tabs">
          <div class="auth-tab ${state.authTab === 'login' ? 'active' : ''}" onclick="window.__setAuthTab('login')">Login</div>
          <div class="auth-tab ${state.authTab === 'register' ? 'active' : ''}" onclick="window.__setAuthTab('register')">Register</div>
        </div>
        <div class="auth-body">
          ${state.authError ? `<div class="auth-error">${escapeHtml(state.authError)}</div>` : ''}
          <form onsubmit="window.__handleAuthSubmit(event)">
            <div class="auth-input-group" style="margin-bottom:12px">
              <label>Username</label>
              <input type="text" class="auth-input" id="authUsername" placeholder="Enter username" required />
            </div>
            <div class="auth-input-group">
              <label>Password</label>
              <input type="password" class="auth-input" id="authPassword" placeholder="••••••••" required />
            </div>
            <button type="submit" class="auth-submit-btn">${state.authTab === 'login' ? 'Sign In' : 'Create Account'}</button>
          </form>
        </div>
      </div>
    </div>
  `;
}

function renderAboutTab() {
  const t = getAllModels().length;
  return `<div class="about-tab"><div class="about-hero"><div class="about-logo">Q</div><h2>QBox.AI</h2><p>Premium Multi-Model AI Interface</p></div><div class="about-stats"><div class="about-stat"><span class="stat-number">${t}</span><span class="stat-label">Models</span></div><div class="about-stat"><span class="stat-number">${state.providers.length}</span><span class="stat-label">Providers</span></div><div class="about-stat"><span class="stat-number">${state.conversations.length}</span><span class="stat-label">Chats</span></div></div><div class="about-features"><div class="about-feature"><span>🎤</span><div><h4>Voice Input</h4><p>Speak to chat with speech recognition</p></div></div><div class="about-feature"><span>⌘</span><div><h4>Command Palette</h4><p>Ctrl+K for quick actions</p></div></div><div class="about-feature"><span>🎭</span><div><h4>AI Personas</h4><p>Switch between Developer, Writer, Analyst & more</p></div></div><div class="about-feature"><span>📚</span><div><h4>Prompt Library</h4><p>Save & reuse your favorite prompts</p></div></div><div class="about-feature"><span>👍</span><div><h4>Message Reactions</h4><p>Rate AI responses with thumbs up/down</p></div></div><div class="about-feature"><span>🧘</span><div><h4>Focus Mode</h4><p>Distraction-free chat experience</p></div></div></div><div class="about-footer"><p>Built with ❤️ by Q-Developments</p></div></div>`;
}

function renderChatHistory() {
  let convs = [...state.conversations];
  if (state.searchQuery.trim()) { const q = state.searchQuery.toLowerCase(); convs = convs.filter(c => c.title.toLowerCase().includes(q)); }
  if (!convs.length) return `<div style="padding:14px;text-align:center;color:var(--text-muted);font-size:11px">${state.searchQuery ? 'No results' : 'No chats yet'}</div>`;
  const pinned = convs.filter(c => c.pinned), unpinned = convs.filter(c => !c.pinned);
  const now = Date.now(), today = [], week = [], older = [];
  unpinned.forEach(c => { const a = now - (c.updatedAt || c.createdAt); if (a < 86400000) today.push(c); else if (a < 604800000) week.push(c); else older.push(c); });
  let html = '';
  const section = (label, items) => { if (!items.length) return ''; return `<div class="chat-history-section"><div class="chat-history-label">${label}</div>${items.map(renderChatItem).join('')}</div>`; };
  html += section('📌 Pinned', pinned) + section('Today', today) + section('This Week', week) + section('Older', older);
  return html;
}

function renderChatItem(c) {
  return `<div class="chat-item ${c.id === state.activeConversationId ? 'active' : ''} ${c.pinned ? 'pinned' : ''}" data-conv-id="${c.id}">${icons.message}<span class="chat-item-title">${escapeHtml(c.title)}</span><div class="chat-item-actions"><button class="chat-item-action-btn" data-pin-id="${c.id}" title="${c.pinned ? 'Unpin' : 'Pin'}">${icons.pin}</button><button class="chat-item-action-btn delete" data-delete-id="${c.id}" title="Delete">${icons.trash}</button></div></div>`;
}

function renderModelList(filter) {
  const groups = getModelGroups();
  let html = '';
  for (const [prov, group] of Object.entries(groups)) {
    const filtered = group.models.filter(m => m.id.toLowerCase().includes(filter.toLowerCase()));
    if (!filtered.length) continue;
    const inf = getProviderInfo(prov);
    html += `<div class="model-group-header"><span class="model-group-logo" style="color:${inf.color}">${inf.logo}</span><span class="model-group-label">${prov}</span><span class="model-group-count">${filtered.length}</span></div>`;
    filtered.forEach(m => { html += `<div class="model-option ${m.id === state.selectedModel ? 'selected' : ''}" data-model="${m.id}"><span>${m.id}</span><span class="model-badge ${inf.badge}" style="background:${inf.color}12;color:${inf.color}">${prov}</span></div>`; });
  }
  return html || '<div style="padding:8px;text-align:center;color:var(--text-muted);font-size:11px">No models</div>';
}

function renderWelcome(totalModels) {
  const suggestions = [
    { icon: '💻', title: 'Write code', desc: 'Build, debug, review' },
    { icon: '📝', title: 'Write content', desc: 'Articles, emails, stories' },
    { icon: '🧠', title: 'Analyze data', desc: 'Insights & visualizations' },
    { icon: '🎯', title: 'Brainstorm', desc: 'Ideas & strategies' },
    { icon: '🌐', title: 'Translate', desc: 'Multi-language' },
    { icon: '📊', title: 'Explain', desc: 'Break down topics' },
  ];
  return `<div class="welcome-screen"><div class="welcome-logo-wrapper"><div class="welcome-icon">${icons.sparkle}</div></div><div class="welcome-text"><h2 class="welcome-greeting">${getGreeting()}</h2><p class="welcome-subtitle">${totalModels}+ models from ${state.providers.length} providers. Choose a model and start chatting!</p></div><div class="suggestion-grid">${suggestions.map(s => `<div class="suggestion-card" data-suggestion="${s.title}"><div class="suggestion-icon">${s.icon}</div><h4>${s.title}</h4><p>${s.desc}</p></div>`).join('')}</div></div>`;
}

function renderMessages(conv) {
  const msgs = conv.messages.filter(m => m.role !== 'system');
  return `<div class="messages-container">${msgs.map((msg, idx) => {
    const det = msg.role === 'assistant' ? detectProvider(msg.model || state.selectedModel) : null;
    const inf = det ? getProviderInfo(det) : null;
    const text = getTextFromContent(msg.content);
    const atts = msg.attachments || [];
    const isLast = idx === msgs.length - 1;
    const rKey = `${conv.id}_${idx}`;
    const reaction = state.messageReactions[rKey];
    const meta = msg.meta || {};
    return `<div class="message ${msg.role}"><div class="message-wrapper"><div class="message-avatar" ${msg.role === 'assistant' && inf ? `style="color:${inf.color};border-color:${inf.color}33"` : ''}>${msg.role === 'user' ? 'U' : (inf ? inf.logo : '<span class="prov-logo" style="background:#c96442;color:#fff">✦</span>')}</div><div class="message-content"><div class="message-header"><div style="display:flex;align-items:center;gap:6px"><div class="message-role">${msg.role === 'user' ? 'You' : (msg.model || state.selectedModel).split('/').pop()}</div>${meta.time ? `<div class="message-meta"><span class="meta-item">⏱ ${meta.time}s</span>${meta.tokens ? `<span class="meta-item">📊 ~${meta.tokens} tok</span>` : ''}</div>` : ''}</div><div class="message-actions"><button class="message-action-btn" onclick="window.__copyMessage(${idx})" title="Copy">${icons.copy}</button>${msg.role === 'assistant' ? `<button class="message-action-btn tts-btn" data-tts-idx="${idx}" onclick="window.__readAloud(${idx})" title="Read aloud">${icons.speaker}</button><button class="message-action-btn ${reaction === 'up' ? 'reacted' : ''}" onclick="window.__reactMessage('${conv.id}',${idx},'up')" title="Like">${icons.thumbUp}</button><button class="message-action-btn ${reaction === 'down' ? 'reacted' : ''}" onclick="window.__reactMessage('${conv.id}',${idx},'down')" title="Dislike">${icons.thumbDown}</button>` : ''}${msg.role === 'assistant' && isLast && !state.isStreaming ? `<button class="message-action-btn" onclick="window.__regenerate()" title="Regenerate">${icons.rotateCcw}</button>` : ''}</div></div>${atts.length ? `<div class="message-attachments">${atts.map(a => a.type === 'image' ? `<div class="msg-image-wrapper"><img src="${a.dataUrl}" class="msg-image" onclick="window.__previewImage(this.src)"/><span class="msg-image-name">${escapeHtml(a.name)}</span></div>` : `<div class="msg-file-chip"><span class="msg-file-icon">${getFileIcon(a.name)}</span><div class="msg-file-info"><span class="msg-file-name">${escapeHtml(a.name)}</span><span class="msg-file-size">${formatFileSize(a.size)}</span></div></div>`).join('')}</div>` : ''}<div class="message-body">${msg.role === 'user' ? escapeHtml(text).replace(/\n/g, '<br>') : renderMarkdown(text)}</div></div></div></div>`;
  }).join('')}${state.isStreaming ? `<div class="message assistant" id="streamingMessage"><div class="message-wrapper"><div class="message-avatar">${(() => { const d = detectProvider(state.selectedModel); return d ? getProviderInfo(d).logo : '<span class="prov-logo" style="background:#c96442;color:#fff">✦</span>'; })()}</div><div class="message-content"><div class="message-header"><div class="message-role">${state.selectedModel.split('/').pop()}</div></div><div class="message-body" id="streamingBody"><div class="streaming-indicator-wrapper">${state.chatMode === 'thinking' ? '<span class="thinking-badge">🤔 Thinking...</span>' : ''}<div class="typing-indicator"><span></span><span></span><span></span></div></div></div></div></div></div>` : ''}</div>`;
}

// ===== EVENTS =====
function attachEventListeners() {
  document.getElementById('toggleSidebarBtn')?.addEventListener('click', () => { state.sidebarOpen = !state.sidebarOpen; document.getElementById('sidebar').classList.toggle('collapsed', !state.sidebarOpen); });
  document.getElementById('newChatBtn')?.addEventListener('click', () => createNewConversation());
  document.getElementById('clearChatBtn')?.addEventListener('click', clearCurrentChat);
  document.getElementById('focusModeBtn')?.addEventListener('click', toggleFocusMode);
  document.getElementById('systemPromptToggle')?.addEventListener('click', () => { state.systemPromptOpen = !state.systemPromptOpen; document.querySelector('.system-prompt-panel')?.classList.toggle('open', state.systemPromptOpen); });
  document.getElementById('systemPromptInput')?.addEventListener('input', (e) => { state.systemPrompt = e.target.value; saveState(); });
  document.getElementById('personaToggle')?.addEventListener('click', () => { state.personaPanelOpen = !state.personaPanelOpen; document.querySelector('.persona-panel')?.classList.toggle('open', state.personaPanelOpen); });
  document.querySelectorAll('.persona-card').forEach(c => c.addEventListener('click', () => { state.activePersona = c.dataset.persona; saveState(); render(); }));
  document.getElementById('sidebarSearchInput')?.addEventListener('input', (e) => { state.searchQuery = e.target.value; document.getElementById('chatHistory').innerHTML = renderChatHistory(); attachChatItemListeners(); });
  document.querySelectorAll('.nav-item:not(.coming-soon)').forEach(i => i.addEventListener('click', () => { state.currentView = i.dataset.view; render(); }));
  document.querySelectorAll('.mode-btn').forEach(b => b.addEventListener('click', () => { state.chatMode = b.dataset.mode; saveState(); render(); }));
  document.getElementById('openSettingsBtn')?.addEventListener('click', () => { state.settingsOpen = true; render(); });
  document.getElementById('closeSettingsBtn')?.addEventListener('click', () => { state.settingsOpen = false; render(); });
  document.getElementById('settingsOverlay')?.addEventListener('click', (e) => { if (e.target.id === 'settingsOverlay') { state.settingsOpen = false; render(); } });
  document.querySelectorAll('.settings-tab').forEach(t => t.addEventListener('click', () => { state.settingsTab = t.dataset.tab; render(); }));
  document.getElementById('voiceBtn')?.addEventListener('click', toggleVoiceInput);

  // Model selector
  document.getElementById('modelSelectorBtn')?.addEventListener('click', (e) => { e.stopPropagation(); state.modelDropdownOpen = !state.modelDropdownOpen; document.getElementById('modelDropdown')?.classList.toggle('open', state.modelDropdownOpen); document.getElementById('modelSelectorBtn')?.classList.toggle('open', state.modelDropdownOpen); if (state.modelDropdownOpen) setTimeout(() => document.getElementById('modelSearchInput')?.focus(), 50); });
  document.getElementById('modelSearchInput')?.addEventListener('input', (e) => { document.getElementById('modelList').innerHTML = renderModelList(e.target.value); attachModelListeners(); });
  document.getElementById('modelSearchInput')?.addEventListener('click', (e) => e.stopPropagation());
  document.getElementById('modelDropdown')?.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', () => { if (state.modelDropdownOpen) { state.modelDropdownOpen = false; document.getElementById('modelDropdown')?.classList.remove('open'); document.getElementById('modelSelectorBtn')?.classList.remove('open'); } });
  attachModelListeners();
  attachSettingsListeners();
  attachChatItemListeners();

  // Command palette
  document.getElementById('cmdOverlay')?.addEventListener('click', (e) => { if (e.target.id === 'cmdOverlay') { state.commandPaletteOpen = false; render(); } });
  document.getElementById('cmdSearchInput')?.addEventListener('input', (e) => { const q = e.target.value.toLowerCase(); document.querySelectorAll('.command-item').forEach(c => { c.style.display = c.querySelector('.command-name').textContent.toLowerCase().includes(q) ? '' : 'none'; }); });
  document.querySelectorAll('.command-item').forEach(c => c.addEventListener('click', () => { const cmd = COMMANDS.find(x => x.id === c.dataset.cmd); if (cmd) { state.commandPaletteOpen = false; render(); setTimeout(cmd.action, 50); } }));

  // Prompt library
  document.getElementById('promptOverlay')?.addEventListener('click', (e) => { if (e.target.id === 'promptOverlay') { state.promptLibraryOpen = false; render(); } });
  document.getElementById('closePromptLib')?.addEventListener('click', () => { state.promptLibraryOpen = false; render(); });
  document.getElementById('savePromptBtn')?.addEventListener('click', () => { const title = document.getElementById('promptTitleInput')?.value?.trim(); const text = document.getElementById('promptTextInput')?.value?.trim(); if (!title || !text) { showToast('Fill both fields', 'error'); return; } state.promptLibrary.push({ title, text }); saveState(); showToast('📚 Prompt saved!', 'success'); render(); });

  // Input
  const input = document.getElementById('messageInput');
  const sendBtn = document.getElementById('sendBtn');
  input?.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 160) + 'px'; if (sendBtn) sendBtn.disabled = !input.value.trim() && !state.pendingAttachments.length; });
  if (sendBtn && input) sendBtn.disabled = !input.value.trim() && !state.pendingAttachments.length;
  input?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if ((input.value.trim() || state.pendingAttachments.length) && !state.isStreaming) sendMessage(input.value.trim()); } });
  sendBtn?.addEventListener('click', () => { if ((input?.value.trim() || state.pendingAttachments.length) && !state.isStreaming) sendMessage(input.value.trim()); });
  document.getElementById('attachImageBtn')?.addEventListener('click', () => document.getElementById('imageFileInput')?.click());
  document.getElementById('attachFileBtn')?.addEventListener('click', () => document.getElementById('generalFileInput')?.click());
  document.getElementById('imageFileInput')?.addEventListener('change', (e) => { handleFiles(e.target.files, 'image'); e.target.value = ''; });
  document.getElementById('generalFileInput')?.addEventListener('change', (e) => { handleFiles(e.target.files, 'file'); e.target.value = ''; });
  document.querySelectorAll('.attachment-remove').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); state.pendingAttachments.splice(parseInt(b.dataset.attIdx), 1); render(); }));

  const inputBox = document.getElementById('inputBox');
  if (inputBox) {
    inputBox.addEventListener('dragover', (e) => { e.preventDefault(); inputBox.classList.add('drag-over'); });
    inputBox.addEventListener('dragleave', () => inputBox.classList.remove('drag-over'));
    inputBox.addEventListener('drop', (e) => { e.preventDefault(); inputBox.classList.remove('drag-over'); if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files, 'auto'); });
  }
  document.getElementById('stopBtn')?.addEventListener('click', () => { if (state.abortController) state.abortController.abort(); });

  // Suggestions
  document.querySelectorAll('.suggestion-card').forEach(c => c.addEventListener('click', () => {
    const prompts = { 'Write code': 'Help me build an interesting coding project.', 'Write content': 'Write an engaging article about latest AI tech.', 'Analyze data': 'Show Python data analysis with visualizations.', 'Brainstorm': 'Brainstorm 5 innovative startup ideas.', 'Translate': 'Can you help me translate between languages?', 'Explain': 'Explain how modern AI language models work simply.' };
    if (prompts[c.dataset.suggestion]) sendMessage(prompts[c.dataset.suggestion]);
  }));

  // Global keys
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'k') { e.preventDefault(); state.commandPaletteOpen = !state.commandPaletteOpen; render(); if (state.commandPaletteOpen) setTimeout(() => document.getElementById('cmdSearchInput')?.focus(), 50); }
    if (e.ctrlKey && e.key === 'n') { e.preventDefault(); createNewConversation(); }
    if (e.ctrlKey && e.key === '/') { e.preventDefault(); document.getElementById('messageInput')?.focus(); }
    if (e.ctrlKey && e.key === 'l') { e.preventDefault(); state.promptLibraryOpen = !state.promptLibraryOpen; render(); }
    if (e.ctrlKey && e.key === 'b') { e.preventDefault(); state.sidebarOpen = !state.sidebarOpen; render(); }
    if (e.ctrlKey && e.shiftKey && e.key === 'F') { e.preventDefault(); toggleFocusMode(); }
    if (e.key === 'Escape') {
      if (state.authModalOpen) { state.authModalOpen = false; render(); return; }
      if (state.commandPaletteOpen) { state.commandPaletteOpen = false; render(); return; }
      if (state.promptLibraryOpen) { state.promptLibraryOpen = false; render(); return; }
      if (state.previewOpen) { window.__closePreview(); return; }
      if (state.settingsOpen) { state.settingsOpen = false; render(); return; }
      if (state.modelDropdownOpen) { state.modelDropdownOpen = false; render(); }
    }
  });
}

function attachChatItemListeners() {
  document.querySelectorAll('.chat-item').forEach(i => i.addEventListener('click', (e) => { if (e.target.closest('.chat-item-action-btn')) return; state.activeConversationId = i.dataset.convId; if (window.innerWidth <= 768) state.sidebarOpen = false; render(); }));
  document.querySelectorAll('[data-delete-id]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); const id = b.dataset.deleteId; state.conversations = state.conversations.filter(c => c.id !== id); if (state.activeConversationId === id) state.activeConversationId = state.conversations[0]?.id || null; saveState(); render(); }));
  document.querySelectorAll('[data-pin-id]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); window.__pinConversation(b.dataset.pinId); }));
  document.querySelectorAll('.chat-item-title').forEach(t => t.addEventListener('dblclick', (e) => { e.stopPropagation(); const id = t.closest('.chat-item').dataset.convId; const c = state.conversations.find(x => x.id === id); if (!c) return; const n = prompt('Rename:', c.title); if (n?.trim()) { c.title = n.trim(); saveState(); render(); } }));
}

function attachSettingsListeners() {
  document.querySelectorAll('.prov-name').forEach(i => i.addEventListener('change', (e) => { state.providers[parseInt(e.target.dataset.idx)].name = e.target.value; saveState(); }));
  document.querySelectorAll('.prov-url').forEach(i => i.addEventListener('change', (e) => { state.providers[parseInt(e.target.dataset.idx)].baseUrl = e.target.value.replace(/\/+$/, ''); saveState(); }));
  document.querySelectorAll('.prov-key').forEach(i => i.addEventListener('change', (e) => { state.providers[parseInt(e.target.dataset.idx)].apiKey = e.target.value; saveState(); }));
  document.querySelectorAll('.toggle-key-btn').forEach(b => b.addEventListener('click', () => { const inp = document.querySelector(`.prov-key[data-idx="${b.dataset.idx}"]`); if (inp) inp.type = inp.type === 'password' ? 'text' : 'password'; }));
  document.querySelectorAll('.fetch-models-btn').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); fetchModelsFromProvider(state.providers[parseInt(b.dataset.idx)]); }));
  document.querySelectorAll('.delete-provider-btn').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); state.providers.splice(parseInt(b.dataset.idx), 1); saveState(); render(); }));
  document.getElementById('addProviderBtn')?.addEventListener('click', () => { state.providers.push({ id: crypto.randomUUID(), name: 'New Provider', baseUrl: 'https://api.example.com/v1', apiKey: '', models: [] }); saveState(); render(); });
  document.getElementById('addCustomModelBtn')?.addEventListener('click', () => { const id = document.getElementById('customModelId')?.value?.trim(); const pid = document.getElementById('customModelProvider')?.value; if (!id) return showToast('Enter model ID', 'error'); const p = state.providers.find(x => x.id === pid); if (!p) return; if (p.models.some(m => m.id === id)) return showToast('Already exists', 'error'); p.models.push({ id, provider: detectProvider(id) }); saveState(); showToast(`✅ ${id} added`, 'success'); render(); });
  document.getElementById('modelsFilterInput')?.addEventListener('input', (e) => { document.getElementById('allModelsGrid').innerHTML = renderAllModelsGrid(getAllModels(), e.target.value); });
}

function attachModelListeners() {
  document.querySelectorAll('.model-option').forEach(o => o.addEventListener('click', (e) => { e.stopPropagation(); state.selectedModel = o.dataset.model; state.modelDropdownOpen = false; const f = getAllModels().find(m => m.id === state.selectedModel); if (f) state.selectedProviderId = f.providerId; saveState(); render(); }));
}

// ===== SEND MESSAGE =====
async function sendMessage(content) {
  let conv = getActiveConversation();
  if (!conv) conv = createNewConversation(generateTitle(content || 'Attachment'));
  if (!conv.messages.filter(m => m.role === 'user').length) conv.title = generateTitle(content || state.pendingAttachments.map(a => a.name).join(', '));

  const atts = [...state.pendingAttachments];
  state.pendingAttachments = [];
  conv.messages.push({ role: 'user', content, attachments: atts.map(a => ({ type: a.type, name: a.name, size: a.size, dataUrl: a.dataUrl, mimeType: a.mimeType })) });
  conv.updatedAt = Date.now();
  conv.model = state.selectedModel;
  saveState();
  state.isStreaming = true;
  state.abortController = new AbortController();
  const startTime = performance.now();
  render();

  try {
    const apiMsgs = [];
    const persona = getActivePersona();
    if (persona.prompt) apiMsgs.push({ role: 'system', content: persona.prompt });
    if (state.systemPrompt.trim()) apiMsgs.push({ role: 'system', content: state.systemPrompt.trim() });

    for (const m of conv.messages) {
      if (m.role === 'user' && m.attachments?.length) {
        const parts = [];
        for (const att of m.attachments) {
          if (att.type === 'image' && att.dataUrl) parts.push({ type: 'image_url', image_url: { url: att.dataUrl, detail: 'low' } });
          else if (att.type === 'file' && att.textContent) parts.push({ type: 'text', text: `[File: ${att.name}]\n\`\`\`\n${att.textContent}\n\`\`\`` });
          else parts.push({ type: 'text', text: `[Attached: ${att.name} (${formatFileSize(att.size)})]` });
        }
        if (m.content) parts.push({ type: 'text', text: m.content });
        apiMsgs.push({ role: 'user', content: parts });
      } else {
        apiMsgs.push({ role: m.role, content: m.content || '' });
      }
    }

    let provider, targetModel = state.selectedModel;
    if (state.selectedModel === SYSTEM_MODEL_ALIAS) {
      provider = { baseUrl: 'https://openrouter.ai/api/v1', apiKey: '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' };
      targetModel = SYSTEM_MODEL_REAL;
      apiMsgs.unshift({ role: 'system', content: "You are 'Queen SH4' by 'Q-Developments' inside 'QBox.AI'. A premium, helpful, and highly intelligent AI assistant. Use professional tone. Always use LaTeX for math (e.g., $...$ or \\[ ... \\]). Provide clean, step-by-step explanations." });
    } else {
      if (!state.selectedModel) throw new Error("No model selected. Please add/configure a provider in Settings.");
      provider = getSelectedModelProvider();
      targetModel = state.selectedModel;
      if (!provider || !provider.apiKey) throw new Error("Provider not configured or API Key missing.");
      apiMsgs.unshift({ role: 'system', content: `Model ${state.selectedModel.split('/').pop()} by Q-Developments. Respond professionally.` });
    }

    let temp = state.chatMode === 'fast' ? 0.3 : state.chatMode === 'thinking' ? 1.0 : 0.7;
    if (state.chatMode === 'thinking') apiMsgs.unshift({ role: 'system', content: "THINKING MODE: Be extremely thorough and analytical." });

    const res = await proxyFetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${provider.apiKey}` },
      body: JSON.stringify({ model: targetModel, messages: apiMsgs, temperature: temp, stream: true }),
      signal: state.abortController.signal,
    });

    if (!res.ok) { 
      let t = await res.text(); 
      if (t.includes('<!DOCTYPE html')) t = `Upstream Error (${res.status})`;
      throw new Error(res.status === 429 ? 'Rate limited. Try another model.' : t.slice(0, 150)); 
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let assistantContent = '', buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;
        const data = trimmed.slice(6);
        if (data === '[DONE]') break;
        try { const p = JSON.parse(data); const d = p.choices?.[0]?.delta?.content; if (d) { assistantContent += d; updateStream(assistantContent); } } catch { }
      }
    }

    const elapsed = ((performance.now() - startTime) / 1000).toFixed(1);
    const tokens = estimateTokens(assistantContent);
    if (assistantContent.trim()) {
      conv.messages.push({ role: 'assistant', content: assistantContent, model: state.selectedModel, meta: { time: elapsed, tokens } });
      conv.updatedAt = Date.now();
      saveState();
    }
  } catch (e) {
    if (e.name === 'AbortError') {
      const raw = document.getElementById('streamingBody')?.dataset?.rawContent || '';
      if (raw.trim()) { conv.messages.push({ role: 'assistant', content: raw + '\n\n*[Stopped]*', model: state.selectedModel }); saveState(); }
    } else showToast(`⚠️ ${e.message}`, 'error');
  } finally {
    state.isStreaming = false;
    state.abortController = null;
    render();
  }
}

function updateStream(content) {
  const el = document.getElementById('streamingBody');
  if (el) { 
    el.dataset.rawContent = content; 
    el.innerHTML = renderMarkdown(content); 
    if (window.renderMathInElement) renderMathInElement(el, {
      delimiters: [
        {left: '$$', right: '$$', display: true},
        {left: '$', right: '$', display: false},
        {left: '\\(', right: '\\)', display: false},
        {left: '\\[', right: '\\]', display: true}
      ], throwOnError: false
    });
    document.getElementById('chatArea').scrollTo({ top: 999999, behavior: 'smooth' }); 
  }
}

function showToast(msg, type = 'error') {
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => { t.classList.add('fade-out'); setTimeout(() => t.remove(), 300); }, 3500);
}

// Helper to compress image
async function compressImage(dataUrl, maxW = 1200, maxH = 1200) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      let w = img.width, h = img.height;
      if (w > maxW || h > maxH) {
        if (w > h) { h *= maxW / w; w = maxW; } 
        else { w *= maxH / h; h = maxH; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      res(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.src = dataUrl;
  });
}

// ===== FILES =====
async function handleFiles(files, typeOverride = 'auto') {
  if (!files?.length) return;
  const textExts = ['txt', 'md', 'json', 'js', 'html', 'css', 'ts', 'py', 'java', 'c', 'cpp', 'csv', 'yaml', 'yml'];
  for (const file of Array.from(files)) {
    if (file.size > 10 * 1024 * 1024) { showToast(`${file.name} too large`, 'error'); continue; }
    const type = typeOverride === 'auto' ? (file.type.startsWith('image/') ? 'image' : 'file') : typeOverride;
    try {
      const reader = new FileReader();
      const load = new Promise((res, rej) => { reader.onload = e => res(e.target.result); reader.onerror = rej; });
      let dataUrl = null, textContent = null;
      if (type === 'image') { 
        reader.readAsDataURL(file); 
        const raw = await load;
        dataUrl = await compressImage(raw);
      }
      else { const ext = file.name.split('.').pop()?.toLowerCase(); if (textExts.includes(ext)) { reader.readAsText(file); textContent = await load; } }
      state.pendingAttachments.push({ type, name: file.name, size: file.size, mimeType: file.type, dataUrl, textContent });
    } catch (e) { showToast(`Failed: ${file.name}`, 'error'); }
  }
  render();
}

function windowRouteCheck() {
  const path = window.location.pathname;
  if (path === '/login') {
    state.authModalOpen = true;
    state.authTab = 'login';
    window.history.replaceState({}, '', '/');
    render();
  } else if (path === '/register') {
    state.authModalOpen = true;
    state.authTab = 'register';
    window.history.replaceState({}, '', '/');
    render();
  }
}

// ===== INIT =====
window.addEventListener('popstate', windowRouteCheck);
function init() {
  if (state.conversations.length > 0 && !state.activeConversationId) state.activeConversationId = state.conversations[0].id;
  const def = state.providers.find(p => p.isDefault);
  if (def && (!def.models || !def.models.length)) fetchModelsFromProvider(def);
  render();
  windowRouteCheck();
}

init();
