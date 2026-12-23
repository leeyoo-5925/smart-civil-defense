import { useState } from 'react';
import {
  ShieldCheck,
  Save,
  GitBranch,
  Eye,
  FolderOpen,
  Folder,
  Plus,
  Users,
  Wind,
  HardHat,
  MapPin,
  Package,
  CheckCircle,
  ChevronRight,
  Copy,
  Trash2,
  Settings,
  Truck,
  PieChart,
} from 'lucide-react';
import {
  FLOW_STEPS,
  PLAN_TREE,
  STEP_DETAIL,
  PERSONNEL,
  MATERIALS,
  EQUIPMENT,
  RESOURCE_RATE,
} from '@/data/mock/plan';
import { useToastStore } from '@/store/toastStore';
import RouteEditor from '@/components/ui/RouteEditor';

const TREE_ICONS = {
  'folder-open': FolderOpen,
  folder: Folder,
  file: Package,
};

const FLOW_ICONS = {
  users: Users,
  wind: Wind,
  'hard-hat': HardHat,
  'map-pin': MapPin,
  package: Package,
  'check-circle': CheckCircle,
};

export default function PlanEditor() {
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    early: true,
  });
  const push = useToastStore((s) => s.push);

  const toggleNode = (id: string) => {
    setExpandedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Top Toolbar */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-semibold">工程名称</h1>
          </div>
          <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
            <span>
              预案版本号 <span className="font-mono text-primary">V2.1</span>
            </span>
            <span className="w-px h-4 bg-border" />
            <span>
              编制状态：
              <span className="px-2 py-0.5 rounded text-xs bg-primary/15 text-primary border border-primary/30 ml-1">
                编制中
              </span>
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => push('预案已保存')}
            className="px-4 py-2 rounded-md border border-border bg-card text-sm text-foreground hover:bg-muted transition-all inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            保存
          </button>
          <button className="px-4 py-2 rounded-md border border-border bg-card text-sm text-foreground hover:bg-muted transition-all inline-flex items-center gap-2">
            <GitBranch className="w-4 h-4" />
            版本
          </button>
          <button
            onClick={() => push('预览模式')}
            className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:brightness-110 transition-all inline-flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            预览
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left: Plan Tree */}
        <aside className="w-[260px] min-w-[260px] flex flex-col border-r border-border bg-card">
          <div className="px-4 py-3 border-b border-border">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">预案目录</h2>
              <button className="p-1.5 rounded-md hover:bg-muted text-muted-foreground">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
          <nav className="flex-1 overflow-auto p-3 space-y-1">
            {PLAN_TREE.map((node) => {
              const Icon = TREE_ICONS[node.icon as keyof typeof TREE_ICONS] || Folder;
              const isExpanded = expandedNodes[node.id];
              return (
                <div key={node.id}>
                  <button
                    onClick={() => toggleNode(node.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-all ${
                      node.id === 'early'
                        ? 'bg-primary/10 border border-primary/20 text-primary'
                        : 'hover:bg-muted text-foreground'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      {node.label}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">({node.duration})</span>
                  </button>
                  {isExpanded && node.children && (
                    <div className="mt-1 ml-4 pl-3 border-l border-border space-y-1">
                      {node.children.map((child) => (
                        <a
                          key={child.id}
                          href="#"
                          className={`block px-3 py-1.5 rounded-md text-sm transition-all ${
                            child.id === '1.3'
                              ? 'bg-muted text-primary border-l-2 border-primary'
                              : 'text-foreground hover:bg-muted'
                          }`}
                        >
                          {child.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
          <div className="p-3 border-t border-border">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                共 <span className="font-mono text-primary">24</span> 项
              </span>
              <span>
                已编 <span className="font-mono text-primary">18</span> 项
              </span>
            </div>
          </div>
        </aside>

        {/* Center Content */}
        <section className="flex-1 flex flex-col gap-4 p-4 overflow-auto min-w-0">
          {/* Flow Diagram */}
          <div className="panel">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">平战转换流程</h3>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  已完成
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full border border-primary" />
                  进行中
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-muted" />
                  待开始
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto py-2 no-scrollbar">
              <div className="flex items-center gap-2 min-w-max">
                {FLOW_STEPS.map((step, idx) => {
                  const Icon = FLOW_ICONS[step.icon as keyof typeof FLOW_ICONS] || Package;
                  return (
                    <div key={step.id} className="flex items-center gap-2">
                      <div
                        className={`flex flex-col items-center gap-2 px-4 py-2 rounded-lg border text-xs whitespace-nowrap ${
                          step.status === 'done'
                            ? 'bg-primary/10 border-primary text-primary'
                            : step.status === 'active'
                            ? 'bg-primary/10 border-2 border-primary text-primary shadow-[0_0_12px_rgba(0,212,255,0.2)]'
                            : 'bg-muted border-border text-muted-foreground'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{step.name}</span>
                      </div>
                      {idx < FLOW_STEPS.length - 1 && (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* CAD Route Editor */}
          <RouteEditor steps={FLOW_STEPS} />

          {/* Step Edit Form */}
          <div className="panel flex flex-col">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded text-xs bg-primary/10 text-primary border border-primary/20">
                  {STEP_DETAIL.code}
                </span>
                <h3 className="text-base font-semibold">{STEP_DETAIL.name}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 rounded-md text-xs border border-border hover:bg-muted text-foreground inline-flex items-center">
                  <Copy className="w-3.5 h-3.5 mr-1" />
                  复制
                </button>
                <button className="px-3 py-1.5 rounded-md text-xs border border-error/30 bg-error/10 text-error hover:bg-error/20 inline-flex items-center">
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  删除
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pr-1">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">任务名称</label>
                  <input
                    type="text"
                    defaultValue={STEP_DETAIL.taskName}
                    className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">转换部位</label>
                  <input
                    type="text"
                    defaultValue={STEP_DETAIL.location}
                    className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5">工期（天）</label>
                    <input
                      type="number"
                      defaultValue={STEP_DETAIL.duration}
                      className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5">责任组</label>
                    <select className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>结构组</option>
                      <option>电电组</option>
                      <option>后勤组</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">任务描述</label>
                  <textarea
                    rows={3}
                    defaultValue={STEP_DETAIL.description}
                    className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">技术做法</label>
                  <textarea
                    rows={3}
                    defaultValue={STEP_DETAIL.technique}
                    className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">工程量</label>
                  <input
                    type="text"
                    defaultValue={STEP_DETAIL.quantity}
                    className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">前置任务</label>
                  <div className="flex flex-wrap gap-2">
                    {STEP_DETAIL.prerequisites.map((pre) => (
                      <span
                        key={pre.id}
                        className="px-2 py-1 rounded-md bg-muted text-xs text-foreground border border-border flex items-center gap-1"
                      >
                        {pre.label}
                        <button className="hover:text-error">
                          <span className="text-xs">✕</span>
                        </button>
                      </span>
                    ))}
                    <button className="px-2 py-1 rounded-md border border-dashed border-border text-muted-foreground text-xs hover:border-primary hover:text-primary">
                      + 添加前置
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">执行优先级</label>
                  <div className="flex gap-2">
                    {['普通', '紧急', '关键'].map((level, idx) => (
                      <label key={level} className="flex-1 cursor-pointer">
                        <input
                          type="radio"
                          name="priority"
                          defaultChecked={idx === 1}
                          className="hidden peer"
                        />
                        <span className="block text-center px-3 py-2 rounded-md border border-border bg-input text-xs text-foreground peer-checked:bg-primary/10 peer-checked:border-primary peer-checked:text-primary transition-all">
                          {level}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Resource Allocation */}
        <aside className="w-[320px] min-w-[320px] flex flex-col border-l border-border bg-card p-4 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">资源分配表</h3>
            <button className="p-1.5 rounded-md hover:bg-muted text-muted-foreground">
              <Settings className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Personnel */}
            <div className="p-3 rounded-lg border border-border bg-background/50">
              <h4 className="text-xs text-muted-foreground mb-2 flex items-center gap-2">
                <Users className="w-3.5 h-3.5" />
                人员配置
              </h4>
              <div className="space-y-2">
                {PERSONNEL.map((p) => (
                  <div key={p.label} className="flex items-center justify-between text-sm">
                    <span className="text-foreground">{p.label}</span>
                    <span className="font-mono text-primary">{p.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Materials */}
            <div>
              <h4 className="text-xs text-muted-foreground mb-2 flex items-center gap-2">
                <Package className="w-3.5 h-3.5" />
                物资需求
              </h4>
              <div className="overflow-hidden rounded-lg border border-border">
                <table className="w-full text-xs">
                  <thead className="bg-muted text-muted-foreground">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium">物资名称</th>
                      <th className="text-right px-3 py-2 font-medium">需求</th>
                      <th className="text-center px-3 py-2 font-medium">状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MATERIALS.map((m) => (
                      <tr key={m.name} className="border-t border-border">
                        <td className="px-3 py-2 text-foreground">{m.name}</td>
                        <td className="px-3 py-2 text-right font-mono text-primary">{m.demand}</td>
                        <td className="px-3 py-2 text-center">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] ${
                              m.status === 'sufficient'
                                ? 'bg-state-success/15 text-state-success'
                                : 'bg-state-error/15 text-state-error'
                            }`}
                          >
                            {m.status === 'sufficient' ? '充足' : '短缺'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Equipment */}
            <div className="p-3 rounded-lg border border-border bg-background/50">
              <h4 className="text-xs text-muted-foreground mb-2 flex items-center gap-2">
                <Truck className="w-3.5 h-3.5" />
                设备与车辆
              </h4>
              <div className="space-y-2">
                {EQUIPMENT.map((e) => (
                  <div key={e.label} className="flex items-center justify-between text-sm">
                    <span className="text-foreground">{e.label}</span>
                    <span className="font-mono text-primary">{e.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress */}
            <div className="p-3 rounded-lg border border-primary/20 bg-primary/5">
              <h4 className="text-xs text-primary mb-2 flex items-center gap-2">
                <PieChart className="w-3.5 h-3.5" />
                资源满足率
              </h4>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-foreground">当前步骤</span>
                <span className="font-mono text-primary">{RESOURCE_RATE}%</span>
              </div>
              <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full"
                  style={{ width: `${RESOURCE_RATE}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                型钢与电焊条库存不足，建议提前采购或调配。
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
