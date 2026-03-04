import React, { useState, useEffect, FormEvent, useRef } from 'react';
import { createRoot } from 'react-dom/client';

// --- TYPES ---
interface Link {
  id: number;
  url: string;
  note?: string;
}

interface TokenUsage {
  date: string;
  textTokens: number;
  imageTokens: number;
}

interface AppData {
  links: Link[];
  theme: string;
  language: Language;
  apiKey: string;
  tokenUsage: TokenUsage[];
}

type Language = 'es' | 'en' | 'zh';

// --- TRANSLATIONS ---
const translations = {
  es: {
    title: 'Link Saver',
    subtitle: 'Guarda tus enlaces importantes. Accesibles offline.',
    addLink: 'Añadir Enlace',
    placeholderUrl: 'https://ejemplo.com',
    placeholderNote: 'Añade tu nota...',
    save: 'Guardar',
    cancel: 'Cancelar',
    delete: 'Eliminar',
    copy: 'Copiar Enlace',
    qr: 'Generar QR',
    editLink: 'Editar Enlace',
    editNote: 'Editar Nota',
    addNote: 'Añadir Nota',
    share: 'Compartir',
    settings: 'Ajustes',
    general: 'General',
    data: 'Datos',
    analytics: 'Analíticas',
    apiKeyLabel: 'API Key de Gemini / Terceros',
    apiKeyPlaceholder: 'Introduce tu API Key',
    language: 'Idioma',
    exportData: 'Exportar Datos (JSON)',
    importData: 'Importar Datos (JSON)',
    importBtn: 'Seleccionar archivo...',
    tokenUsage: 'Uso de Tokens (30 días)',
    textTokens: 'Tokens Texto',
    imageTokens: 'Tokens Imagen',
    total: 'Total',
    noData: 'No hay datos de uso recientes.',
    pomodoro: 'Pomodoro',
    start: 'Iniciar',
    pause: 'Pausar',
    reset: 'Reset',
    validUrlError: 'Por favor, introduce una URL válida.',
    linkCopied: '¡Enlace copiado!',
    shareTitle: 'Enlace compartido desde Link Saver',
    emptyList: 'Aún no has guardado ningún enlace.',
    importSuccess: 'Datos importados correctamente.',
    importError: 'Error al importar datos. Verifica el formato JSON.',
  },
  en: {
    title: 'Link Saver',
    subtitle: 'Save your important links. Accessible offline.',
    addLink: 'Add Link',
    placeholderUrl: 'https://example.com',
    placeholderNote: 'Add a note...',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    copy: 'Copy Link',
    qr: 'Generate QR',
    editLink: 'Edit Link',
    editNote: 'Edit Note',
    addNote: 'Add Note',
    share: 'Share',
    settings: 'Settings',
    general: 'General',
    data: 'Data',
    analytics: 'Analytics',
    apiKeyLabel: 'Gemini / Third Party API Key',
    apiKeyPlaceholder: 'Enter your API Key',
    language: 'Language',
    exportData: 'Export Data (JSON)',
    importData: 'Import Data (JSON)',
    importBtn: 'Select file...',
    tokenUsage: 'Token Usage (30 days)',
    textTokens: 'Text Tokens',
    imageTokens: 'Image Tokens',
    total: 'Total',
    noData: 'No recent usage data.',
    pomodoro: 'Pomodoro',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    validUrlError: 'Please enter a valid URL.',
    linkCopied: 'Link copied!',
    shareTitle: 'Shared link from Link Saver',
    emptyList: 'You haven\'t saved any links yet.',
    importSuccess: 'Data imported successfully.',
    importError: 'Error importing data. Check JSON format.',
  },
  zh: {
    title: '链接保存器',
    subtitle: '保存您的重要链接。离线可用。',
    addLink: '添加链接',
    placeholderUrl: 'https://example.com',
    placeholderNote: '添加备注...',
    save: '保存',
    cancel: '取消',
    delete: '删除',
    copy: '复制链接',
    qr: '生成二维码',
    editLink: '编辑链接',
    editNote: '编辑备注',
    addNote: '添加备注',
    share: '分享',
    settings: '设置',
    general: '通用',
    data: '数据',
    analytics: '分析',
    apiKeyLabel: 'Gemini / 第三方 API 密钥',
    apiKeyPlaceholder: '输入您的 API 密钥',
    language: '语言',
    exportData: '导出数据 (JSON)',
    importData: '导入数据 (JSON)',
    importBtn: '选择文件...',
    tokenUsage: 'Token 使用情况 (30天)',
    textTokens: '文本 Token',
    imageTokens: '图像 Token',
    total: '总计',
    noData: '没有最近的使用数据。',
    pomodoro: '番茄钟',
    start: '开始',
    pause: '暂停',
    reset: '重置',
    validUrlError: '请输入有效的 URL。',
    linkCopied: '链接已复制！',
    shareTitle: '来自链接保存器的分享',
    emptyList: '您还没有保存任何链接。',
    importSuccess: '数据导入成功。',
    importError: '导入数据时出错。请检查 JSON 格式。',
  }
};

// --- COMPONENTS ---

const PomodoroTimer = ({ t }: { t: any }) => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: number | undefined;
    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Optional: Play sound or notification
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(25 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="pomodoro-container">
      <div className="pomodoro-display">
        <span className="pomodoro-label">🍅 {t.pomodoro}</span>
        <span className="pomodoro-time">{formatTime(timeLeft)}</span>
      </div>
      <div className="pomodoro-controls">
        <button onClick={toggleTimer} className="pomodoro-btn" title={isActive ? t.pause : t.start}>
          {isActive ? 
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg> : 
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          }
        </button>
        <button onClick={resetTimer} className="pomodoro-btn" title={t.reset}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 2v6h6"></path><path d="M3 13a9 9 0 1 0 3-7.7L3 8"></path></svg>
        </button>
      </div>
    </div>
  );
};

const AnalyticsChart = ({ data, t }: { data: TokenUsage[], t: any }) => {
  const maxTokens = Math.max(...data.map(d => d.textTokens + d.imageTokens), 100);

  return (
    <div className="analytics-container">
      <h3>{t.tokenUsage}</h3>
      {data.length === 0 ? (
        <p className="no-data">{t.noData}</p>
      ) : (
        <div className="chart-wrapper">
          {data.slice(-30).map((day, index) => {
            const total = day.textTokens + day.imageTokens;
            const height = (total / maxTokens) * 100;
            return (
              <div key={index} className="chart-bar-container" title={`${day.date}: ${total} tokens`}>
                <div className="chart-bar" style={{ height: `${height}%` }}>
                  <div className="bar-image" style={{ height: `${(day.imageTokens / total) * 100}%` }}></div>
                  <div className="bar-text" style={{ height: `${(day.textTokens / total) * 100}%` }}></div>
                </div>
                <span className="chart-label">{day.date.slice(5)}</span>
              </div>
            );
          })}
        </div>
      )}
      <div className="chart-legend">
        <div className="legend-item"><span className="dot text-dot"></span> {t.textTokens}</div>
        <div className="legend-item"><span className="dot image-dot"></span> {t.imageTokens}</div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

const App = () => {
  const [links, setLinks] = useState<Link[]>([]);
  const [newLink, setNewLink] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingUrl, setEditingUrl] = useState<string>('');
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [noteText, setNoteText] = useState('');
  
  // New States
  const [language, setLanguage] = useState<Language>('es');
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [tokenUsage, setTokenUsage] = useState<TokenUsage[]>([]);
  const [settingsTab, setSettingsTab] = useState<'general' | 'data' | 'analytics'>('general');

  const menuRef = useRef<HTMLDivElement | null>(null);
  const t = translations[language];

  // Initialize
  useEffect(() => {
    try {
      const savedLinks = localStorage.getItem('savedLinks');
      if (savedLinks) setLinks(JSON.parse(savedLinks));
      
      const savedTheme = localStorage.getItem('theme');
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (savedTheme === 'dark' || (!savedTheme && prefersDark)) setIsDarkMode(true);

      const savedLang = localStorage.getItem('language') as Language;
      if (savedLang) setLanguage(savedLang);

      const savedKey = localStorage.getItem('apiKey');
      if (savedKey) setApiKey(savedKey);

      const savedUsage = localStorage.getItem('tokenUsage');
      if (savedUsage) setTokenUsage(JSON.parse(savedUsage));

    } catch (error) {
      console.error("Failed to load data", error);
    }
  }, []);

  // Persistence effects
  useEffect(() => { localStorage.setItem('savedLinks', JSON.stringify(links)); }, [links]);
  useEffect(() => { 
    document.body.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);
  useEffect(() => { localStorage.setItem('language', language); }, [language]);
  useEffect(() => { localStorage.setItem('apiKey', apiKey); }, [apiKey]);
  useEffect(() => { localStorage.setItem('tokenUsage', JSON.stringify(tokenUsage)); }, [tokenUsage]);

  // Close menu logic
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => { document.removeEventListener('mousedown', handleClickOutside); };
  }, []);

  // CRUD & Actions
  const handleAddLink = (e: FormEvent) => {
    e.preventDefault();
    if (newLink.trim() === '') return;
    try {
      new URL(newLink);
    } catch (_) {
      alert(t.validUrlError);
      return;
    }
    const newLinkObject: Link = { id: Date.now(), url: newLink.trim() };
    setLinks([newLinkObject, ...links]);
    setNewLink('');
  };

  const handleDeleteLink = (id: number) => setLinks(links.filter(link => link.id !== id));
  
  const handleShareLink = async (link: Link) => {
      if(navigator.share){
          try {
              await navigator.share({ title: t.shareTitle, url: link.url });
          } catch (error) { console.error('Error', error); }
      } else {
          handleCopyLink(link.url);
          alert(t.linkCopied);
      }
  };

  const handleCopyLink = (url: string) => {
      navigator.clipboard.writeText(url).then(() => setOpenMenuId(null));
  };
  
  const handleShowQrCode = (url: string) => {
      setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`);
      setOpenMenuId(null);
  }

  const handleStartEdit = (link: Link) => {
      setEditingId(link.id);
      setEditingUrl(link.url);
      setOpenMenuId(null);
  };
  
  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (editingId === null) return;
    try { new URL(editingUrl); } catch (_) { alert(t.validUrlError); return; }
    setLinks(links.map(l => (l.id === editingId ? { ...l, url: editingUrl } : l)));
    setEditingId(null);
    setEditingUrl('');
  };

  const handleStartEditNote = (link: Link) => {
    setEditingNoteId(link.id);
    setNoteText(link.note || '');
    setOpenMenuId(null);
  };

  const handleSaveNote = (e: FormEvent, linkId: number) => {
    e.preventDefault();
    setLinks(links.map(l => (l.id === linkId ? { ...l, note: noteText.trim() } : l)));
    setEditingNoteId(null);
    setNoteText('');
  };

  // Data Management
  const handleExportData = () => {
    const data: AppData = {
      links,
      theme: isDarkMode ? 'dark' : 'light',
      language,
      apiKey,
      tokenUsage
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'link-saver-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string) as AppData;
        if (data.links) setLinks(data.links);
        if (data.theme) setIsDarkMode(data.theme === 'dark');
        if (data.language) setLanguage(data.language);
        if (data.apiKey) setApiKey(data.apiKey);
        if (data.tokenUsage) setTokenUsage(data.tokenUsage);
        alert(t.importSuccess);
      } catch (err) {
        console.error(err);
        alert(t.importError);
      }
    };
    reader.readAsText(file);
  };

  const LinkItem: React.FC<{ link: Link }> = ({ link }) => {
    if (editingId === link.id) {
        return (
            <li className="link-item editing">
                <form onSubmit={handleSaveEdit} className="edit-form">
                    <input type="url" value={editingUrl} onChange={(e) => setEditingUrl(e.target.value)} autoFocus />
                    <button type="submit">{t.save}</button>
                    <button type="button" onClick={() => setEditingId(null)}>{t.cancel}</button>
                </form>
            </li>
        )
    }

    return (
        <li className="link-item">
            <div className="link-content">
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="link-url">{link.url}</a>
                {editingNoteId !== link.id && link.note && (
                    <p className="link-note">{link.note}</p>
                )}
                {editingNoteId === link.id && (
                     <form className="note-edit-form" onSubmit={(e) => handleSaveNote(e, link.id)}>
                        <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder={t.placeholderNote} autoFocus />
                        <div className="note-edit-actions">
                            <button type="submit">{t.save}</button>
                            <button type="button" onClick={() => setEditingNoteId(null)}>{t.cancel}</button>
                        </div>
                    </form>
                )}
            </div>

            <div className="link-actions">
                <button onClick={() => handleShareLink(link)} className="action-btn" aria-label={t.share}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>
                </button>
                <div className="actions-menu-container" ref={openMenuId === link.id ? menuRef : null}>
                    <button onClick={() => setOpenMenuId(openMenuId === link.id ? null : link.id)} className="action-btn" aria-label="Menu">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                    </button>
                    {openMenuId === link.id && (
                        <div className="actions-menu">
                            <button onClick={() => handleCopyLink(link.url)}>{t.copy}</button>
                            <button onClick={() => handleShowQrCode(link.url)}>{t.qr}</button>
                            <button onClick={() => handleStartEdit(link)}>{t.editLink}</button>
                            <button onClick={() => handleStartEditNote(link)}>{link.note ? t.editNote : t.addNote}</button>
                        </div>
                    )}
                </div>
                <button onClick={() => handleDeleteLink(link.id)} className="delete-btn" aria-label={t.delete}>{t.delete}</button>
            </div>
        </li>
    );
  };

  return (
    <>
      <div className="top-bar">
        <PomodoroTimer t={t} />
        <div className="top-actions">
          <button onClick={() => setShowSettings(true)} className="icon-btn" aria-label={t.settings}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
          </button>
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="theme-toggle" aria-label="Toggle Theme">
              {isDarkMode ? 
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg> : 
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
              }
          </button>
        </div>
      </div>

      <main className="container">
        <header>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </header>
        
        <form onSubmit={handleAddLink} className="link-form">
          <input type="url" value={newLink} onChange={(e) => setNewLink(e.target.value)} placeholder={t.placeholderUrl} required />
          <button type="submit">{t.addLink}</button>
        </form>

        <section className="links-section">
          {links.length === 0 ? (
            <p className="empty-message">{t.emptyList}</p>
          ) : (
            <ul className="links-list">
              {links.map(link => <LinkItem key={link.id} link={link} />)}
            </ul>
          )}
        </section>
      </main>
      
      {qrCodeUrl && (
        <div className="modal-overlay" onClick={() => setQrCodeUrl(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h3>{t.qr}</h3>
                <img src={qrCodeUrl} alt="QR Code" />
                <button onClick={() => setQrCodeUrl(null)} className="close-modal-btn">{t.cancel}</button>
            </div>
        </div>
      )}

      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="settings-modal modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="settings-header">
              <h2>{t.settings}</h2>
              <button onClick={() => setShowSettings(false)} className="close-icon">&times;</button>
            </div>
            
            <div className="settings-tabs">
              <button className={settingsTab === 'general' ? 'active' : ''} onClick={() => setSettingsTab('general')}>{t.general}</button>
              <button className={settingsTab === 'data' ? 'active' : ''} onClick={() => setSettingsTab('data')}>{t.data}</button>
              <button className={settingsTab === 'analytics' ? 'active' : ''} onClick={() => setSettingsTab('analytics')}>{t.analytics}</button>
            </div>

            <div className="settings-body">
              {settingsTab === 'general' && (
                <div className="settings-section">
                   <div className="form-group">
                    <label>{t.language}</label>
                    <select value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
                      <option value="es">Español</option>
                      <option value="en">English</option>
                      <option value="zh">中文</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>{t.apiKeyLabel}</label>
                    <input 
                      type="password" 
                      value={apiKey} 
                      onChange={(e) => setApiKey(e.target.value)} 
                      placeholder={t.apiKeyPlaceholder}
                    />
                  </div>
                </div>
              )}
              
              {settingsTab === 'data' && (
                <div className="settings-section">
                  <button className="action-btn-large" onClick={handleExportData}>{t.exportData}</button>
                  <div className="import-wrapper">
                    <label className="action-btn-large">
                      {t.importData}
                      <input type="file" accept=".json" onChange={handleImportData} hidden />
                    </label>
                  </div>
                </div>
              )}

              {settingsTab === 'analytics' && (
                <AnalyticsChart data={tokenUsage} t={t} />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}