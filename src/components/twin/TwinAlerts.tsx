// 预警记录面板
import { useMemo, useState } from 'react';
import { BellRing, CheckCircle2, Loader, Timer, Download } from 'lucide-react';
import {
  ALERT_LEVELS,
  ALERT_RECORDS,
  type AlertLevel,
  type AlertRecord,
} from '@/data/mock/twin-sub';
import { Donut, VBar } from './Charts';
import { useToastStore } from '@/store/toastStore';

const LEVEL_COLOR: Record<AlertLevel, string> = {
  红: '#ef4444',
  橙: '#f59e0b',
  黄: '#eab308',
  蓝: '#00d4ff',
};

const HANDLE_META: Record<AlertRecord['handle'], { color: string; icon: typeof CheckCircle2 }> = {
  未处理: { color: '#ef4444', icon: BellRing },
  处理中: { color: '#f59e0b', icon: Loader },
  已处理: { color: '#10b981', icon: CheckCircle2 },
};

export default function TwinAlerts() {
  const push = useToastStore((s) => s.push);
  const [levelF, setLevelF] = useState<'全部' | AlertLevel>('全部');
  const [handleF, setHandleF] = useState<'全部' | AlertRecord['handle']>('全部');

  const list = useMemo(
    () =>
      ALERT_RECORDS.filter(
        (a) =>
          (levelF === '全部' || a.level === levelF) &&
          (handleF === '全部' || a.handle === handleF)
      ),
    [levelF, handleF]
  );

  const countBy = (f: (a: AlertRecord) => boolean) => ALERT_RECORDS.filter(f).length;
  const pending = countBy((a) => a.handle !== '已处理');

  // —— 图表派生数据 ——
  const lastDate = useMemo(
    () => new Date(Math.max(...ALERT_RECORDS.map((a) => new Date(a.time.replace(' ', 'T')).getTime()))),
    []
  );
  const dayKey = (d: Date) => {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${mm}-${dd}`;
  };
  const recStacks = () => {
    const map = new Map<string, Record<AlertLevel, number>>();
    const levels: AlertLevel[] = ['红', '橙', '黄', '蓝'];
    ALERT_RECORDS.forEach((a) => {
      const k = a.time.slice(5, 10); // MM-DD
      const cur = map.get(k) ?? Object.fromEntries(levels.map((l) => [l, 0])) as Record<AlertLevel, number>;
      cur[a.level] += 1;
      map.set(k, cur);
    });
    return map;
  };
  const trendCategories = useMemo(() => {
    const stacks = recStacks();
    const cats = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(lastDate.getTime() - i * 86400000);
      const k = dayKey(d);
      const c = stacks.get(k);
      cats.push({
        label: k,
        stacks: ALERT_LEVELS.map((lvl) => ({ value: c?.[lvl.label] ?? 0, color: lvl.color, name: `${lvl.label}级` })),
      });
    }
    return cats;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastDate]);
  const donutItems = ALERT_LEVELS.map((lvl) => ({ label: `${lvl.label}级预警`, value: countBy((a) => a.level === lvl.label), color: lvl.color }));

  return (
    <div className="ts-panel">
      {/* 等级统计 */}
      <div className="ts-grid-4">
        <div className="ts-card">
          <div className="ts-card-head"><span>今日预警</span><BellRing className="w-4 h-4" style={{ color: 'var(--zhfr-state-error)' }} /></div>
          <div className="ts-card-num" style={{ color: 'var(--zhfr-state-error)' }}>{pending}</div>
          <div className="ts-card-foot"><span>未处理 {countBy((a) => a.handle === '未处理')}</span><span style={{ color: 'var(--zhfr-state-warning)' }}>处理中 {countBy((a) => a.handle === '处理中')}</span></div>
        </div>
        {ALERT_LEVELS.map((lvl) => (
          <div className="ts-card" key={lvl.label}>
            <div className="ts-card-head">
              <span>{lvl.label}色预警</span>
              <span className="ts-alert-dot" style={{ background: lvl.color }} />
            </div>
            <div className="ts-card-num" style={{ color: lvl.color }}>{countBy((a) => a.level === lvl.label)}</div>
            <div className="ts-card-foot">
              <span className="ts-bar"><i style={{ background: lvl.color, width: `${Math.max(20, 100 - (lvl.label === '红' ? 70 : 55))}%`, opacity: 0.9 }} /></span>
            </div>
          </div>
        ))}
      </div>

      {/* 可视化图表 */}
      <div className="ts-chart-row">
        <div className="ts-chart-card">
          <div className="ts-card-head"><span>近 7 日预警趋势</span><span className="ts-card-sub">按等级堆叠</span></div>
          <div className="ts-chart-body"><VBar categories={trendCategories} /></div>
        </div>
        <div className="ts-chart-card">
          <div className="ts-card-head"><span>预警等级分布</span></div>
          <div className="ts-chart-body"><Donut items={donutItems} centerLabel="预警总数" centerValue={String(ALERT_RECORDS.length)} /></div>
        </div>
      </div>

      {/* 工具条 */}
      <div className="ts-toolbar">
        <div className="ts-pills">
          {(['全部', ...ALERT_LEVELS.map((l) => l.label)] as Array<'全部' | AlertLevel>).map((l) => (
            <button key={l} className={`ts-pill${levelF === l ? ' active' : ''}`} onClick={() => setLevelF(l)}>
              {l === '全部' ? '全部等级' : `${l}色`}
            </button>
          ))}
        </div>
        <div className="ts-pills">
          {(['全部', '未处理', '处理中', '已处理'] as Array<'全部' | AlertRecord['handle']>).map((h) => (
            <button key={h} className={`ts-pill${handleF === h ? ' active' : ''}`} onClick={() => setHandleF(h)}>
              {h === '全部' ? '全部状态' : h}
            </button>
          ))}
        </div>
        <button className="ts-btn-ghost" onClick={() => push('已导出预警记录', 'success')}><Download className="w-3.5 h-3.5" /> 导出</button>
      </div>

      {/* 预警表格 */}
      <div className="ts-card" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ overflow: 'auto' }}>
          <table className="ts-table">
            <thead>
              <tr><th>级别</th><th>发生时间</th><th>设备</th><th>所属区域</th><th>预警内容</th><th>处理状态</th><th>操作</th></tr>
            </thead>
            <tbody>
              {list.map((a) => {
                const hm = HANDLE_META[a.handle];
                const HI = hm.icon;
                return (
                  <tr key={a.id}>
                    <td><span className="ts-level" style={{ color: LEVEL_COLOR[a.level], background: `${LEVEL_COLOR[a.level]}1a`, borderColor: `${LEVEL_COLOR[a.level]}44` }}>{a.level}</span></td>
                    <td className="ts-mono" style={{ fontSize: 12 }}>{a.time}</td>
                    <td>
                      <span style={{ color: 'var(--zhfr-foreground)' }}>{a.device}</span>
                      <span className="ts-cell-sub ts-mono">{a.id}</span>
                    </td>
                    <td>{a.zone}</td>
                    <td style={{ color: 'var(--zhfr-muted-foreground)', maxWidth: 260 }}>{a.content}</td>
                    <td>
                      <span className="ts-status-pill" style={{ color: hm.color, background: `${hm.color}1a`, borderColor: `${hm.color}44` }}>
                        <HI className="w-3 h-3" /> {a.handle}
                      </span>
                    </td>
                    <td>
                      {a.handle !== '已处理' ? (
                        <button className="ts-btn-primary" onClick={() => push(`已接单处置：${a.id}`, 'success')}>
                          <Timer className="w-3 h-3" /> 处置
                        </button>
                      ) : (
                        <span style={{ color: 'var(--zhfr-muted-foreground)', fontSize: 12 }}>查看</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}