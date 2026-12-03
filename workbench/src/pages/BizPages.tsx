import { useRef, useState } from 'react';
import PageFrame from '../components/PageFrame';
import { SOP_STEPS, OPPORTUNITIES, fen, type Opportunity } from '../data';

export function SopExecPage() {
  const [done, setDone] = useState<Record<string, boolean>>(
    Object.fromEntries(SOP_STEPS.map((s) => [s.id, s.done]))
  );
  const allDone = SOP_STEPS.every((s) => done[s.id]);
  return (
    <PageFrame page="SOP 执行页">
      <div className="card" data-t="sop-card">
        <h3 className="card-title">SOP：新会员入驻执行单（虚构）</h3>
        <ul className="sop-steps">
          {SOP_STEPS.map((s) => (
            <li key={s.id} data-t={`sop-step-${s.id}`}>
              <label>
                <input type="checkbox" checked={!!done[s.id]}
                  onChange={(e) => setDone({ ...done, [s.id]: e.target.checked })} />
                {s.title}
              </label>
            </li>
          ))}
        </ul>
        <p data-t="sop-status">{allDone ? '执行完成' : '执行中'}</p>
      </div>
    </PageFrame>
  );
}

/** 商机看板：三列看板，卡片可在列间拖拽（HTML5 Drag & Drop）。 */
export function OpportunityKanbanPage() {
  const cols = ['待跟进', '进行中', '已结单'];
  const [board, setBoard] = useState<Record<string, Opportunity[]>>({
    '待跟进': OPPORTUNITIES.slice(0, 2),
    '进行中': OPPORTUNITIES.slice(2, 4),
    '已结单': OPPORTUNITIES.slice(4, 6),
  });
  const dragRef = useRef<{ id: string; from: string } | null>(null);

  return (
    <PageFrame page="商机看板">
      <div className="kanban" data-t="kanban">
        {cols.map((col) => (
          <div key={col} className="kanban-col" data-t={`kanban-col-${col}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const d = dragRef.current;
              if (!d) return;
              setBoard((b) => {
                const card = b[d.from].find((o) => o.id === d.id);
                if (!card || d.from === col) return b;
                return { ...b, [d.from]: b[d.from].filter((o) => o.id !== d.id), [col]: [...b[col], card] };
              });
              dragRef.current = null;
            }}>
            <h4>{col}（{board[col].length}）</h4>
            {board[col].map((o) => (
              <div key={o.id} className="kanban-card" draggable data-t={`kanban-card-${o.id}`}
                onDragStart={(e) => {
                  dragRef.current = { id: o.id, from: col };
                  if (e.dataTransfer) {
                    e.dataTransfer.setData('text/plain', o.id);
                    e.dataTransfer.effectAllowed = 'move';
                  }
                }}>
                <strong>{o.title}</strong>
                <span>{o.org}</span>
                <span>金额 {fen(o.amount)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <p data-t="kanban-hint" className="check-result">拖拽卡片可跨列移动（HTML5 Drag &amp; Drop）</p>
    </PageFrame>
  );
}

export function BdFunnelPage() {
  return (
    <PageFrame page="招商漏斗">
      <div className="card" data-t="funnel">
        <h3 className="card-title">招商漏斗（虚构季度数据）</h3>
        <ul className="funnel">
          {[['线索触达', 86], ['有效沟通', 52], ['到场考察', 31], ['方案报价', 18], ['签约入驻', 9]].map(([st, c]) => (
            <li key={String(st)}>
              <span className="funnel-stage">{st}</span>
              <span className="funnel-bar" style={{ width: `${Number(c) * 8}px` }} data-t="funnel-bar">{c}</span>
            </li>
          ))}
        </ul>
      </div>
    </PageFrame>
  );
}
