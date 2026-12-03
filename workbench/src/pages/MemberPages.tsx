import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageFrame from '../components/PageFrame';
import { MEMBERS, MEMBER_360, fen } from '../data';

export function MemberListPage() {
  const [kw, setKw] = useState('');
  const rows = MEMBERS.filter((m) => !kw || m.name.includes(kw) || m.org.includes(kw));
  return (
    <PageFrame page="会员列表">
      <div className="card">
        <input placeholder="搜索会员名/企业（虚构）" value={kw} onChange={(e) => setKw(e.target.value)} data-t="member-search" />
        <table className="tbl" data-t="member-table">
          <thead><tr><th>编号</th><th>姓名</th><th>企业</th><th>会籍</th><th>余额</th></tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id} data-t="member-row">
                <td>{m.id}</td>
                <td><Link to="/member-360">{m.name}</Link></td>
                <td>{m.org}</td>
                <td>{m.level}</td>
                <td>{fen(m.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p data-t="member-count">共 {rows.length} 条（虚构数据）</p>
      </div>
    </PageFrame>
  );
}

export function Member360Page() {
  const m = MEMBER_360.member;
  return (
    <PageFrame page="会员 360">
      <div className="card" data-t="m360-profile">
        <h3 className="card-title">{m.name}（{m.id}）</h3>
        <p>企业：{m.org}｜会籍：{m.level}｜电话：{m.phone}｜入会：{m.joined}</p>
        <p>账户余额：{fen(m.balance)}</p>
      </div>
      <div className="card" data-t="m360-touchpoints">
        <h3 className="card-title">触点记录</h3>
        <ul>{MEMBER_360.touchpoints.map((t) => <li key={t.date}>{t.date}｜{t.type}｜{t.note}</li>)}</ul>
      </div>
      <div className="card" data-t="m360-assets">
        <h3 className="card-title">持有权益</h3>
        <ul>{MEMBER_360.assets.map((a) => <li key={a.name}>{a.name}｜有效期至 {a.until}</li>)}</ul>
      </div>
    </PageFrame>
  );
}
