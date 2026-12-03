import { NavLink, Outlet } from 'react-router-dom';
import { PAGE_LIST } from './data';

export default function Shell() {
  return (
    <div className="shell">
      <aside className="sidebar" data-t="sidebar">
        <div className="brand">会员空间工作台（示例）</div>
        <nav>
          {PAGE_LIST.filter((p) => p.path !== '/login').map((p) => (
            <NavLink key={p.path} to={p.path} className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')} data-t="nav-item">
              {p.name}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main-col">
        <header className="topbar" data-t="topbar">
          <span className="topbar-hint">按 ⌘K / Ctrl+K 打开命令面板</span>
          <span className="topbar-user" data-t="topbar-user">测试招商主管（虚构）</span>
        </header>
        <main className="content" data-t="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
