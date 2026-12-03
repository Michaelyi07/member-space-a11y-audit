import { useState } from 'react';
import PageFrame from '../components/PageFrame';
import { KB_QA, REVIEW_ITEMS, MESSAGES, TASKS, RESOURCES } from '../data';

export function KnowledgeQaPage() {
  const [kw, setKw] = useState('');
  const [open, setOpen] = useState<string>('');
  const list = KB_QA.filter((x) => !kw || x.q.includes(kw));
  return (
    <PageFrame page="知识问答">
      <div className="card" data-t="kb">
        <h3 className="card-title">知识库问答（虚构内容）</h3>
        <input placeholder="搜索问题" value={kw} onChange={(e) => setKw(e.target.value)} data-t="kb-search" />
        <ul>
          {list.map((x) => (
            <li key={x.q} data-t="kb-item">
              <button onClick={() => setOpen(open === x.q ? '' : x.q)} data-t="kb-q">{x.q}</button>
              {open === x.q && <p data-t="kb-a">{x.a}</p>}
            </li>
          ))}
        </ul>
        <p data-t="kb-count">共 {list.length} 条</p>
      </div>
    </PageFrame>
  );
}

export function ReviewQueuePage() {
  const [state, setState] = useState<Record<string, string>>({});
  return (
    <PageFrame page="复核队列">
      <div className="card" data-t="review">
        <h3 className="card-title">待复核事项</h3>
        <ul className="review-list">
          {REVIEW_ITEMS.map((r) => (
            <li key={r.id} data-t={`review-${r.id}`}>
              <span>{r.id}｜{r.title}｜风险等级：{r.risk}｜复核人：{r.owner}</span>
              <span data-t={`review-state-${r.id}`}>{state[r.id] || '待复核'}</span>
              <button onClick={() => setState({ ...state, [r.id]: '已通过' })} data-t={`review-pass-${r.id}`}>通过</button>
              <button onClick={() => setState({ ...state, [r.id]: '已驳回' })} data-t={`review-reject-${r.id}`}>驳回</button>
            </li>
          ))}
        </ul>
      </div>
    </PageFrame>
  );
}

export function SettingsPage() {
  const [notify, setNotify] = useState(true);
  const [lang, setLang] = useState('简体中文');
  return (
    <PageFrame page="设置">
      <div className="card" data-t="settings">
        <h3 className="card-title">系统设置（示例）</h3>
        <label><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} data-t="setting-notify" /> 消息通知</label>
        <label>界面语言
          <select value={lang} onChange={(e) => setLang(e.target.value)} data-t="setting-lang">
            <option>简体中文</option><option>English</option>
          </select>
        </label>
        <p data-t="setting-summary">当前：通知{notify ? '开' : '关'}｜语言 {lang}</p>
      </div>
    </PageFrame>
  );
}

export function MessagesPage() {
  return (
    <PageFrame page="消息中心">
      <div className="card" data-t="messages">
        <h3 className="card-title">消息列表</h3>
        <ul>{MESSAGES.map((m) => <li key={m.id} data-t={`msg-${m.id}`}>{m.time}｜{m.title}</li>)}</ul>
      </div>
    </PageFrame>
  );
}

export function TasksPage() {
  const [done, setDone] = useState<Record<string, boolean>>(
    Object.fromEntries(TASKS.map((t) => [t.id, t.done]))
  );
  return (
    <PageFrame page="任务中心">
      <div className="card" data-t="tasks">
        <h3 className="card-title">任务列表</h3>
        <ul>
          {TASKS.map((t) => (
            <li key={t.id} data-t={`task-${t.id}`}>
              <label>
                <input type="checkbox" checked={!!done[t.id]} onChange={(e) => setDone({ ...done, [t.id]: e.target.checked })} />
                {t.title}（截止 {t.due}）
              </label>
              <span data-t={`task-state-${t.id}`}>{done[t.id] ? '已完成' : '进行中'}</span>
            </li>
          ))}
        </ul>
      </div>
    </PageFrame>
  );
}

export function ResourcesPage() {
  return (
    <PageFrame page="资源库">
      <div className="card" data-t="resources">
        <h3 className="card-title">资源列表（虚构）</h3>
        <div className="res-grid">
          {RESOURCES.map((r) => (
            <div key={r.id} className="res-card" data-t={`res-${r.id}`}>
              <strong>{r.title}</strong><span>{r.tag}</span>
            </div>
          ))}
        </div>
      </div>
    </PageFrame>
  );
}
