import { useState, useEffect, useRef } from 'react';
import {
  Calendar, Clock, Sun, LayoutDashboard, Boxes, Activity, ClipboardList,
  MapPin, Wrench, Bot, FileEdit, PlayCircle, Map, HeartHandshake, ChevronDown,
  Building2, ShieldCheck,
  FolderKanban, CheckCircle2, FileUp, Scissors, GitBranch, Target,
  FileStack, ListChecks, Workflow, RotateCcw, Network, Layers, Settings, Box, Eye,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/appStore';

/** 二级导航项 */
interface NavItem {
  to: string;
  label: string;
  Icon: typeof LayoutDashboard;
}

/** 业务域分组 */
interface NavGroup {
  key: string;
  label: string;
  Icon: typeof LayoutDashboard;
  children: NavItem[];
}

/** 四大业务域（+能力支持）分组 */
const DOMAIN_GROUPS: NavGroup[] = [
  {
    key: 'supervision', label: '工程监管', Icon: Building2,
    children: [
      { to: '/supervision', label: '监管一张图', Icon: Map },
      { to: '/ledger', label: '工程台账', Icon: FolderKanban },
      { to: '/twin', label: '工程孪生体', Icon: Boxes },
      { to: '/reality', label: '工程实景', Icon: Eye },
      { to: '/monitor', label: '实时监测', Icon: Activity },
      { to: '/workorder', label: '预警工单', Icon: ClipboardList },
      { to: '/inspection', label: '移动巡检', Icon: MapPin },
      { to: '/rectify', label: '整改闭环', Icon: CheckCircle2 },
      { to: '/renovation', label: '改造仿真', Icon: Wrench },
    ],
  },
  {
    key: 'plan', label: '预案管理', Icon: FileEdit,
    children: [
      { to: '/plan', label: '预案库', Icon: FileEdit },
      { to: '/plan-import', label: '预案导入', Icon: FileUp },
      { to: '/plan-slice', label: '切片加工', Icon: Scissors },
      { to: '/plan-org', label: '预案体系', Icon: GitBranch },
      { to: '/plan-match', label: '预案命中', Icon: Target },
    ],
  },
  {
    key: 'convert', label: '平战转换', Icon: PlayCircle,
    children: [
      { to: '/convert', label: '转换总览', Icon: PlayCircle },
      { to: '/convert-special', label: '转换专篇', Icon: FileStack },
      { to: '/convert-ledger', label: '项目台账', Icon: ListChecks },
      { to: '/convert-schedule', label: '三阶段编排', Icon: Workflow },
      { to: '/convert-reverse', label: '逆转换', Icon: RotateCcw },
      { to: '/simulation', label: '三维推演', Icon: Box },
    ],
  },
  {
    key: 'public', label: '公众服务', Icon: HeartHandshake,
    children: [
      { to: '/public', label: '公众便民', Icon: HeartHandshake },
      { to: '/public-admin', label: '公众服务管理', Icon: Settings },
    ],
  },
  {
    key: 'platform', label: '能力支持', Icon: Bot,
    children: [
      { to: '/assistant', label: 'AI助手', Icon: Bot },
      { to: '/ontology', label: '本体与知识', Icon: Network },
      { to: '/fuse', label: '态势融合', Icon: Layers },
    ],
  },
];

/** 系统顶栏：标题 + 四域分组导航（下拉）+ 实时时钟/日期/天气 */
export default function TopBar() {
  const now = useAppStore((s) => s.now);
  const location = useLocation();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭下拉
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpenKey(null);
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  // 路由切换时收起下拉
  useEffect(() => setOpenKey(null), [location.pathname]);

  const dateStr = now
    .toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
    .replace(/\//g, '-');
  const timeStr = now.toTimeString().slice(0, 8);

  const homeLinkCls = ({ isActive }: { isActive: boolean }) =>
    `relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-all duration-200 ${
      isActive
        ? 'text-primary bg-primary/10 border border-primary/30 font-medium shadow-[0_0_12px_rgba(0,212,255,0.15)]'
        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-transparent hover:scale-105'
    }`;

  const groupActive = (g: NavGroup) => {
    const groupPath = g.children.map((c) => c.to);
    return groupPath.some((p) => location.pathname.startsWith(p));
  };

  const btnCls = (g: NavGroup, isOpen: boolean) =>
    `relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-all duration-200 ${
      groupActive(g) || (openKey === g.key && isOpen)
        ? 'text-primary bg-primary/10 border border-primary/30 font-medium shadow-[0_0_12px_rgba(0,212,255,0.15)]'
        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-transparent'
    }`;

  return (
    <header className="dashboard-header">
      <div className="header-title">成都市人防工程智慧监管平台</div>

      {/* 首页（驾驶舱） */}
      <nav ref={barRef} className="flex items-center gap-1.5 flex-wrap" aria-label="页面导航">
        <NavLink to="/dashboard" className={homeLinkCls}>
          <LayoutDashboard className="w-4 h-4" /> 驾驶舱
        </NavLink>

        {/* 四大业务域分组 */}
        {DOMAIN_GROUPS.map((g) => {
          const isOpen = openKey === g.key;
          return (
            <div key={g.key} className="relative" style={{ position: 'relative' }}>
              {/* 域展开按钮 */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenKey(isOpen ? null : g.key);
                }}
                className={btnCls(g, isOpen)}
                aria-expanded={isOpen}
                aria-haspopup="true"
              >
                <g.Icon className="w-4 h-4" />
                {g.label}
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200${isOpen ? ' rotate-180' : ''}`}
                />
              </button>

              {/* 下拉面板 */}
              {isOpen && (
                <div
                  className="nav-drop"
                  style={{
                    position: 'absolute', top: 'calc(100% + 6px)', left: 0, minWidth: 224,
                    background: 'var(--zhfr-card)', border: '1px solid var(--zhfr-border)',
                    borderRadius: 10, boxShadow: '0 14px 34px rgba(0,0,0,0.45)', padding: 8,
                    zIndex: 2000,
                  }}
                >
                  <div
                    className="nav-drop-title"
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px 8px',
                      fontSize: 11, color: 'var(--zhfr-muted-foreground)', fontWeight: 600,
                      letterSpacing: 0.5,
                    }}
                  >
                    <g.Icon className="w-3.5 h-3.5" style={{ color: 'var(--zhfr-primary)' }} />
                    {g.label}域
                    <span style={{ opacity: 0.6 }}>·</span>
                    <span style={{ fontFamily: 'var(--zhfr-font-mono)' }}>{g.children.length}</span>
                  </div>
                  <div className="nav-drop-list" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {g.children.map((item) => {
                      const itemActive = location.pathname.startsWith(item.to);
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setOpenKey(null)}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 w-full px-3 py-2 rounded-md text-sm transition-all duration-150 ${
                              isActive
                                ? 'bg-primary/10 text-primary border border-primary/30'
                                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'
                            }`
                          }
                          style={itemActive ? { boxShadow: 'inset 0 0 0 1px rgba(0,212,255,0.2)' } : undefined}
                        >
                          <item.Icon className="w-4 h-4" style={{ color: itemActive ? 'var(--zhfr-primary)' : undefined }} />
                          {item.label}
                        </NavLink>
                      );
                    })}
                  </div>
                  {/* 域脚注 */}
                  <div
                    className="nav-drop-foot"
                    style={{
                      marginTop: 6, padding: '7px 10px 3px', borderTop: '1px solid var(--zhfr-border)',
                      fontSize: 10.5, color: 'var(--zhfr-muted-foreground)', display: 'flex', alignItems: 'center', gap: 5,
                    }}
                  >
                    <ShieldCheck className="w-3 h-3" /> {g.label} · 域内页面快捷入口
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="header-meta">
        <span>
          <Calendar className="w-4 h-4 inline-block align-text-bottom" /> {dateStr}
        </span>
        <span>
          <Clock className="w-4 h-4 inline-block align-text-bottom" /> {timeStr}
        </span>
        <span>
          <Sun className="w-4 h-4 inline-block align-text-bottom" /> 晴 26°C
        </span>
      </div>
    </header>
  );
}