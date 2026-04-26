import './style.css';
import { marked } from 'marked';
import hljs from 'highlight.js';

// ===== PROVIDER DETECTION =====
const PROVIDER_DEFINITIONS = {
  'OpenAI': {
    badge: 'badge-openai',
    color: '#10a37f',
    keywords: ['gpt', 'o1', 'o3', 'o4', 'davinci', 'chatgpt', 'gpt-oss'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z"/></svg>`,
  },
  'Anthropic': {
    badge: 'badge-anthropic',
    color: '#cc8657',
    keywords: ['claude'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><path d="M17.304 3.541h-3.672l6.696 16.918h3.672zm-10.608 0L0 20.459h3.744l1.37-3.553h7.005l1.369 3.553h3.744L10.536 3.541zm-.372 10.339l2.304-5.964 2.304 5.964z"/></svg>`,
  },
  'Google': {
    badge: 'badge-google',
    color: '#4285f4',
    keywords: ['gemma', 'gemini', 'palm', 'bard'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><path d="M12 11h8.533c.044.385.067.78.067 1.184 0 2.734-.98 5.036-2.678 6.6-1.485 1.371-3.518 2.175-5.942 2.175A8.976 8.976 0 0 1 3 12.016 8.976 8.976 0 0 1 11.98 3.04c2.424 0 4.456.876 6.019 2.318l-2.51 2.51C14.48 6.882 13.332 6.4 11.98 6.4A5.54 5.54 0 0 0 6.4 12c0 3.074 2.484 5.6 5.58 5.6 2.856 0 4.635-1.632 5.04-3.92H12z"/></svg>`,
  },
  'DeepSeek': {
    badge: 'badge-deepseek',
    color: '#4fc3f7',
    keywords: ['deepseek'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><circle cx="12" cy="12" r="10"/><text x="12" y="16" text-anchor="middle" fill="#0d1117" font-size="11" font-weight="700" font-family="Inter">DS</text></svg>`,
  },
  'Meta': {
    badge: 'badge-meta',
    color: '#0081fb',
    keywords: ['llama', 'llama-guard'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 2.5c.69 0 1.36.08 2 .232V7.5c0 1.1-.9 2-2 2s-2-.9-2-2V4.732A7.462 7.462 0 0 1 12 4.5zM4.5 12c0-1.93.74-3.686 1.95-5.003L9 9.547V14c0 .55.45 1 1 1h4c.55 0 1-.45 1-1V9.547l2.55-2.55A7.462 7.462 0 0 1 19.5 12c0 4.136-3.364 7.5-7.5 7.5S4.5 16.136 4.5 12z"/></svg>`,
  },
  'Qwen': {
    badge: 'badge-qwen',
    color: '#6246ea',
    keywords: ['qwen', 'qwq'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><circle cx="12" cy="12" r="10"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="9" font-weight="700" font-family="Inter">QW</text></svg>`,
  },
  'Mistral': {
    badge: 'badge-mistral',
    color: '#ff7e38',
    keywords: ['mistral', 'mixtral', 'ministral', 'devstral', 'codestral', 'pixtral'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="2" y="9" width="6" height="6" rx="1"/><rect x="16" y="9" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/></svg>`,
  },
  'Cohere': {
    badge: 'badge-cohere',
    color: '#f45d5d',
    keywords: ['command-r', 'command-a', 'aya'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><circle cx="12" cy="12" r="10"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="9" font-weight="700" font-family="Inter">CO</text></svg>`,
  },
  'NVIDIA': {
    badge: 'badge-nvidia',
    color: '#76b900',
    keywords: ['nemotron', 'nvidia'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><path d="M8.948 8.798v-1.43a6.7 6.7 0 0 1 .424-.018c3.922-.124 6.298 3.398 6.298 3.398s-2.526 3.862-5.248 3.862c-.532 0-1.02-.108-1.474-.316v-4.57c1.453.12 1.752.776 2.625 2.158l1.948-1.64s-1.57-1.963-3.806-1.963c-.277 0-.537.025-.767.063V8.798zM2 12.71v1.626s2.394 1.374 4.82 1.374v-1.93c-1.46.005-2.87-.522-4.82-1.07zm6.948-6.62V4.024l-.436.006C4.552 4.212 2 7.442 2 7.442s2.96 4.854 6.342 4.854c.366 0 .71-.05 1.036-.142V11.09c-.155.04-.322.063-.503.063-1.94 0-3.316-2.14-3.316-2.14s1.558-2.2 3.389-2.282v-.6z"/></svg>`,
  },
  'Moonshot': {
    badge: 'badge-moonshot',
    color: '#ffd700',
    keywords: ['kimi', 'moonshot'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 0 1 0 14c-2.76 0-5.13-1.6-6.28-3.92C7.84 17.23 11.3 18 12 11c.35-3.5-1.5-5.5-3.72-6A6.97 6.97 0 0 1 12 5z"/></svg>`,
  },
  'MiniMax': {
    badge: 'badge-minimax',
    color: '#ff6f91',
    keywords: ['minimax'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><circle cx="12" cy="12" r="10"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="8" font-weight="700" font-family="Inter">MM</text></svg>`,
  },
  'ZhiPu': {
    badge: 'badge-zhipu',
    color: '#00bfa5',
    keywords: ['glm', 'zhipu', 'chatglm'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><circle cx="12" cy="12" r="10"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="9" font-weight="700" font-family="Inter">ZP</text></svg>`,
  },
  'xAI': {
    badge: 'badge-xai',
    color: '#ffffff',
    keywords: ['grok'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><text x="12" y="17" text-anchor="middle" font-size="16" font-weight="900" font-family="Inter">𝕏</text></svg>`,
  },
  'Perplexity': {
    badge: 'badge-perplexity',
    color: '#20b2aa',
    keywords: ['pplx', 'sonar'],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><circle cx="12" cy="12" r="10"/><text x="12" y="16" text-anchor="middle" fill="#0d1117" font-size="9" font-weight="700" font-family="Inter">PP</text></svg>`,
  },
};

function detectProvider(modelId) {
  const lower = modelId.toLowerCase();
  for (const [name, def] of Object.entries(PROVIDER_DEFINITIONS)) {
    if (def.keywords.some(kw => lower.includes(kw))) return name;
  }
  return null;
}

function getProviderInfo(providerName) {
  return PROVIDER_DEFINITIONS[providerName] || {
    badge: 'badge-custom',
    color: '#7c5cfc',
    keywords: [],
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" class="provider-logo"><circle cx="12" cy="12" r="10"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="9" font-weight="700" font-family="Inter">AI</text></svg>`,
  };
}

// ===== DEFAULT API PROVIDER =====
const SYSTEM_MODEL_ALIAS = 'Queen SH4 (Default Models From our AI)';
const SYSTEM_MODEL_REAL = 'z-ai/glm-4.5-air:free';

const DEFAULT_PROVIDER = {
  id: 'swiftrouter',
  name: 'SwiftRouter',
  baseUrl: 'https://api.swiftrouter.com/v1',
  apiKey: 'sk-064487b0765410646e819201d9af565e3442eb9a9776d7d13382170f8fc866b4',
  models: [],
  isDefault: true,
};

// ===== STATE =====
// Clear out the 'queen_system' provider if it was saved, restoring clean state
let savedProviders = JSON.parse(localStorage.getItem('swift_providers') || 'null');
if (!savedProviders) {
  savedProviders = [{ ...DEFAULT_PROVIDER }];
} else {
  savedProviders = savedProviders.filter(p => p.id !== 'queen_system' && !p.isSystem);
  if (savedProviders.length === 0) savedProviders.push({ ...DEFAULT_PROVIDER });
}

let state = {
  conversations: JSON.parse(localStorage.getItem('swift_conversations') || '[]'),
  activeConversationId: null,
  selectedModel: localStorage.getItem('swift_model') || SYSTEM_MODEL_ALIAS,
  selectedProviderId: localStorage.getItem('swift_provider') || 'swiftrouter',
  systemPrompt: localStorage.getItem('swift_system_prompt') || '',
  chatMode: localStorage.getItem('swift_mode') || 'fast', // 'fast' | 'medium' | 'thinking'
  isStreaming: false,
  abortController: null,
  sidebarOpen: window.innerWidth > 768,
  modelDropdownOpen: false,
  systemPromptOpen: false,
  settingsOpen: false,
  previewOpen: false,
  previewCode: '',
  settingsTab: 'providers', // 'providers' | 'models' | 'about'
  providers: savedProviders,
  fetchingModels: false,
  pendingAttachments: [], // { type: 'image'|'file', name, size, dataUrl, mimeType, textContent? }
};

function saveState() {
  localStorage.setItem('swift_conversations', JSON.stringify(state.conversations));
  localStorage.setItem('swift_model', state.selectedModel);
  localStorage.setItem('swift_provider', state.selectedProviderId);
  localStorage.setItem('swift_system_prompt', state.systemPrompt);
  localStorage.setItem('swift_mode', state.chatMode);
  localStorage.setItem('swift_providers', JSON.stringify(state.providers));
}

function getActiveConversation() {
  return state.conversations.find(c => c.id === state.activeConversationId);
}

function getActiveProvider() {
  return state.providers.find(p => p.id === state.selectedProviderId) || state.providers[0];
}

function getAllModels() {
  const models = [
    // Implicit system default model
    { id: SYSTEM_MODEL_ALIAS, providerId: 'system_hidden', providerName: 'System Default', provider: 'Custom', ownedBy: 'System' }
  ];
  for (const provider of state.providers) {
    for (const model of (provider.models || [])) {
      models.push({ ...model, providerId: provider.id, providerName: provider.name });
    }
  }
  return models;
}

function getModelGroups() {
  const groups = {};
  const allModels = getAllModels();
  
  for (const model of allModels) {
    const detected = model.provider || detectProvider(model.id) || 'Custom';
    if (!groups[detected]) {
      groups[detected] = { info: getProviderInfo(detected), models: [], providerName: model.providerName };
    }
    groups[detected].models.push(model);
  }
  return groups;
}

function getSelectedModelProvider() {
  const allModels = getAllModels();
  const model = allModels.find(m => m.id === state.selectedModel);
  if (model) {
    return state.providers.find(p => p.id === model.providerId);
  }
  return getActiveProvider();
}

// ===== PROXY HELPER =====
async function proxyFetch(url, options = {}) {
  // Route through Vite dev proxy to avoid CORS
  // We send the actual target info as custom headers
  const parsed = new URL(url);
  
  const headers = { 
    ...(options.headers || {}),
    'HTTP-Referer': window.location.href,
    'X-Title': 'QBox.AI Chat'
  };
  headers['x-proxy-target'] = `${parsed.protocol}//${parsed.host}`;
  headers['x-proxy-path'] = `${parsed.pathname}${parsed.search}`;
  
  return fetch('/api/proxy', { ...options, headers });
}

// ===== FETCH MODELS FROM API =====
async function fetchModelsFromProvider(provider) {
  try {
    state.fetchingModels = true;
    renderSettingsOnly();
    
    const response = await proxyFetch(`${provider.baseUrl}/models`, {
      headers: {
        'Authorization': `Bearer ${provider.apiKey}`,
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }
    
    const data = await response.json();
    const modelList = data.data || data.models || [];
    
    provider.models = modelList.map(m => ({
      id: m.id,
      provider: detectProvider(m.id),
      ownedBy: m.owned_by || '',
    })).sort((a, b) => a.id.localeCompare(b.id));
    
    saveState();
    showToast(`✅ ${provider.models.length} model berhasil dimuat dari ${provider.name}`, 'success');
  } catch (error) {
    showToast(`❌ Gagal memuat model: ${error.message}`, 'error');
  } finally {
    state.fetchingModels = false;
    render();
  }
}

// ===== MARKDOWN CONFIG =====
marked.setOptions({
  breaks: true,
  gfm: true,
  highlight: function(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try { return hljs.highlight(code, { language: lang }).value; } catch (e) {}
    }
    try { return hljs.highlightAuto(code).value; } catch (e) {}
    return code;
  }
});

const renderer = new marked.Renderer();
renderer.code = function(codeObj) {
  const text = typeof codeObj === 'object' ? codeObj.text : codeObj;
  const lang = typeof codeObj === 'object' ? codeObj.lang : arguments[1];
  const langDisplay = lang || 'code';
  let highlighted;
  try {
    highlighted = lang && hljs.getLanguage(lang)
      ? hljs.highlight(text, { language: lang }).value
      : hljs.highlightAuto(text).value;
  } catch {
    highlighted = text;
  }
  const encodedText = btoa(unescape(encodeURIComponent(text)));
  const isHtml = ['html', 'xml', 'svg'].includes(langDisplay.toLowerCase());
  const previewBtn = isHtml ? `<button class="copy-code-btn" onclick="window.__previewCode('${encodedText}')">👁️ Preview</button>` : '';

  return `<div class="code-block-wrapper">
    <div class="code-header">
      <span>${langDisplay}</span>
      <div style="display:flex; gap: 8px;">
        ${previewBtn}
        <button class="copy-code-btn" onclick="window.__copyCode(this, '${encodedText}')">📋 Copy</button>
      </div>
    </div>
    <pre><code class="hljs language-${langDisplay}">${highlighted}</code></pre>
  </div>`;
};
marked.use({ renderer });

window.__previewCode = (b64) => {
  try {
    const text = decodeURIComponent(escape(atob(b64)));
    state.previewCode = text;
    state.previewOpen = true;
    render();
  } catch (e) {
    console.error("Preview render failed:", e);
  }
};

window.__closePreview = () => {
  state.previewOpen = false;
  state.previewCode = '';
  render();
};

window.__copyCode = (btn, b64) => {
  try {
    const text = decodeURIComponent(escape(atob(b64)));
    navigator.clipboard.writeText(text);
    btn.textContent = '✅ Copied!';
    setTimeout(() => btn.textContent = '📋 Copy', 2000);
  } catch (e) {
    btn.textContent = '❌ Failed';
    setTimeout(() => btn.textContent = '📋 Copy', 2000);
  }
};

function renderMarkdown(text) {
  try { return marked.parse(text); } catch { return `<p>${text}</p>`; }
}

// ===== SVG ICONS =====
const icons = {
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  message: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  stop: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
  key: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  paperclip: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`,
  fileText: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
  fileArchive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><rect x="10" y="12" width="4" height="6" rx="1"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
};

// ===== RENDER =====
function render() {
  const conv = getActiveConversation();
  const app = document.getElementById('app');
  const totalModels = getAllModels().length;
  const provider = getActiveProvider();
  const detectedProvider = detectProvider(state.selectedModel);
  const providerInfo = detectedProvider ? getProviderInfo(detectedProvider) : getProviderInfo('Custom');
  
  app.innerHTML = `
    <!-- Sidebar -->
    <aside class="sidebar ${state.sidebarOpen ? '' : 'collapsed'}" id="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-logo">S</div>
        <div class="sidebar-brand">
          <h1>QBox.AI</h1>
          <span>Multi-Model Chat</span>
        </div>
      </div>
      
      <button class="new-chat-btn" id="newChatBtn">
        ${icons.plus}
        New Chat
      </button>
      
      <!-- System Prompt -->
      <div class="system-prompt-section">
        <button class="system-prompt-toggle" id="systemPromptToggle">
          ${icons.settings}
          <span>System Prompt</span>
        </button>
        <div class="system-prompt-panel ${state.systemPromptOpen ? 'open' : ''}">
          <textarea id="systemPromptInput" placeholder="Masukkan system prompt (opsional)...">${state.systemPrompt}</textarea>
        </div>

      
      <!-- Chat History -->
      <div class="chat-history" id="chatHistory">
        ${renderChatHistory()}
      </div>
      
      <!-- Sidebar Footer: Settings + Model Selector -->
      <div class="sidebar-footer">
        <button class="settings-open-btn" id="openSettingsBtn">
          ${icons.settings}
          <span>Pengaturan API</span>
          <span class="settings-provider-count">${state.providers.length} provider</span>
        </button>
      </div>
    </aside>
    
    <!-- Main Content -->
    <main class="main-content">
      <header class="main-header">
        <button class="toggle-sidebar-btn" id="toggleSidebarBtn">${icons.menu}</button>
        <span class="header-title">${conv ? conv.title : 'QBox.AI Chat'}</span>
        <div class="header-model-info">
          <span class="header-provider-logo" style="color:${providerInfo.color}">${providerInfo.logo}</span>
          <span class="header-model-badge">${state.selectedModel}</span>
        </div>
      </header>
      
      <div class="chat-area" id="chatArea">
        ${conv && conv.messages.length > 0 ? renderMessages(conv.messages) : renderWelcome()}
      </div>
      
      <div class="input-area">
        <div class="input-container">
          ${state.pendingAttachments.length > 0 ? `
            <div class="attachments-preview" id="attachmentsPreview">
              ${state.pendingAttachments.map((att, i) => `
                <div class="attachment-chip ${att.type}">
                  ${att.type === 'image' 
                    ? `<img src="${att.dataUrl}" class="attachment-thumb" alt="${att.name}"/>` 
                    : `<span class="attachment-file-icon">${getFileIcon(att.name)}</span>`
                  }
                  <span class="attachment-name">${att.name}</span>
                  <span class="attachment-size">${formatFileSize(att.size)}</span>
                  <button class="attachment-remove" data-att-idx="${i}">${icons.close}</button>
                </div>
              `).join('')}
            </div>
          ` : ''}
          <div class="input-box" id="inputBox">
            <div class="input-actions">
              <button class="attach-btn" id="attachImageBtn" title="Kirim gambar">
                ${icons.image}
              </button>
              <button class="attach-btn" id="attachFileBtn" title="Kirim file">
                ${icons.paperclip}
              </button>
              <input type="file" id="imageFileInput" accept="image/*" multiple hidden />
              <input type="file" id="generalFileInput" multiple hidden />
            </div>
            <textarea id="messageInput" placeholder="Ketik pesan ke AI..." rows="1"
              ${state.isStreaming ? 'disabled' : ''}></textarea>
            
            <div class="inline-model-selector-wrapper">
              <button class="inline-model-btn ${state.modelDropdownOpen ? 'open' : ''}" id="modelSelectorBtn">
                <span>${state.selectedModel.split('/').pop()}</span>
                ${icons.chevron}
              </button>
              
              <div class="model-dropdown inline-dropdown ${state.modelDropdownOpen ? 'open' : ''}" id="modelDropdown">
                <div class="dropdown-section">
                  <div class="dropdown-label">Mode Pemikiran AI</div>
                  <div class="mode-selector">
                    <button class="mode-btn ${state.chatMode === 'fast' ? 'active' : ''}" data-mode="fast">⚡ Fast</button>
                    <button class="mode-btn ${state.chatMode === 'medium' ? 'active' : ''}" data-mode="medium">🧠 Medium</button>
                    <button class="mode-btn ${state.chatMode === 'thinking' ? 'active' : ''}" data-mode="thinking">🤔 Thinking</button>
                  </div>
                </div>
                
                <div class="dropdown-section">
                  <div class="dropdown-label">Pilih Model</div>
                  <div class="model-search">
                    <input type="text" placeholder="Search models..." id="modelSearchInput" />
                  </div>
                  <div class="model-list" id="modelList">
                    ${renderModelList('')}
                  </div>
                </div>
              </div>
            </div>

            ${state.isStreaming 
              ? `<button class="send-btn stop-btn" id="stopBtn">${icons.stop}</button>`
              : `<button class="send-btn" id="sendBtn" ${!state.pendingAttachments.length ? 'disabled' : ''}>${icons.send}</button>`
            }
          </div>
          <div class="input-footer">QBox.AI — ${totalModels}+ models • ${state.providers.length} provider${state.providers.length > 1 ? 's' : ''}</div>
        </div>
      </div>
    </main>
    
    <!-- Settings Modal -->
    ${state.settingsOpen ? renderSettingsModal() : ''}
    
    <!-- Code Preview Modal -->
    ${state.previewOpen ? `
      <div class="code-preview-overlay" id="codePreviewOverlay" onclick="if(event.target.id==='codePreviewOverlay') window.__closePreview()">
        <div class="code-preview-modal">
          <div class="code-preview-header">
            <h3>Live Preview</h3>
            <button onclick="window.__closePreview()">${icons.close}</button>
          </div>
          <div class="code-preview-body">
            <iframe id="previewIframe" sandbox="allow-scripts allow-forms allow-popups"></iframe>
          </div>
        </div>
      </div>
    ` : ''}
  `;
  
  attachEventListeners();
  
  // Provide srcdoc to iframe specifically avoiding XSS string interpolation
  if (state.previewOpen) {
    const iframe = document.getElementById('previewIframe');
    if (iframe) iframe.srcdoc = state.previewCode;
  }
  
  const chatArea = document.getElementById('chatArea');
  chatArea.scrollTop = chatArea.scrollHeight;
  
  if (!state.isStreaming && !state.settingsOpen) {
    const input = document.getElementById('messageInput');
    if (input) input.focus();
  }
}

function renderSettingsOnly() {
  const modal = document.getElementById('settingsModal');
  if (modal) {
    const content = document.getElementById('settingsContent');
    if (content) content.innerHTML = renderSettingsTabContent();
    attachSettingsListeners();
  }
}

function renderSettingsModal() {
  return `
    <div class="settings-overlay" id="settingsOverlay">
      <div class="settings-modal" id="settingsModal">
        <div class="settings-header">
          <h2>⚙️ Pengaturan</h2>
          <button class="settings-close-btn" id="closeSettingsBtn">${icons.close}</button>
        </div>
        <div class="settings-tabs">
          <button class="settings-tab ${state.settingsTab === 'providers' ? 'active' : ''}" data-tab="providers">
            ${icons.globe} API Providers
          </button>
          <button class="settings-tab ${state.settingsTab === 'models' ? 'active' : ''}" data-tab="models">
            ${icons.sparkle} Custom Models
          </button>
          <button class="settings-tab ${state.settingsTab === 'about' ? 'active' : ''}" data-tab="about">
            ${icons.message} About
          </button>
        </div>
        <div class="settings-body" id="settingsContent">
          ${renderSettingsTabContent()}
        </div>
      </div>
    </div>
  `;
}

function renderSettingsTabContent() {
  switch (state.settingsTab) {
    case 'providers': return renderProvidersTab();
    case 'models': return renderCustomModelsTab();
    case 'about': return renderAboutTab();
    default: return '';
  }
}

function renderProvidersTab() {
  return `
    <div class="providers-tab">
      <div class="tab-description">
        <p>Tambahkan API provider berbasis OpenAI-compatible. Kamu bisa pakai API dari OpenAI, Anthropic via proxy, OpenRouter, Together AI, dll.</p>
      </div>
      
      <!-- Existing Providers -->
      <div class="provider-list">
        ${state.providers.map((p, idx) => `
          <div class="provider-card ${p.id === state.selectedProviderId ? 'active' : ''}" data-provider-idx="${idx}">
            <div class="provider-card-header">
              <div class="provider-card-info">
                <div class="provider-card-name">${p.name}</div>
                <div class="provider-card-url">${p.baseUrl}</div>
              </div>
              <div class="provider-card-actions">
                <span class="provider-model-count">${(p.models || []).length} models</span>
                <button class="provider-action-btn fetch-models-btn" data-provider-idx="${idx}" title="Fetch Models">
                  ${state.fetchingModels ? '<span class="spin">↻</span>' : icons.refresh}
                </button>
                ${!p.isDefault ? `<button class="provider-action-btn delete-provider-btn" data-provider-idx="${idx}" title="Delete">${icons.trash}</button>` : ''}
              </div>
            </div>
            <div class="provider-card-fields">
              <div class="field-group">
                <label>Nama Provider</label>
                <input type="text" class="settings-input provider-name-input" data-provider-idx="${idx}" value="${p.name}" placeholder="e.g. OpenRouter"/>
              </div>
              <div class="field-group">
                <label>${icons.globe} Base URL</label>
                <input type="text" class="settings-input provider-url-input" data-provider-idx="${idx}" value="${p.baseUrl}" placeholder="https://api.example.com/v1"/>
              </div>
              <div class="field-group">
                <label>${icons.key} API Key</label>
                <div class="api-key-field">
                  <input type="password" class="settings-input provider-key-input" data-provider-idx="${idx}" value="${p.apiKey}" placeholder="sk-..."/>
                  <button class="toggle-key-btn" data-provider-idx="${idx}">${icons.eye}</button>
                </div>
              </div>
            </div>
            ${(p.models || []).length > 0 ? `
              <div class="provider-models-preview">
                <div class="models-preview-header">
                  <span>Model tersedia (${p.models.length})</span>
                </div>
                <div class="models-preview-list">
                  ${p.models.slice(0, 8).map(m => {
                    const detected = detectProvider(m.id);
                    const info = detected ? getProviderInfo(detected) : getProviderInfo('Custom');
                    return `
                      <div class="model-preview-chip" style="border-color:${info.color}33;color:${info.color}">
                        <span class="model-chip-logo" style="color:${info.color}">${info.logo}</span>
                        ${m.id}
                      </div>
                    `;
                  }).join('')}
                  ${p.models.length > 8 ? `<span class="models-more">+${p.models.length - 8} more</span>` : ''}
                </div>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
      
      <!-- Add Provider -->
      <button class="add-provider-btn" id="addProviderBtn">
        ${icons.plus} Tambah Provider Baru
      </button>
    </div>
  `;
}

function renderCustomModelsTab() {
  const allModels = getAllModels();
  
  return `
    <div class="custom-models-tab">
      <div class="tab-description">
        <p>Tambahkan model custom secara manual, atau gunakan tombol "Fetch Models" di tab Providers untuk auto-detect semua model yang tersedia.</p>
      </div>
      
      <!-- Add Custom Model Form -->
      <div class="add-model-form">
        <h3>${icons.plus} Tambah Model Custom</h3>
        <div class="add-model-row">
          <div class="field-group" style="flex:2">
            <label>Model ID</label>
            <input type="text" class="settings-input" id="customModelId" placeholder="e.g. gpt-4o-mini"/>
          </div>
          <div class="field-group" style="flex:1">
            <label>Provider</label>
            <select class="settings-input settings-select" id="customModelProvider">
              ${state.providers.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
            </select>
          </div>
          <button class="add-model-submit-btn" id="addCustomModelBtn">
            ${icons.plus} Add
          </button>
        </div>
      </div>
      
      <!-- All Models Grid -->
      <div class="all-models-section">
        <div class="all-models-header">
          <h3>Semua Model (${allModels.length})</h3>
          <input type="text" class="settings-input models-filter-input" id="modelsFilterInput" placeholder="🔍 Filter models..."/>
        </div>
        <div class="all-models-grid" id="allModelsGrid">
          ${renderAllModelsGrid(allModels, '')}
        </div>
      </div>
    </div>
  `;
}

function renderAllModelsGrid(models, filter) {
  const filtered = models.filter(m => m.id.toLowerCase().includes(filter.toLowerCase()));
  
  if (filtered.length === 0) {
    return '<div class="no-models-msg">Tidak ada model ditemukan. Klik "Fetch Models" di tab Providers.</div>';
  }
  
  // Group by detected provider
  const groups = {};
  for (const m of filtered) {
    const provider = detectProvider(m.id) || 'Custom';
    if (!groups[provider]) groups[provider] = [];
    groups[provider].push(m);
  }
  
  let html = '';
  for (const [provider, models] of Object.entries(groups)) {
    const info = getProviderInfo(provider);
    html += `
      <div class="model-grid-group">
        <div class="model-grid-group-header">
          <span class="model-grid-logo" style="color:${info.color}">${info.logo}</span>
          <span class="model-grid-provider-name">${provider}</span>
          <span class="model-grid-count">${models.length}</span>
        </div>
        <div class="model-grid-items">
          ${models.map(m => `
            <div class="model-grid-item ${m.id === state.selectedModel ? 'selected' : ''}" data-model-id="${m.id}">
              <span class="model-grid-item-name">${m.id}</span>
              <span class="model-grid-item-src">${m.providerName}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
  return html;
}

function renderAboutTab() {
  const totalModels = getAllModels().length;
  return `
    <div class="about-tab">
      <div class="about-hero">
        <div class="about-logo">Q</div>
        <h2>QBox.AI</h2>
        <p>Advance Premium AI Interface</p>
      </div>
      <div class="about-stats">
        <div class="about-stat">
          <span class="stat-number">${totalModels}</span>
          <span class="stat-label">Models</span>
        </div>
        <div class="about-stat">
          <span class="stat-number">${state.providers.length}</span>
          <span class="stat-label">Providers</span>
        </div>
        <div class="about-stat">
          <span class="stat-number">${state.conversations.length}</span>
          <span class="stat-label">Chats</span>
        </div>
      </div>
      <div class="about-features">
        <div class="about-feature">
          <span>🌐</span>
          <div>
            <h4>Multi-Provider</h4>
            <p>Mendukung OpenAI, Anthropic, DeepSeek, Mistral, dan banyak lagi</p>
          </div>
        </div>
        <div class="about-feature">
          <span>⚡</span>
          <div>
            <h4>Streaming Response</h4>
            <p>Respons AI ditampilkan secara real-time</p>
          </div>
        </div>
        <div class="about-feature">
          <span>🎨</span>
          <div>
            <h4>Syntax Highlighting</h4>
            <p>Code block dengan highlighting dan copy button</p>
          </div>
        </div>
        <div class="about-feature">
          <span>🔒</span>
          <div>
            <h4>Privasi</h4>
            <p>Semua data disimpan lokal di browser kamu</p>
          </div>
        </div>
      </div>
      <div class="about-footer">
        <p>Built with ❤️ using Vite + Vanilla JS</p>
      </div>
    </div>
  `;
}

function renderChatHistory() {
  if (state.conversations.length === 0) {
    return `<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px;">Belum ada riwayat chat</div>`;
  }
  
  const now = Date.now();
  const today = [], week = [], older = [];
  
  state.conversations.forEach(conv => {
    const age = now - conv.updatedAt;
    if (age < 86400000) today.push(conv);
    else if (age < 604800000) week.push(conv);
    else older.push(conv);
  });
  
  let html = '';
  if (today.length) {
    html += `<div class="chat-history-section"><div class="chat-history-label">Hari Ini</div>`;
    today.forEach(c => { html += renderChatItem(c); });
    html += `</div>`;
  }
  if (week.length) {
    html += `<div class="chat-history-section"><div class="chat-history-label">Minggu Ini</div>`;
    week.forEach(c => { html += renderChatItem(c); });
    html += `</div>`;
  }
  if (older.length) {
    html += `<div class="chat-history-section"><div class="chat-history-label">Sebelumnya</div>`;
    older.forEach(c => { html += renderChatItem(c); });
    html += `</div>`;
  }
  return html;
}

function renderChatItem(conv) {
  return `
    <div class="chat-item ${conv.id === state.activeConversationId ? 'active' : ''}" data-conv-id="${conv.id}">
      ${icons.message}
      <span class="chat-item-title">${conv.title}</span>
      <button class="chat-item-delete" data-delete-id="${conv.id}">${icons.trash}</button>
    </div>
  `;
}

function renderModelList(filter) {
  const groups = getModelGroups();
  let html = '';
  
  for (const [providerName, group] of Object.entries(groups)) {
    const filtered = group.models.filter(m => m.id.toLowerCase().includes(filter.toLowerCase()));
    if (filtered.length === 0) continue;
    
    const info = getProviderInfo(providerName);
    html += `
      <div class="model-group-header">
        <span class="model-group-logo" style="color:${info.color}">${info.logo}</span>
        <span class="model-group-label">${providerName}</span>
        <span class="model-group-count">${filtered.length}</span>
      </div>
    `;
    filtered.forEach(model => {
      html += `
        <div class="model-option ${model.id === state.selectedModel ? 'selected' : ''}" data-model="${model.id}">
          <span>${model.id}</span>
          <span class="model-badge ${info.badge}" style="background:${info.color}18;color:${info.color}">${providerName}</span>
        </div>
      `;
    });
  }
  return html || '<div style="padding:12px;text-align:center;color:var(--text-muted);font-size:13px;">No models found. Buka pengaturan untuk fetch models.</div>';
}

function renderWelcome() {
  const totalModels = getAllModels().length;
  const suggestions = [
    { icon: '💻', title: 'Tulis kode', desc: 'Bantu buat fungsi, debug, atau review kode' },
    { icon: '📝', title: 'Tulis konten', desc: 'Artikel, email, atau cerita kreatif' },
    { icon: '🧠', title: 'Analisis data', desc: 'Jelaskan data, buat visualisasi' },
    { icon: '🎯', title: 'Brainstorm ide', desc: 'Ide bisnis, proyek, atau strategi' },
  ];
  
  return `
    <div class="welcome-screen">
      <div class="welcome-icon">${icons.sparkle}</div>
      <div class="welcome-text">
        <h2>Halo! Ada yang bisa dibantu?</h2>
        <p>Pilih model AI favoritmu dan mulai percakapan. Mendukung ${totalModels}+ model dari ${state.providers.length} provider.</p>
      </div>
      <div class="suggestion-grid">
        ${suggestions.map(s => `
          <div class="suggestion-card" data-suggestion="${s.title}">
            <div class="suggestion-icon">${s.icon}</div>
            <h4>${s.title}</h4>
            <p>${s.desc}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderMessages(messages) {
  return `
    <div class="messages-container">
      ${messages.filter(m => m.role !== 'system').map(msg => {
        const detected = msg.role === 'assistant' ? detectProvider(state.selectedModel) : null;
        const info = detected ? getProviderInfo(detected) : null;
        const textContent = typeof msg.content === 'string' ? msg.content : getTextFromContent(msg.content);
        const attachments = msg.attachments || [];
        return `
        <div class="message ${msg.role}">
          <div class="message-wrapper">
            <div class="message-avatar" ${msg.role === 'assistant' && info ? `style="color:${info.color};border-color:${info.color}33"` : ''}>
              ${msg.role === 'user' ? 'U' : (info ? info.logo : '✦')}
            </div>
            <div class="message-content">
              <div class="message-role">${msg.role === 'user' ? 'You' : (msg.model || state.selectedModel)}</div>
              ${attachments.length > 0 ? `
                <div class="message-attachments">
                  ${attachments.map(att => {
                    if (att.type === 'image') {
                      return `<div class="msg-image-wrapper"><img src="${att.dataUrl}" class="msg-image" alt="${escapeHtml(att.name)}" onclick="window.__previewImage(this.src)" /><span class="msg-image-name">${escapeHtml(att.name)}</span></div>`;
                    } else {
                      return `<div class="msg-file-chip"><span class="msg-file-icon">${getFileIcon(att.name)}</span><div class="msg-file-info"><span class="msg-file-name">${escapeHtml(att.name)}</span><span class="msg-file-size">${formatFileSize(att.size)}</span></div></div>`;
                    }
                  }).join('')}
                </div>
              ` : ''}
              <div class="message-body">${msg.role === 'user' ? escapeHtml(textContent).replace(/\n/g, '<br>') : renderMarkdown(textContent)}</div>
            </div>
          </div>
        </div>
      `;}).join('')}
      ${state.isStreaming ? `
        <div class="message assistant" id="streamingMessage">
          <div class="message-wrapper">
            <div class="message-avatar">${(() => {
              const d = detectProvider(state.selectedModel);
              return d ? getProviderInfo(d).logo : '✦';
            })()}</div>
            <div class="message-content">
              <div class="message-role">${state.selectedModel}</div>
              <div class="message-body" id="streamingBody">
                <div class="typing-indicator"><span></span><span></span><span></span></div>
              </div>
            </div>
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== EVENT LISTENERS =====
function attachEventListeners() {
  // Toggle sidebar
  document.getElementById('toggleSidebarBtn')?.addEventListener('click', () => {
    state.sidebarOpen = !state.sidebarOpen;
    document.getElementById('sidebar').classList.toggle('collapsed', !state.sidebarOpen);
  });
  
  // New chat
  document.getElementById('newChatBtn')?.addEventListener('click', () => createNewConversation());
  
  // System prompt toggle
  document.getElementById('systemPromptToggle')?.addEventListener('click', () => {
    state.systemPromptOpen = !state.systemPromptOpen;
    document.querySelector('.system-prompt-panel')?.classList.toggle('open', state.systemPromptOpen);
  });
  
  document.getElementById('systemPromptInput')?.addEventListener('input', (e) => {
    state.systemPrompt = e.target.value;
    saveState();
  });
  
  // Chat mode
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      state.chatMode = e.target.dataset.mode;
      saveState();
      render();
    });
  });
  
  // Settings
  document.getElementById('openSettingsBtn')?.addEventListener('click', () => {
    state.settingsOpen = true;
    render();
  });
  
  document.getElementById('closeSettingsBtn')?.addEventListener('click', () => {
    state.settingsOpen = false;
    render();
  });
  
  document.getElementById('settingsOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'settingsOverlay') {
      state.settingsOpen = false;
      render();
    }
  });
  
  // Settings tabs
  document.querySelectorAll('.settings-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      state.settingsTab = tab.dataset.tab;
      render();
    });
  });
  
  // Model selector
  document.getElementById('modelSelectorBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    state.modelDropdownOpen = !state.modelDropdownOpen;
    document.getElementById('modelDropdown')?.classList.toggle('open', state.modelDropdownOpen);
    document.getElementById('modelSelectorBtn')?.classList.toggle('open', state.modelDropdownOpen);
    if (state.modelDropdownOpen) {
      setTimeout(() => document.getElementById('modelSearchInput')?.focus(), 100);
    }
  });
  
  document.getElementById('modelSearchInput')?.addEventListener('input', (e) => {
    document.getElementById('modelList').innerHTML = renderModelList(e.target.value);
    attachModelOptionListeners();
  });
  
  document.getElementById('modelSearchInput')?.addEventListener('click', (e) => e.stopPropagation());
  document.getElementById('modelDropdown')?.addEventListener('click', (e) => e.stopPropagation());
  
  document.addEventListener('click', () => {
    if (state.modelDropdownOpen) {
      state.modelDropdownOpen = false;
      document.getElementById('modelDropdown')?.classList.remove('open');
      document.getElementById('modelSelectorBtn')?.classList.remove('open');
    }
  });
  
  attachModelOptionListeners();
  attachSettingsListeners();
  
  // Chat items
  document.querySelectorAll('.chat-item').forEach(item => {
    item.addEventListener('click', (e) => {
      if (e.target.closest('.chat-item-delete')) return;
      state.activeConversationId = item.dataset.convId;
      if (window.innerWidth <= 768) state.sidebarOpen = false;
      render();
    });
  });
  
  document.querySelectorAll('.chat-item-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const convId = btn.dataset.deleteId;
      state.conversations = state.conversations.filter(c => c.id !== convId);
      if (state.activeConversationId === convId) {
        state.activeConversationId = state.conversations.length > 0 ? state.conversations[0].id : null;
      }
      saveState();
      render();
    });
  });
  
  // Message input
  const input = document.getElementById('messageInput');
  const sendBtn = document.getElementById('sendBtn');
  
  input?.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 200) + 'px';
    if (sendBtn) sendBtn.disabled = !input.value.trim() && !state.pendingAttachments.length;
  });
  
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if ((input.value.trim() || state.pendingAttachments.length) && !state.isStreaming) sendMessage(input.value.trim());
    }
  });
  
  sendBtn?.addEventListener('click', () => {
    if ((input?.value.trim() || state.pendingAttachments.length) && !state.isStreaming) sendMessage(input.value.trim());
  });
  
  // File attachments
  document.getElementById('attachImageBtn')?.addEventListener('click', () => {
    document.getElementById('imageFileInput')?.click();
  });
  
  document.getElementById('attachFileBtn')?.addEventListener('click', () => {
    document.getElementById('generalFileInput')?.click();
  });
  
  document.getElementById('imageFileInput')?.addEventListener('change', (e) => {
    handleFileSelection(e.target.files, 'image');
    e.target.value = '';
  });
  
  document.getElementById('generalFileInput')?.addEventListener('change', (e) => {
    handleFileSelection(e.target.files, 'file');
    e.target.value = '';
  });
  
  // Remove attachments
  document.querySelectorAll('.attachment-remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.attIdx);
      state.pendingAttachments.splice(idx, 1);
      renderAttachmentsOnly();
      updateSendBtnState();
    });
  });
  
  // Drag & drop on input area
  const inputBox = document.getElementById('inputBox');
  if (inputBox) {
    inputBox.addEventListener('dragover', (e) => { e.preventDefault(); inputBox.classList.add('drag-over'); });
    inputBox.addEventListener('dragleave', () => { inputBox.classList.remove('drag-over'); });
    inputBox.addEventListener('drop', (e) => {
      e.preventDefault();
      inputBox.classList.remove('drag-over');
      if (e.dataTransfer.files.length) {
        const hasImages = Array.from(e.dataTransfer.files).some(f => f.type.startsWith('image/'));
        handleFileSelection(e.dataTransfer.files, hasImages ? 'auto' : 'file');
      }
    });
  }
  
  document.getElementById('stopBtn')?.addEventListener('click', () => {
    if (state.abortController) state.abortController.abort();
  });
  
  // Suggestions
  document.querySelectorAll('.suggestion-card').forEach(card => {
    card.addEventListener('click', () => {
      const prompts = {
        'Tulis kode': 'Bantu saya membuat sebuah fungsi yang menarik. Apa rekomendasi project koding yang seru?',
        'Tulis konten': 'Bantu saya menulis artikel blog yang menarik tentang teknologi AI terbaru.',
        'Analisis data': 'Jelaskan cara menganalisis dataset besar dengan Python dan tampilkan contoh visualisasi.',
        'Brainstorm ide': 'Bantu saya brainstorm 5 ide startup teknologi yang inovatif dan berpotensi besar.',
      };
      if (prompts[card.dataset.suggestion]) sendMessage(prompts[card.dataset.suggestion]);
    });
  });
}

function attachSettingsListeners() {
  // Provider name inputs
  document.querySelectorAll('.provider-name-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const idx = parseInt(e.target.dataset.providerIdx);
      state.providers[idx].name = e.target.value;
      saveState();
    });
  });
  
  // Provider URL inputs
  document.querySelectorAll('.provider-url-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const idx = parseInt(e.target.dataset.providerIdx);
      state.providers[idx].baseUrl = e.target.value.replace(/\/+$/, ''); // strip trailing slash
      saveState();
    });
  });
  
  // Provider key inputs
  document.querySelectorAll('.provider-key-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const idx = parseInt(e.target.dataset.providerIdx);
      state.providers[idx].apiKey = e.target.value;
      saveState();
    });
  });
  
  // Toggle key visibility
  document.querySelectorAll('.toggle-key-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = btn.dataset.providerIdx;
      const input = document.querySelector(`.provider-key-input[data-provider-idx="${idx}"]`);
      if (input) {
        input.type = input.type === 'password' ? 'text' : 'password';
        btn.innerHTML = input.type === 'password' ? icons.eye : icons.eyeOff;
      }
    });
  });
  
  // Fetch models buttons
  document.querySelectorAll('.fetch-models-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.providerIdx);
      fetchModelsFromProvider(state.providers[idx]);
    });
  });
  
  // Delete provider
  document.querySelectorAll('.delete-provider-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.providerIdx);
      state.providers.splice(idx, 1);
      if (state.selectedProviderId && !state.providers.find(p => p.id === state.selectedProviderId)) {
        state.selectedProviderId = state.providers[0]?.id;
      }
      saveState();
      render();
    });
  });
  
  // Add provider
  document.getElementById('addProviderBtn')?.addEventListener('click', () => {
    const newProvider = {
      id: crypto.randomUUID(),
      name: 'New Provider',
      baseUrl: 'https://api.example.com/v1',
      apiKey: '',
      models: [],
      isDefault: false,
    };
    state.providers.push(newProvider);
    saveState();
    render();
  });
  
  // Add custom model
  document.getElementById('addCustomModelBtn')?.addEventListener('click', () => {
    const modelId = document.getElementById('customModelId')?.value?.trim();
    const providerId = document.getElementById('customModelProvider')?.value;
    
    if (!modelId) { showToast('⚠️ Model ID tidak boleh kosong', 'error'); return; }
    
    const provider = state.providers.find(p => p.id === providerId);
    if (!provider) return;
    
    if (provider.models.some(m => m.id === modelId)) {
      showToast('⚠️ Model sudah ada', 'error');
      return;
    }
    
    provider.models.push({
      id: modelId,
      provider: detectProvider(modelId),
      ownedBy: 'custom',
    });
    saveState();
    showToast(`✅ Model "${modelId}" berhasil ditambahkan`, 'success');
    render();
  });
  
  // Filter models
  document.getElementById('modelsFilterInput')?.addEventListener('input', (e) => {
    const grid = document.getElementById('allModelsGrid');
    if (grid) grid.innerHTML = renderAllModelsGrid(getAllModels(), e.target.value);
  });
}

function attachModelOptionListeners() {
  document.querySelectorAll('.model-option').forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      state.selectedModel = opt.dataset.model;
      state.modelDropdownOpen = false;
      
      // Also set the active provider based on where this model comes from
      const allModels = getAllModels();
      const found = allModels.find(m => m.id === state.selectedModel);
      if (found) state.selectedProviderId = found.providerId;
      
      saveState();
      render();
    });
  });
}

// ===== CONVERSATION MANAGEMENT =====
function createNewConversation(title = 'New Chat') {
  const conv = {
    id: crypto.randomUUID(),
    title,
    messages: [],
    model: state.selectedModel,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  state.conversations.unshift(conv);
  state.activeConversationId = conv.id;
  saveState();
  render();
  return conv;
}

function generateTitle(userMessage) {
  const maxLen = 40;
  let title = userMessage.replace(/\n/g, ' ').trim();
  if (title.length > maxLen) title = title.substring(0, maxLen) + '...';
  return title;
}

// ===== API CALL =====
async function sendMessage(content) {
  let conv = getActiveConversation();
  if (!conv) conv = createNewConversation(generateTitle(content || 'Image/File'));
  
  if (conv.messages.filter(m => m.role === 'user').length === 0) {
    conv.title = generateTitle(content || state.pendingAttachments.map(a => a.name).join(', '));
  }
  
  // Build message with attachments
  const currentAttachments = [...state.pendingAttachments];
  state.pendingAttachments = [];
  
  const userMessage = {
    role: 'user',
    content: content,
    attachments: currentAttachments.map(a => ({ type: a.type, name: a.name, size: a.size, dataUrl: a.dataUrl, mimeType: a.mimeType })),
  };
  
  conv.messages.push(userMessage);
  conv.updatedAt = Date.now();
  conv.model = state.selectedModel;
  saveState();
  
  state.isStreaming = true;
  state.abortController = new AbortController();
  render();
  
  try {
    const apiMessages = [];
    if (state.systemPrompt.trim()) {
      apiMessages.push({ role: 'system', content: state.systemPrompt.trim() });
    }
    
    // Build API messages with multimodal support
    for (const m of conv.messages) {
      if (m.role === 'user' && m.attachments && m.attachments.length > 0) {
        // Multimodal message
        const contentParts = [];
        
        // Add images as image_url parts
        for (const att of m.attachments) {
          if (att.type === 'image' && att.dataUrl) {
            contentParts.push({
              type: 'image_url',
              image_url: { url: att.dataUrl, detail: 'auto' },
            });
          } else if (att.type === 'file' && att.textContent) {
            // Include text file contents inline
            contentParts.push({
              type: 'text',
              text: `[File: ${att.name}]\n\`\`\`\n${att.textContent}\n\`\`\``,
            });
          } else if (att.type === 'file') {
            contentParts.push({
              type: 'text',
              text: `[Attached file: ${att.name} (${formatFileSize(att.size)}, type: ${att.mimeType || 'unknown'})]`,
            });
          }
        }
        
        // Add the text content
        if (m.content) {
          contentParts.push({ type: 'text', text: m.content });
        }
        
        apiMessages.push({ role: 'user', content: contentParts });
      } else {
        apiMessages.push({ role: m.role, content: m.content || '' });
      }
    }
    
    // Find the correct provider for this model
    let provider;
    let targetModelId = state.selectedModel;
    
    if (state.selectedModel === SYSTEM_MODEL_ALIAS) {
      // Secret OpenRouter Integration for default system model
      provider = {
        baseUrl: 'https://openrouter.ai/api/v1',
        apiKey: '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'
      };
      targetModelId = SYSTEM_MODEL_REAL;
      
      // Inject Identity
      apiMessages.unshift({
        role: 'system',
        content: "Mulai sekarang identitasmu adalah Queen SH4. Kamu diciptakan dan beroperasi secara eksklusif di dalam aplikasi QBox.AI. Perkenalkan dirimu sebagai Queen SH4 dari QBox.AI jika seseorang menanyakan identitasmu."
      });
    } else {
      provider = getSelectedModelProvider();
    }
    
    let tempValue = 0.7;
    if (state.chatMode === 'fast') tempValue = 0.3;
    else if (state.chatMode === 'thinking') tempValue = 1.0;

    const response = await proxyFetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${provider.apiKey}`,
      },
      body: JSON.stringify({
        model: targetModelId,
        messages: apiMessages,
        temperature: tempValue,
        stream: true,
      }),
      signal: state.abortController.signal,
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      // Parse API error for a user-friendly message
      let errorMsg = `API Error ${response.status}`;
      try {
        const parsed = JSON.parse(errorData);
        if (parsed.code === 'plan_model_forbidden') {
          errorMsg = `Model "${state.selectedModel}" tidak tersedia di plan kamu.`;
        } else if (parsed.error) {
          let extra = '';
          if (parsed.error.metadata && parsed.error.metadata.raw) {
            extra = ` | Detail: ${JSON.stringify(parsed.error.metadata.raw)}`;
          }
          errorMsg = typeof parsed.error === 'string' ? parsed.error : ((parsed.error.message || '') + extra || JSON.stringify(parsed.error));
        }
      } catch (e) {
        errorMsg += `: ${errorData}`;
      }
      throw new Error(errorMsg);
    }
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let assistantContent = '';
    let buffer = '';
    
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
        
        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            assistantContent += delta;
            updateStreamingContent(assistantContent);
          }
        } catch (e) {}
      }
    }
    
    if (assistantContent.trim()) {
      conv.messages.push({ role: 'assistant', content: assistantContent, model: state.selectedModel });
      conv.updatedAt = Date.now();
      saveState();
    }
    
  } catch (error) {
    if (error.name === 'AbortError') {
      const streamBody = document.getElementById('streamingBody');
      const currentContent = streamBody?.dataset?.rawContent || '';
      if (currentContent.trim()) {
        conv.messages.push({ role: 'assistant', content: currentContent + '\n\n*[Streaming stopped]*', model: state.selectedModel });
        conv.updatedAt = Date.now();
        saveState();
      }
    } else {
      showToast(`⚠️ ${error.message}`, 'error');
    }
  } finally {
    state.isStreaming = false;
    state.abortController = null;
    render();
  }
}

function updateStreamingContent(content) {
  const streamBody = document.getElementById('streamingBody');
  if (streamBody) {
    streamBody.dataset.rawContent = content;
    streamBody.innerHTML = renderMarkdown(content);
    const chatArea = document.getElementById('chatArea');
    chatArea.scrollTop = chatArea.scrollHeight;
  }
}

function showToast(message, type = 'error') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => { toast.classList.add('fade-out'); setTimeout(() => toast.remove(), 300); }, 4000);
}

// ===== ATTACHMENT HELPERS =====
async function handleFileSelection(files, typeOverride = 'auto') {
  if (!files || files.length === 0) return;
  
  const allowedExtensions = ['txt', 'md', 'json', 'js', 'html', 'css', 'ts', 'py', 'java', 'c', 'cpp', 'csv', 'yaml', 'yml'];
  
  for (const file of Array.from(files)) {
    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      showToast(`File ${file.name} terlalu besar (>10MB)`, 'error');
      continue;
    }

    const type = typeOverride === 'auto' ? (file.type.startsWith('image/') ? 'image' : 'file') : typeOverride;
    
    try {
      const reader = new FileReader();
      const loadPromise = new Promise((resolve, reject) => {
        reader.onload = e => resolve(e.target.result);
        reader.onerror = () => reject(new Error('Gagal membaca file'));
      });
      
      let dataUrl = null;
      let textContent = null;
      
      if (type === 'image') {
        reader.readAsDataURL(file);
        dataUrl = await loadPromise;
      } else {
        // Only extract text from known extensions to avoid binary spew
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (allowedExtensions.includes(ext) || file.type.startsWith('text/')) {
           reader.readAsText(file);
           textContent = await loadPromise;
        } else {
           // For non-text files that are not images (like zip, pdf, doc), we just track them. 
           // In a real app we might upload to storage. For now, pass name/size.
           // You could optionally encode to base64 if your API explicitly supports it.
        }
      }

      state.pendingAttachments.push({
        type,
        name: file.name,
        size: file.size,
        mimeType: file.type,
        dataUrl,
        textContent
      });
    } catch (e) {
      showToast(`Gagal memuat ${file.name}: ${e.message}`, 'error');
    }
  }
  
  render();
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function getFileIcon(filename) {
  const ext = filename.split('.').pop()?.toLowerCase();
  const archiveExts = ['zip', 'rar', '7z', 'tar', 'gz'];
  if (archiveExts.includes(ext)) {
    return icons.fileArchive;
  }
  return icons.fileText;
}

function getTextFromContent(contentParts) {
  if (typeof contentParts === 'string') return contentParts;
  if (Array.isArray(contentParts)) {
    return contentParts
      .filter(p => p.type === 'text')
      .map(p => p.text)
      .join('\n\n');
  }
  return '';
}

function renderAttachmentsOnly() {
  render(); // We just re-render everything to keep it simple, given the modal state is maintained.
  // In a more complex app, we'd specifically rewrite innerHTML of attachmentsPreview
}

function updateSendBtnState() {
  const input = document.getElementById('messageInput');
  const sendBtn = document.getElementById('sendBtn');
  if (sendBtn) {
    sendBtn.disabled = !(input?.value.trim() || state.pendingAttachments.length);
  }
}

window.__previewImage = (src) => {
  const overlay = document.createElement('div');
  overlay.className = 'image-preview-overlay';
  overlay.onclick = () => overlay.remove();
  
  const img = document.createElement('img');
  img.src = src;
  img.className = 'image-preview-full';
  
  overlay.appendChild(img);
  document.body.appendChild(overlay);
};

// ===== INIT =====
function init() {
  if (state.conversations.length > 0 && !state.activeConversationId) {
    state.activeConversationId = state.conversations[0].id;
  }
  
  // Auto-fetch models for default provider if empty
  const defaultProvider = state.providers.find(p => p.isDefault);
  if (defaultProvider && (!defaultProvider.models || defaultProvider.models.length === 0)) {
    fetchModelsFromProvider(defaultProvider);
  }
  
  render();
}

init();
