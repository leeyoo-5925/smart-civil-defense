import { useState, useMemo, useCallback } from 'react';
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
  Loader2,
  ChevronRight,
  ChevronDown,
  FileUp,
  Search,
  Edit3,
  Save,
  X,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import {
  IMPORT_FILES,
  PARSE_STAGES,
  CHAPTER_TREE,
  ORIGINAL_PARAGRAPHS,
} from '@/data/mock/planImport';
import type { ImportFile, FileStatus, ChapterNode } from '@/data/mock/planImport';
import { useToastStore } from '@/store/toastStore';

// ===== 状态徽章 =====
function StatusBadge({ status }: { status: FileStatus }) {
  const map: Record<FileStatus, { label: string; cls: string; icon: typeof Clock }> = {
    pending: { label: '待解析', cls: 'pi-badge pending', icon: Clock },
    parsing: { label: '解析中', cls: 'pi-badge parsing', icon: Loader2 },
    preview: { label: '待确认', cls: 'pi-badge preview', icon: AlertCircle },
    imported: { label: '已入库', cls: 'pi-badge imported', icon: CheckCircle },
    failed: { label: '失败', cls: 'pi-badge failed', icon: AlertCircle },
  };
  const { label, cls, icon: Icon } = map[status];
  return (
    <span className={cls}>
      <Icon className={`w-3 h-3 ${status === 'parsing' ? 'animate-spin' : ''}`} />
      {label}
    </span>
  );
}

// ===== 递归章节树节点 =====
function ChapterItem({
  node,
  depth,
  expandedIds,
  onToggle,
  selectedId,
  onSelect,
  editMode,
  onEditTitle,
}: {
  node: ChapterNode;
  depth: number;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  selectedId: string | null;
  onSelect: (node: ChapterNode) => void;
  editMode: boolean;
  onEditTitle: (id: string, title: string) => void;
}) {
  const hasChildren = !!node.children?.length;
  const isExpanded = expandedIds.has(node.id);
  const isSelected = selectedId === node.id;

  return (
    <>
      <div
        className={`pi-chapter-row ${isSelected ? 'selected' : ''} ${node.needFix ? 'need-fix' : ''}`}
        style={{ paddingLeft: depth * 16 + 8 }}
        onClick={() => onSelect(node)}
      >
        {hasChildren ? (
          <button
            type="button"
            className="pi-chapter-toggle"
            onClick={(e) => { e.stopPropagation(); onToggle(node.id); }}
          >
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        ) : (
          <span className="pi-chapter-leaf"><FileText className="w-3 h-3" /></span>
        )}
        {editMode ? (
          <input
            className="pi-chapter-edit"
            value={node.title}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onEditTitle(node.id, e.target.value)}
          />
        ) : (
          <span className="pi-chapter-title">{node.title}</span>
        )}
        {node.needFix && <span className="pi-fix-flag">需修订</span>}
        <span className="pi-chapter-conf">{node.confidence}%</span>
      </div>
      {hasChildren && isExpanded && node.children!.map((child) => (
        <ChapterItem
          key={child.id}
          node={child}
          depth={depth + 1}
          expandedIds={expandedIds}
          onToggle={onToggle}
          selectedId={selectedId}
          onSelect={onSelect}
          editMode={editMode}
          onEditTitle={onEditTitle}
        />
      ))}
    </>
  );
}

// ===== 主组件 =====
export default function PlanImport() {
  const push = useToastStore((s) => s.push);
  const [files, setFiles] = useState<ImportFile[]>(IMPORT_FILES);
  const [statusFilter, setStatusFilter] = useState<'all' | FileStatus>('all');
  const [keyword, setKeyword] = useState('');
  const [selectedFileId, setSelectedFileId] = useState<string>(
    IMPORT_FILES.find((f) => f.status === 'preview')?.id ?? IMPORT_FILES[0].id,
  );
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['ch1', 'ch2', 'ch3']));
  const [selectedChapter, setSelectedChapter] = useState<ChapterNode | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [chapterTree, setChapterTree] = useState<ChapterNode[]>(CHAPTER_TREE);
  const [isDragging, setIsDragging] = useState(false);

  // KPI 统计
  const kpi = useMemo(() => {
    const pending = files.filter((f) => f.status === 'pending' || f.status === 'parsing').length;
    const imported = files.filter((f) => f.status === 'imported').length;
    const scored = files.filter((f) => f.score != null);
    const avgScore = scored.length > 0
      ? Math.round(scored.reduce((sum, f) => sum + (f.score ?? 0), 0) / scored.length)
      : 0;
    return { pending, imported, avgScore };
  }, [files]);

  // 过滤文件列表
  const filteredFiles = useMemo(() => {
    return files.filter((f) => {
      if (statusFilter !== 'all' && f.status !== statusFilter) return false;
      if (keyword && !f.name.toLowerCase().includes(keyword.toLowerCase())) return false;
      return true;
    });
  }, [files, statusFilter, keyword]);

  const selectedFile = files.find((f) => f.id === selectedFileId);
  const linkedParagraph = useMemo(() => {
    if (!selectedChapter) return null;
    return ORIGINAL_PARAGRAPHS.find((p) => p.chapterId === selectedChapter.id) ?? null;
  }, [selectedChapter]);

  // KPI 点击筛选
  const handleKpiClick = useCallback((filter: 'all' | FileStatus, label: string) => {
    setStatusFilter(filter);
    push(`已筛选「${label}」`, 'info');
  }, [push]);

  // 模拟上传文件
  const handleSimulateUpload = useCallback(() => {
    const newFile: ImportFile = {
      id: `f${Date.now()}`,
      name: '新建预案文档.docx',
      format: 'Word',
      size: '3.0 MB',
      uploadTime: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      status: 'parsing',
      progress: 15,
    };
    setFiles((prev) => [newFile, ...prev]);
    push(`文件「${newFile.name}」已上传，开始解析`, 'success');

    // 模拟解析进度推进
    let prog = 15;
    const timer = window.setInterval(() => {
      prog += 20 + Math.random() * 15;
      setFiles((prev) => prev.map((f) =>
        f.id === newFile.id
          ? { ...f, progress: Math.min(100, Math.round(prog)) }
          : f,
      ));
      if (prog >= 100) {
        window.clearInterval(timer);
        setFiles((prev) => prev.map((f) =>
          f.id === newFile.id
            ? { ...f, status: 'preview', progress: 100, score: 90, chapters: 7 }
            : f,
        ));
        push(`「${newFile.name}」解析完成，请确认`, 'success');
      }
    }, 800);
  }, [push]);

  // 章节展开/折叠
  const toggleChapter = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // 修订章节标题
  const handleEditTitle = useCallback((id: string, title: string) => {
    const updateNode = (nodes: ChapterNode[]): ChapterNode[] =>
      nodes.map((n) => {
        if (n.id === id) return { ...n, title };
        if (n.children) return { ...n, children: updateNode(n.children) };
        return n;
      });
    setChapterTree((prev) => updateNode(prev));
  }, []);

  // 确认入库
  const handleConfirmImport = useCallback(() => {
    if (!selectedFile) return;
    setFiles((prev) => prev.map((f) =>
      f.id === selectedFile.id ? { ...f, status: 'imported' } : f,
    ));
    push(`「${selectedFile.name}」已确认入库`, 'success');
  }, [selectedFile, push]);

  // 重新解析
  const handleReparse = useCallback(() => {
    if (!selectedFile) return;
    setFiles((prev) => prev.map((f) =>
      f.id === selectedFile.id ? { ...f, status: 'parsing', progress: 10 } : f,
    ));
    push(`「${selectedFile.name}」正在重新解析`, 'info');
    let prog = 10;
    const timer = window.setInterval(() => {
      prog += 25;
      setFiles((prev) => prev.map((f) =>
        f.id === selectedFile.id ? { ...f, progress: Math.min(100, prog) } : f,
      ));
      if (prog >= 100) {
        window.clearInterval(timer);
        setFiles((prev) => prev.map((f) =>
          f.id === selectedFile.id ? { ...f, status: 'preview', progress: 100, score: 93 } : f,
        ));
        push(`「${selectedFile?.name}」重新解析完成`, 'success');
      }
    }, 800);
  }, [selectedFile, push]);

  // 保存修订
  const handleSaveEdit = useCallback(() => {
    setEditMode(false);
    push('章节修订已保存，解析质量评分已更新', 'success');
  }, [push]);

  return (
    <div className="pi-shell">
      {/* 顶部 KPI 统计 */}
      <section className="wo-kpi-row pi-kpi-row">
        {([
          { key: 'pending' as const, label: '待解析', value: kpi.pending, unit: '份', filter: 'pending' as const, icon: Clock, color: 'var(--zhfr-state-warning)' },
          { key: 'imported' as const, label: '已入库', value: kpi.imported, unit: '份', filter: 'imported' as const, icon: CheckCircle, color: 'var(--zhfr-state-success)' },
          { key: 'score' as const, label: '平均解析质量', value: kpi.avgScore, unit: '分', filter: null, icon: FileText, color: 'var(--zhfr-primary)' },
        ]).map((k) => {
          const isActive = statusFilter === k.filter;
          const Icon = k.icon;
          return (
            <button
              key={k.key}
              type="button"
              className="wo-kpi"
              style={{
                textAlign: 'left',
                cursor: k.filter ? 'pointer' : 'default',
                ...(isActive ? { borderColor: 'var(--zhfr-primary)', boxShadow: '0 0 0 1px rgba(0,212,255,0.4)' } : {}),
              }}
              onClick={() => k.filter && handleKpiClick(k.filter, k.label)}
            >
              <div className="lbl">
                <Icon className="w-3.5 h-3.5" style={{ color: k.color, display: 'inline', marginRight: 4 }} />
                {k.label}
              </div>
              <div className="val">{k.value}<span className="unit">{k.unit}</span></div>
            </button>
          );
        })}
        <div className="wo-kpi pi-kpi-action">
          <button className="pi-upload-btn" onClick={handleSimulateUpload}>
            <Upload className="w-4 h-4" /> 上传预案
          </button>
        </div>
      </section>

      {/* 主体三列布局 */}
      <div className="pi-body">
        {/* ========== 左列：文件列表 ========== */}
        <aside className="pi-panel pi-files-panel">
          <div className="pi-panel-head">
            <span className="pi-panel-title">
              <span className="bar" />
              文件列表
            </span>
            <span className="wo-badge info" style={{ padding: '2px 8px', fontSize: 11 }}>
              {filteredFiles.length} / {files.length}
            </span>
          </div>

          {/* 筛选 */}
          <div className="pi-filter">
            <div className="pi-filter-tabs">
              {([
                { key: 'all' as const, label: '全部' },
                { key: 'pending' as const, label: '待解析' },
                { key: 'parsing' as const, label: '解析中' },
                { key: 'preview' as const, label: '待确认' },
                { key: 'imported' as const, label: '已入库' },
                { key: 'failed' as const, label: '失败' },
              ]).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`pi-filter-tab ${statusFilter === f.key ? 'active' : ''}`}
                  onClick={() => setStatusFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="pi-filter-search">
              <Search className="w-3.5 h-3.5" />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索文件名..."
              />
            </div>
          </div>

          {/* 上传拖拽区 */}
          <div
            className={`pi-dropzone ${isDragging ? 'drag' : ''}`}
            onClick={handleSimulateUpload}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleSimulateUpload(); }}
          >
            <FileUp className="w-5 h-5" />
            <span>拖拽文件至此或点击上传</span>
            <span className="pi-dropzone-hint">支持 Word / PDF / OFD 格式</span>
          </div>

          {/* 文件列表 */}
          <ul className="pi-file-list">
            {filteredFiles.length === 0 && (
              <li className="pi-empty">未找到匹配的文件</li>
            )}
            {filteredFiles.map((file) => (
              <li
                key={file.id}
                className={`pi-file-item ${selectedFileId === file.id ? 'selected' : ''}`}
                onClick={() => setSelectedFileId(file.id)}
              >
                <div className="pi-file-icon" data-format={file.format}>
                  <FileText className="w-4 h-4" />
                </div>
                <div className="pi-file-body">
                  <div className="pi-file-name" title={file.name}>{file.name}</div>
                  <div className="pi-file-meta">
                    <span>{file.format}</span>
                    <span>{file.size}</span>
                    <span>{file.uploadTime}</span>
                  </div>
                  {file.status === 'parsing' && file.progress != null && (
                    <div className="pi-file-progress">
                      <div className="pi-file-progress-fill" style={{ width: `${file.progress}%` }} />
                    </div>
                  )}
                  {file.status === 'failed' && file.failReason && (
                    <div className="pi-file-fail">{file.failReason}</div>
                  )}
                </div>
                <StatusBadge status={file.status} />
              </li>
            ))}
          </ul>
        </aside>

        {/* ========== 中列：解析预览（章节树 + 原文对照） ========== */}
        <section className="pi-panel pi-preview-panel">
          <div className="pi-panel-head">
            <span className="pi-panel-title">
              <span className="bar" />
              解析预览
            </span>
            {selectedFile && (
              <div className="pi-preview-actions">
                {editMode ? (
                  <>
                    <button className="pi-action-btn save" onClick={handleSaveEdit}>
                      <Save className="w-3.5 h-3.5" /> 保存修订
                    </button>
                    <button className="pi-action-btn" onClick={() => setEditMode(false)}>
                      <X className="w-3.5 h-3.5" /> 取消
                    </button>
                  </>
                ) : (
                  <>
                    <button className="pi-action-btn" onClick={() => setEditMode(true)}>
                      <Edit3 className="w-3.5 h-3.5" /> 人工修订
                    </button>
                    <button className="pi-action-btn" onClick={handleReparse}>
                      <RefreshCw className="w-3.5 h-3.5" /> 重新解析
                    </button>
                    {selectedFile.status === 'preview' && (
                      <button className="pi-action-btn confirm" onClick={handleConfirmImport}>
                        <CheckCircle className="w-3.5 h-3.5" /> 确认入库
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {selectedFile ? (
            <div className="pi-preview-body">
              {/* 文件信息条 */}
              <div className="pi-file-bar">
                <span className="pi-file-bar-name">{selectedFile.name}</span>
                <span className="pi-file-bar-info">
                  {selectedFile.format} · {selectedFile.size}
                  {selectedFile.score != null && (
                    <>
                      <span className="pi-file-bar-sep" />
                      解析质量 <b style={{ color: selectedFile.score >= 90 ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-warning)' }}>
                        {selectedFile.score}
                      </b> 分
                    </>
                  )}
                  {selectedFile.chapters != null && (
                    <>
                      <span className="pi-file-bar-sep" />
                      {selectedFile.chapters} 个章节
                    </>
                  )}
                </span>
              </div>

              {/* 解析阶段进度 */}
              {selectedFile.status === 'parsing' && (
                <div className="pi-stages">
                  {PARSE_STAGES.map((stage, idx) => {
                    const prog = selectedFile.progress ?? 0;
                    const stageEnd = (idx + 1) * (100 / PARSE_STAGES.length);
                    const stageStart = idx * (100 / PARSE_STAGES.length);
                    const stageDone = prog >= stageEnd;
                    const stageActive = prog > stageStart && prog < stageEnd;
                    return (
                      <div key={stage.key} className={`pi-stage ${stageDone ? 'done' : stageActive ? 'active' : ''}`}>
                        <div className="pi-stage-icon">
                          {stageDone ? <CheckCircle className="w-4 h-4" /> : stageActive ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
                        </div>
                        <div className="pi-stage-body">
                          <div className="pi-stage-label">{stage.label}</div>
                          <div className="pi-stage-desc">{stage.desc}</div>
                        </div>
                        {stageActive && (
                          <div className="pi-stage-pct">{Math.round(((prog - stageStart) / (stageEnd - stageStart)) * 100)}%</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 左右分栏：章节树 + 原文对照 */}
              {(selectedFile.status === 'preview' || selectedFile.status === 'imported') && (
                <div className="pi-split">
                  {/* 左：章节树 */}
                  <div className="pi-tree-side">
                    <div className="pi-side-head">
                      <span>结构化章节树</span>
                      <span className="pi-side-hint">点击条目对照原文</span>
                    </div>
                    <div className="pi-tree">
                      {chapterTree.map((node) => (
                        <ChapterItem
                          key={node.id}
                          node={node}
                          depth={0}
                          expandedIds={expandedIds}
                          onToggle={toggleChapter}
                          selectedId={selectedChapter?.id ?? null}
                          onSelect={setSelectedChapter}
                          editMode={editMode}
                          onEditTitle={handleEditTitle}
                        />
                      ))}
                    </div>
                  </div>

                  {/* 右：原文对照 */}
                  <div className="pi-orig-side">
                    <div className="pi-side-head">
                      <span>原文内容</span>
                      {selectedChapter && (
                        <span className="pi-side-link">
                          {selectedChapter.title}
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="pi-orig-body">
                      {linkedParagraph ? (
                        <div className="pi-orig-card">
                          <div className="pi-orig-page">第 {linkedParagraph.page} 页</div>
                          <pre className="pi-orig-text">{linkedParagraph.text}</pre>
                        </div>
                      ) : (
                        <div className="pi-orig-empty">
                          <FileText className="w-6 h-6" />
                          <span>选择左侧章节查看对应原文</span>
                        </div>
                      )}
                      {/* 置信度信息 */}
                      {selectedChapter && (
                        <div className={`pi-conf-box ${selectedChapter.needFix ? 'warn' : ''}`}>
                          <span className="pi-conf-label">NLP 识别置信度</span>
                          <span className="pi-conf-val">{selectedChapter.confidence}%</span>
                          {selectedChapter.needFix && (
                            <span className="pi-conf-warn">置信度偏低，建议人工修订</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 失败状态 */}
              {selectedFile.status === 'failed' && (
                <div className="pi-fail-state">
                  <AlertCircle className="w-8 h-8" style={{ color: 'var(--zhfr-state-error)' }} />
                  <div className="pi-fail-title">解析失败</div>
                  <div className="pi-fail-desc">{selectedFile.failReason ?? '未知原因'}</div>
                  <button className="pi-action-btn" onClick={handleReparse} style={{ marginTop: 12 }}>
                    <RefreshCw className="w-3.5 h-3.5" /> 重新解析
                  </button>
                </div>
              )}

              {/* 待解析状态 */}
              {selectedFile.status === 'pending' && (
                <div className="pi-fail-state">
                  <Clock className="w-8 h-8" style={{ color: 'var(--zhfr-state-warning)' }} />
                  <div className="pi-fail-title">等待解析</div>
                  <div className="pi-fail-desc">文件已上传，排队等待解析引擎处理</div>
                </div>
              )}
            </div>
          ) : (
            <div className="pi-fail-state">
              <FileText className="w-8 h-8" style={{ color: 'var(--zhfr-muted-foreground)' }} />
              <div className="pi-fail-title">请选择文件</div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
