import { useState } from 'react';
import { Link } from 'react-router-dom';
import CheckZone from '../components/CheckZone';

export default function LoginPage() {
  const [ok, setOk] = useState('');
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    if (!fd.get('user') || !fd.get('pass')) {
      setOk('校验失败：账号与密码必填');
      return;
    }
    setOk('登录成功（示例环境，非真实鉴权）');
  };
  return (
    <div className="login-wrap" data-t="page">
      <h2 className="page-title" data-t="page-title">登录</h2>
      <form className="card login-card" data-t="login-card" onSubmit={onSubmit}>
        <label>账号</label>
        <input name="user" placeholder="账号（虚构）" data-t="login-user" />
        <label>密码</label>
        <input name="pass" type="password" placeholder="密码（虚构）" data-t="login-pass" />
        <button type="submit" data-t="login-submit">登 录</button>
        <p className="check-result" data-t="login-ok">{ok || '（未登录）'}</p>
        <Link to="/members" data-t="login-enter">进入工作台 →</Link>
      </form>
      <CheckZone page="登录" />
    </div>
  );
}
