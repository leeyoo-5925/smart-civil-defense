import { Outlet, useLocation } from 'react-router-dom';
import TopBar from './TopBar';
import Toast from './Toast';

/** 布局外壳：系统顶栏 + 页面内容 + 全局 Toast */
export default function AppShell() {
  const location = useLocation();

  return (
    <div className="dashboard-shell">
      <TopBar />
      <main className="flex-1 min-h-0 relative overflow-hidden flex flex-col">
        <div key={location.pathname} className="page-transition flex-1 min-h-0 flex flex-col">
          <Outlet />
        </div>
      </main>
      <Toast />
    </div>
  );
}
