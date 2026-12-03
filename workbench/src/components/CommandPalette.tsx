import { useEffect, useMemo, useRef, useState } from 'react';
import { PAGE_LIST } from '../data';

/** Global ⌘K / Ctrl+K command palette. Windows/Linux: Ctrl+K; macOS: ⌘K. */
export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const go = (path: string) => { window.location.hash = `#${path}`; };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setOpen((v) => !v);
        setQuery('');
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return PAGE_LIST.filter((p) => p.path !== '/login');
    return PAGE_LIST.filter((p) => p.path !== '/login' && (p.name.includes(q) || p.path.includes(q.toLowerCase())));
  }, [query]);

  if (!open) return <span data-t="cmdk-root" style={{ display: 'none' }} />;

  return (
    <div className="cmdk-overlay" data-t="cmdk" onClick={() => setOpen(false)}>
      <div className="cmdk-panel" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="cmdk-input"
          placeholder="输入页面名或路径，回车跳转（⌘K / Ctrl+K 命令面板）"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results.length > 0) {
              go(results[0].path);
              setOpen(false);
            }
          }}
          data-t="cmdk-input"
        />
        <ul className="cmdk-list">
          {results.map((p) => (
            <li key={p.path} className="cmdk-item" data-t="cmdk-item"
              onClick={() => { go(p.path); setOpen(false); }}>
              <span>{p.name}</span>
              <code>{p.path}</code>
            </li>
          ))}
          {results.length === 0 && <li className="cmdk-empty" data-t="cmdk-empty">无匹配结果</li>}
        </ul>
      </div>
    </div>
  );
}
