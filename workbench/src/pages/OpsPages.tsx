import { useState } from 'react';
import PageFrame from '../components/PageFrame';
import { QUOTATION_ITEMS, ROOMS, MONTHLY, fen } from '../data';

export function QuotationPage() {
  const subtotal = QUOTATION_ITEMS.reduce((s, it) => s + it.qty * it.unit, 0);
  const tax = Math.round(subtotal * 0.06);
  return (
    <PageFrame page="报价单">
      <div className="card" data-t="quotation">
        <h3 className="card-title">报价单 Q-2026-1201（虚构客户）</h3>
        <table className="tbl">
          <thead><tr><th>项目</th><th>数量</th><th>单价</th><th>小计</th></tr></thead>
          <tbody>
            {QUOTATION_ITEMS.map((it) => (
              <tr key={it.name} data-t="quotation-row">
                <td>{it.name}</td><td>{it.qty}</td><td>{fen(it.unit)}</td><td>{fen(it.qty * it.unit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p data-t="quotation-total">合计：{fen(subtotal)}｜税费（6%）：{fen(tax)}｜含税总计：{fen(subtotal + tax)}</p>
      </div>
    </PageFrame>
  );
}

export function RoomStatusPage() {
  const [filter, setFilter] = useState('全部');
  const rooms = ROOMS.filter((r) => filter === '全部' || r.status === filter);
  return (
    <PageFrame page="房态">
      <div className="card" data-t="room-status">
        <h3 className="card-title">房态一览</h3>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} data-t="room-filter">
          {['全部', '在租', '空闲', '预留', '维修'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <div className="room-grid">
          {rooms.map((r) => (
            <div key={r.id} className={`room room-${r.status}`} data-t={`room-${r.id}`}>
              <strong>{r.id}</strong>
              <span>{r.type}｜{r.status}</span>
              <span>{r.tenant}</span>
            </div>
          ))}
        </div>
        <p data-t="room-count">共 {rooms.length} 间（虚构数据）</p>
      </div>
    </PageFrame>
  );
}

export function DashboardPage() {
  const max = Math.max(...MONTHLY.map((m) => m.income));
  return (
    <PageFrame page="驾驶舱">
      <div className="card" data-t="dashboard-kpis">
        <div className="kpi"><span>本月收入</span><strong>{fen(MONTHLY[5].income)}</strong></div>
        <div className="kpi"><span>本月新增会员</span><strong>{MONTHLY[5].newMembers}</strong></div>
        <div className="kpi"><span>在租房间</span><strong>{ROOMS.filter((r) => r.status === '在租').length}</strong></div>
        <div className="kpi"><span>商机总数</span><strong>{MONTHLY.reduce((s, m) => s + m.newMembers, 0)}</strong></div>
      </div>
      <div className="card" data-t="dashboard-chart">
        <h3 className="card-title">月度收入趋势（虚构）</h3>
        <div className="chart">
          {MONTHLY.map((m) => (
            <div key={m.label} className="chart-col">
              <div className="chart-bar" style={{ height: `${(m.income / max) * 120}px` }} data-t="chart-bar" />
              <span>{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    </PageFrame>
  );
}
