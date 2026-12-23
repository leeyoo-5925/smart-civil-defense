import { useState, useRef, useEffect } from 'react';
import {
  ClipboardList,
  MapPin,
  Camera,
  Plus,
  Mic,
  Send,
  Check,
  Loader2,
  X,
  AlertTriangle,
  CalendarClock,
} from 'lucide-react';
import InspectionMap from '@/components/ui/InspectionMap';
import { TASKS, PROGRESS, PHOTOS, ROUTE_STATS, TASK_CHECKLISTS, DEFAULT_CHECKLIST } from '../data/mock/inspection';
import type { InspectionTask, CheckItem } from '../data/mock/inspection';
import { useToastStore } from '@/store/toastStore';

// ===== 小组件 =====

function StatusBadge({ status }: { status: InspectionTask['status'] }) {
  if (status === 'normal') {
    return (
      <span className="wo-badge success" style={{ padding: '2px 8px', fontSize: 11 }}>
        正常
      </span>
    );
  }
  if (status === 'abnormal') {
    return (
      <span className="wo-badge error" style={{ padding: '2px 8px', fontSize: 11 }}>
        异常
      </span>
    );
  }
  return <span className="insp-pending-badge">待检</span>;
}

// 模拟照片缩略图
const MOCK_PHOTOS = [
  'linear-gradient(135deg, #1e3a5f, #0f172a)',
  'linear-gradient(135deg, #3c1e5f, #1e103a)',
  'linear-gradient(135deg, #5f3c1e, #3a2010)',
];

// ===== 页面 =====

export default function Inspection() {
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    TASKS.find((t) => t.current)?.id ?? TASKS[0].id,
  );
  const [result, setResult] = useState<'normal' | 'abnormal'>('abnormal');
  const [desc, setDesc] = useState('检测到渗漏水痕迹，管道接口处存在明显水迹');
  const [uploadedPhotos, setUploadedPhotos] = useState<{ id: string; gradient: string }[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  // 任务筛选：状态 + 关键字
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'checked' | 'abnormal'>('all');
  const [keyword, setKeyword] = useState('');
  // 检查表勾选状态（key → 是否完成）
  const [doneKeys, setDoneKeys] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recordingTimerRef = useRef<number | null>(null);
  const push = useToastStore((s) => s.push);

  // P-08 选中任务 & 其检查清单
  const selectedTask = TASKS.find((t) => t.id === selectedTaskId) ?? TASKS[0];
  const checklist: CheckItem[] = TASK_CHECKLISTS[selectedTask.id] ?? DEFAULT_CHECKLIST;
  const checkedCount = checklist.filter((it) => doneKeys[it.key] || it.done).length;

  // 过滤后的任务清单（仅展示，不删除原始数据）
  const filteredTasks = TASKS.filter((t) => {
    if (keyword && !(t.title + (t.desc ?? '') + (t.owner ?? '')).toLowerCase().includes(keyword.toLowerCase())) return false;
    if (taskFilter === 'all') return true;
    if (taskFilter === 'pending') return t.status === 'pending';
    if (taskFilter === 'checked') return t.status !== 'pending';
    return t.status === 'abnormal';
  });

  // 勾选 / 取消检查项
  const toggleCheck = (it: CheckItem) => {
    setDoneKeys((prev) => {
      const next = { ...prev, [it.key]: !(prev[it.key] ?? it.done ?? false) };
      return next;
    });
  };

  // P-09 顶部概览：待执行 / 执行中 / 已完成
  const pendingCount = TASKS.filter((t) => t.status === 'pending' && !t.current).length;
  const doingCount = TASKS.filter((t) => t.current).length;
  const doneCount = TASKS.filter((t) => t.status !== 'pending').length;

  // 语音录制模拟
  useEffect(() => {
    if (isRecording) {
      const texts = [
        '正在监听...',
        '检测到关键词：渗漏',
        '识别：管道接口处有水迹',
        '转换完成',
      ];
      let idx = 0;
      recordingTimerRef.current = window.setInterval(() => {
        idx++;
        if (idx < texts.length) {
          setVoiceText(texts[idx]);
        } else {
          setIsRecording(false);
          setDesc((prev) => `${prev}（语音补充：管道接口处有水迹，建议立即维修）`);
          push('语音转文字完成', 'success');
        }
      }, 800);
      setVoiceText(texts[0]);
    } else {
      if (recordingTimerRef.current) {
        window.clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    }
    return () => {
      if (recordingTimerRef.current) {
        window.clearInterval(recordingTimerRef.current);
      }
    };
  }, [isRecording, push]);

  // 照片上传
  const handlePhotoUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newPhotos = Array.from(files).map((_, i) => ({
      id: `upload-${Date.now()}-${i}`,
      gradient: MOCK_PHOTOS[uploadedPhotos.length % MOCK_PHOTOS.length],
    }));
    setUploadedPhotos((prev) => [...prev, ...newPhotos]);
    push(`已上传 ${newPhotos.length} 张照片`, 'success');
    // 重置 input 以便重复选择
    e.target.value = '';
  };

  // 提交
  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      push(`巡检结果已上报：${result === 'normal' ? '正常' : '异常'}`, 'success');
      setTimeout(() => setSubmitted(false), 3000);
    }, 1200);
  };

  return (
    <div className="insp-shell">
      {/* P-09 顶部概览：待执行 / 执行中 / 已完成 + 漏检提醒 */}
      <div className="wo-kpi-row insp-overview">
        <div className="wo-kpi">
          <div className="lbl">待执行</div>
          <div className="val">{pendingCount}<span className="unit">项</span></div>
        </div>
        <div className="wo-kpi">
          <div className="lbl">执行中</div>
          <div className="val">{doingCount}<span className="unit">项</span></div>
        </div>
        <div className="wo-kpi">
          <div className="lbl">已完成</div>
          <div className="val">{doneCount}<span className="unit">项</span></div>
        </div>
        <div className="wo-kpi remind">
          <span
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              fontSize: 12.5, color: 'var(--zhfr-state-error)', fontWeight: 600,
            }}
          >
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            漏检提醒
          </span>
          <span style={{ fontSize: 12, color: 'var(--zhfr-muted-foreground)', lineHeight: 1.5 }}>
            「出口排风口」（今日 18:30）距截止不足 2h 尚未开始，请注意及时处理
          </span>
        </div>
      </div>

      {/* ========== 左侧：巡检任务清单 ========== */}
      <aside className="insp-panel">
        <div className="insp-head">
          <div className="insp-head-title">
            <span className="bar" />
            巡检任务清单
          </div>
          <span className="wo-badge info" style={{ padding: '2px 8px', fontSize: 11 }}>
            {TASKS.length} 项
          </span>
        </div>

        {/* P-08 状态筛选 + 关键字搜索 */}
        <div className="insp-filter">
          <div className="insp-filter-tabs">
            {([
              { key: 'all' as const, label: '全部' },
              { key: 'pending' as const, label: '待执行' },
              { key: 'checked' as const, label: '已检' },
              { key: 'abnormal' as const, label: '异常' },
            ]).map((f) => (
              <button
                key={f.key}
                type="button"
                className={`insp-filter-tab ${taskFilter === f.key ? 'active' : ''}`}
                onClick={() => setTaskFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="insp-filter-search">
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索任务 / 负责人..."
            />
          </div>
        </div>

        <div className="insp-stats">
          <div className="insp-stat">
            <div className="lbl">已检 / 总数</div>
            <div className="val">
              {PROGRESS.checked + (submitted ? 1 : 0)} / {PROGRESS.total}
            </div>
          </div>
          <div className="insp-stat normal">
            <div className="lbl">正常</div>
            <div className="val">{PROGRESS.normal + (submitted && result === 'normal' ? 1 : 0)}</div>
          </div>
          <div className="insp-stat abnormal">
            <div className="lbl">异常</div>
            <div className="val">{PROGRESS.abnormal + (submitted && result === 'abnormal' ? 1 : 0)}</div>
          </div>
        </div>

        <div className="insp-progress">
          <div className="insp-progress-top">
            <span>总体进度</span>
            <span>{Math.min(100, PROGRESS.percent + (submitted ? 2 : 0))}%</span>
          </div>
          <div className="insp-progress-track">
            <div
              className="insp-progress-fill"
              style={{ width: `${Math.min(100, PROGRESS.percent + (submitted ? 2 : 0))}%` }}
            />
          </div>
        </div>

        <ul className="insp-task-list">
          {filteredTasks.length === 0 && (
            <li className="insp-empty">未找到匹配的巡检任务</li>
          )}
          {filteredTasks.map((task) => (
            <li
              key={task.id}
              className={`insp-task ${task.current ? 'current' : ''} ${
                selectedTaskId === task.id ? 'selected' : ''
              }`}
              onClick={() => setSelectedTaskId(task.id)}
            >
              <div className="insp-task-marker">
                <MapPin className="w-3.5 h-3.5" />
              </div>
              <div className="insp-task-body">
                <div className="flex justify-between items-start gap-2">
                  <div className="insp-task-title truncate">{task.title}</div>
                  <StatusBadge status={submitted && selectedTaskId === task.id ? (result === 'normal' ? 'normal' : 'abnormal') : task.status} />
                </div>
                <div className="insp-task-desc">{task.desc}</div>
                <div className="insp-task-meta">
                  <span className={`insp-tag ${task.type === '专项' ? 'special' : ''}`}>{task.type ?? '日常'}</span>
                  <span>
                    <CalendarClock className="w-3 h-3" />{task.deadline ?? '—'}
                  </span>
                  <span>负责人：{task.owner ?? '—'}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </aside>

      {/* ========== 中央：巡检轨迹地图 + 检查表 ========== */}
      <section className="insp-center">
        <div className="insp-panel">
          <div className="insp-head">
            <div className="insp-head-title">
              <span className="bar" />
              巡检轨迹
            </div>
            <div className="flex items-center gap-3">
              <span style={{ fontSize: 12, color: 'var(--zhfr-muted-foreground)' }}>
                路线：东段管线巡检
              </span>
              <span className="insp-online">
                <span className="dot" /> 在线
              </span>
            </div>
          </div>

          {/* P-08 路线统计条 */}
          <div className="insp-route-stats">
            <div className="insp-route-stat">
              <span className="v">{ROUTE_STATS.distance}</span>
              <span className="l">里程</span>
            </div>
            <div className="insp-route-stat">
              <span className="v">
                {ROUTE_STATS.donePoints}<i>/{ROUTE_STATS.totalPoints}</i>
              </span>
              <span className="l">已检点位</span>
            </div>
            <div className="insp-route-stat">
              <span className="v">{ROUTE_STATS.eta}</span>
              <span className="l">预计耗时</span>
            </div>
            <div className="insp-route-stat wide">
              <span className="l2">当前任务</span>
              <span className="v2">{selectedTask.title}</span>
            </div>
          </div>

          <div className="insp-map-stage" style={{ minHeight: 280 }}>
            <InspectionMap />

            <div className="insp-map-legend">
              <div className="insp-legend-item">
                <span
                  className="insp-legend-line"
                  style={{ background: 'var(--zhfr-primary)' }}
                />
                已完成
              </div>
              <div className="insp-legend-item">
                <span
                  className="insp-legend-line"
                  style={{ background: '#64748b' }}
                />
                未开始
              </div>
            </div>
          </div>
        </div>

        {/* P-08 巡检项检查表（Checklist） */}
        <div className="insp-panel insp-checklist-panel">
          <div className="insp-head">
            <div className="insp-head-title">
              <span className="bar" />
              巡检项检查表
            </div>
            <span className="wo-badge info" style={{ padding: '2px 8px', fontSize: 11 }}>
              {selectedTask.template ?? '通用检查表'}
            </span>
          </div>

          <div className="insp-checklist-meta">
            <span>任务：{selectedTask.title}</span>
            <span>
              已完成 {checkedCount} / {checklist.length}
            </span>
          </div>

          <div className="insp-checklist">
            {checklist.map((it) => {
              const done = !!doneKeys[it.key] || !!it.done;
              return (
                <button
                  key={it.key}
                  type="button"
                  className={`insp-check ${done ? 'done' : ''}`}
                  onClick={() => toggleCheck(it)}
                >
                  <span className="insp-check-box">
                    {done && <Check className="w-3 h-3" style={{ color: '#fff' }} />}
                  </span>
                  <span className="insp-check-label">{it.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========== 右侧：异常上报表单 ========== */}
      <aside className="insp-panel">
        <div className="insp-head">
          <div className="insp-head-title">
            <span className="bar" />
            <ClipboardList className="w-4 h-4" />
            异常上报
          </div>
          <span className="wo-badge error" style={{ padding: '2px 8px', fontSize: 11 }}>
            待处理
          </span>
        </div>

        <form
          className="insp-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
        >
          <div className="insp-field">
            <label>检测结果</label>
            <div className="insp-segmented" role="radiogroup" aria-label="检测结果">
              <button
                type="button"
                className={`insp-seg ${result === 'normal' ? 'active' : ''}`}
                onClick={() => setResult('normal')}
              >
                正常
              </button>
              <button
                type="button"
                className={`insp-seg ${result === 'abnormal' ? 'active' : ''}`}
                onClick={() => setResult('abnormal')}
              >
                异常
              </button>
            </div>
          </div>

          <div className="insp-field">
            <label htmlFor="insp-desc">异常描述</label>
            <textarea
              id="insp-desc"
              rows={3}
              placeholder="请输入异常情况描述..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </div>

          <div className="insp-field">
            <label>拍照记录</label>
            <div className="insp-photo-grid">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              <button type="button" className="insp-photo upload" aria-label="上传照片" onClick={handlePhotoUpload}>
                <Plus className="w-4 h-4" />
                <span>上传</span>
              </button>
              {uploadedPhotos.map((p) => (
                <div
                  key={p.id}
                  className="insp-photo"
                  style={{ background: p.gradient }}
                >
                  <Camera className="w-3 h-3" style={{ color: 'rgba(255,255,255,0.6)' }} />
                  <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 10 }}>已上传</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setUploadedPhotos((prev) => prev.filter((x) => x.id !== p.id));
                    }}
                    style={{
                      position: 'absolute',
                      top: 2,
                      right: 2,
                      background: 'rgba(0,0,0,0.5)',
                      border: 'none',
                      borderRadius: '50%',
                      width: 16,
                      height: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <X className="w-2.5 h-2.5" style={{ color: '#fff' }} />
                  </button>
                </div>
              ))}
              {PHOTOS.map((p) => (
                <div key={p.id} className="insp-photo">
                  <Camera className="w-4 h-4" />
                  <span>{p.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 语音转文字 */}
          <button
            type="button"
            className={`insp-btn ${isRecording ? 'recording' : ''}`}
            onClick={() => {
              if (isRecording) {
                setIsRecording(false);
              } else {
                setIsRecording(true);
                push('开始语音录制', 'info');
              }
            }}
            style={isRecording ? {
              background: 'rgba(239, 68, 68, 0.15)',
              borderColor: 'var(--zhfr-state-error)',
              color: 'var(--zhfr-state-error)',
            } : {}}
          >
            {isRecording ? (
              <>
                <span className="insp-voice-wave">
                  <span /><span /><span /><span /><span />
                </span>
                <Mic className="w-4 h-4" />
                {voiceText || '录制中...'}
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                语音转文字
              </>
            )}
          </button>

          <div className="insp-ai-box">
            <div className="lbl">AI 识别结果</div>
            <div className="val">
              {isRecording ? voiceText : '检测到渗漏水痕迹，置信度 87%'}
            </div>
          </div>

          <button
            type="submit"
            className="insp-btn primary"
            disabled={submitting || submitted}
            style={submitted ? {
              background: 'var(--zhfr-state-success)',
              borderColor: 'var(--zhfr-state-success)',
            } : {}}
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                提交中...
              </>
            ) : submitted ? (
              <>
                <Check className="w-4 h-4" />
                已提交
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                提交上报
              </>
            )}
          </button>
        </form>
      </aside>
    </div>
  );
}
