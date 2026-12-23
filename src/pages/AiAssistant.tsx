import { useState, useRef, useEffect } from 'react';
import {
  Search,
  Plus,
  MessageSquare,
  Bot,
  User,
  BookOpen,
  ThumbsUp,
  ThumbsDown,
  Upload,
  Send,
  MoreHorizontal,
  FileText,
  ClipboardList,
  MapPin,
  X,
  Copy,
  Quote,
  RefreshCw,
  Sparkles,
  ChevronRight,
  Trash2,
  Pin,
  Download,
  Share2,
  Clock,
  Link2,
  Loader2,
} from 'lucide-react';
import {
  CONVERSATIONS,
  QUICK_COMMANDS,
  CHAT_MESSAGES,
  KNOWLEDGE_CARDS,
  type ChatMessage,
  type KnowledgeCard,
} from '@/data/mock/assistant';
import { useToastStore } from '@/store/toastStore';

const KNOWLEDGE_ICONS = {
  'file-text': FileText,
  'clipboard-list': ClipboardList,
  'map-pin': MapPin,
};

// 消息级扩展：反馈状态 + 更多菜单
interface MsgFeedback {
  thumbsUp?: boolean;
  thumbsDown?: boolean;
}

// 流式生成模拟用的常见 AI 回复
const STREAMING_REPLIES: Record<string, ChatMessage> = {
  default: {
    id: 'streaming-reply',
    role: 'assistant',
    sender: '民防AI助手',
    content: '收到您的问题，正在结合法规库与历史案例为您梳理：',
    list: [
      '首先依据现行规范条款给出合规边界',
      '其次匹配本地区执行细则与审查口径',
      '最后列出可直接执行的动作清单与检查点',
    ],
    citation: '参考：《人民防空地下室设计规范》GB50038-2005 总则',
  },
};

/** 把知识卡片转化为详情素材 */
const KNOWLEDGE_DETAIL: Record<string, { chapters: { title: string; body: string }[]; related: string[] }> = {
  k1: {
    chapters: [
      {
        title: '3.2.1 防护单元划分原则',
        body: '防空地下室应按规范划分防护单元，每个防护单元应自成体系，具备独立的防护、密闭与生活保障能力。相邻防护单元之间应设置防护密闭隔墙，战时不得互相连通。',
      },
      {
        title: '5.1 战时通风系统要求',
        body: '战时通风系统应具备清洁式、滤毒式、隔绝式三种通风方式，且应设置不少于 2 台的进风机组，其中至少一台能在滤毒工况下运行。通风口应设置消波设施与密闭阀门。',
      },
      {
        title: '6.1 战时给水排水系统要求',
        body: '战时生活饮用水量与饮用水储存时间应符合表 6.1.1 规定，水源应优先使用城市自来水作为第一水源，同时设置自备水源或储水设施作为第二水源。',
      },
    ],
    related: ['k2', 'k3'],
  },
  k2: {
    chapters: [
      {
        title: '口部封堵标准化流程',
        body: '临战转换期间，所有平时出入口均需在规定时限（一般为 3 天转换时限 + 3 天临战时限）内完成封堵。封堵构件应采用预制构件，编号对应存放位置，严禁现场施焊。',
      },
      {
        title: '设备启用检查清单',
        body: '① 密闭阀门动作行程与开关指示；② 过滤吸收器阻力检测；③ 给水泵组启动压力；④ 柴油发电机组带载试运行；⑤ 内部通信线路通断。',
      },
    ],
    related: ['k1'],
  },
  k3: {
    chapters: [
      {
        title: '案例摘要：锦江花园 2# 人防地库审查',
        body: '审查中发现：出入口集气室尺寸偏小、封堵构件编号与存放台账不符、战时配电箱长期处于断电状态。整改周期 18 个工作日，整改后复核通过。',
      },
      {
        title: '常见隐患 Top3',
        body: '① 临战转换构件存放分散，现场 30min 内无法完成调运；② 滤毒室内管道穿越顶板缺少密闭处理；③ 内部水源蓄水池未设置独立液位显示。',
      },
    ],
    related: ['k1', 'k2'],
  },
};

export default function AiAssistant() {
  const [activeConv, setActiveConv] = useState('1');
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    CHAT_MESSAGES.map((m) => ({ ...m }))
  );
  const [feedback, setFeedback] = useState<Record<string, MsgFeedback>>(() => {
    const init: Record<string, MsgFeedback> = {};
    CHAT_MESSAGES.forEach((m) => {
      if (m.actions) init[m.id] = { ...m.actions };
    });
    return init;
  });
  const [moreOpen, setMoreOpen] = useState<string | null>(null);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [knowledgeDetail, setKnowledgeDetail] = useState<KnowledgeCard | null>(null);
  const [convSearch, setConvSearch] = useState('');
  const [showNewConvModal, setShowNewConvModal] = useState(false);
  const [newConvTitle, setNewConvTitle] = useState('');
  const [convs, setConvs] = useState(CONVERSATIONS);

  const push = useToastStore((s) => s.push);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);

  /** 自动滚动到底部 */
  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, streamingMsgId]);

  const nowTime = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  /** 过滤对话列表 */
  const filteredConvs = convs.filter((c) =>
    c.label.toLowerCase().includes(convSearch.toLowerCase())
  );

  /** 发送消息 + 模拟流式渲染 */
  const sendMessage = (text?: string) => {
    const raw = (text ?? inputValue).trim();
    if (!raw) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: raw,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const placeholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      sender: '民防AI助手',
      time: nowTime(),
      content: '',
    };

    setMessages((prev) => [...prev, userMsg, placeholder]);
    setInputValue('');
    setStreamingMsgId(assistantId);

    // 模拟流式：逐字显示
    const reply = STREAMING_REPLIES.default;
    const fullText = reply.content;
    let i = 0;
    const timer = setInterval(() => {
      i += 2;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, content: fullText.slice(0, i) } : m
        )
      );
      if (i >= fullText.length) {
        clearInterval(timer);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: fullText, list: reply.list, citation: reply.citation }
              : m
          )
        );
        setStreamingMsgId(null);
      }
    }, 28);
  };

  /** 消息操作 */
  const toggleThumbs = (id: string, kind: 'thumbsUp' | 'thumbsDown') => {
    setFeedback((prev) => {
      const cur = prev[id] ?? {};
      const active = !cur[kind];
      const next: MsgFeedback = {
        ...cur,
        [kind]: active,
        ...(kind === 'thumbsUp' ? { thumbsDown: false } : { thumbsUp: false }),
      };
      push(
        active
          ? (kind === 'thumbsUp' ? '感谢反馈：回答有帮助 👍' : '已记录反馈：回答无帮助，将优化模型')
          : '已取消反馈',
        active ? 'success' : 'info'
      );
      return { ...prev, [id]: next };
    });
  };

  const copyMessage = (msg: ChatMessage) => {
    const text = [msg.content, ...(msg.list ?? []), msg.citation ? `【引用】${msg.citation}` : '']
      .filter(Boolean)
      .join('\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    push('消息内容已复制到剪贴板', 'success');
  };

  const quoteMessage = (msg: ChatMessage) => {
    const snippet = msg.content.slice(0, 40) + (msg.content.length > 40 ? '…' : '');
    setInputValue((prev) => (prev ? `${prev}\n` : '') + `【引用 ${msg.sender ?? '用户'}】${snippet}\n`);
    push('已引用，可在输入框继续编辑追问', 'info');
    textareaRef.current?.focus();
  };

  const regenerateMessage = (id: string) => {
    push('正在重新生成回答，请稍候…', 'info');
    setStreamingMsgId(id);
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: '', list: undefined } : m)));

    const altText = '已根据反馈重新组织回答：优先列出可执行要点；如有疑问可点击"引用"继续追问。';
    const altList = [
      '明确现行规范版本与适用章节',
      '区分平时 / 临战 / 战时三个阶段的不同要求',
      '附现场可执行检查清单（直接复用）',
    ];
    let i = 0;
    const timer = setInterval(() => {
      i += 3;
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, content: altText.slice(0, i) } : m))
      );
      if (i >= altText.length) {
        clearInterval(timer);
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, content: altText, list: altList } : m))
        );
        setStreamingMsgId(null);
        push('已重新生成 ✅', 'success');
      }
    }, 24);
  };

  const deleteMessage = (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    setMoreOpen(null);
    push('消息已删除', 'success');
  };

  /** 新建对话 */
  const confirmNewConv = () => {
    const title = newConvTitle.trim() || `新对话 ${convs.length + 1}`;
    const newId = `conv-${Date.now()}`;
    setConvs((prev) => [{ id: newId, label: title, active: true }, ...prev]);
    setActiveConv(newId);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        sender: '民防AI助手',
        time: nowTime(),
        content: `已为您创建新对话：${title}。请问有什么可以帮您？`,
      },
    ]);
    setFeedback({});
    setShowNewConvModal(false);
    setNewConvTitle('');
    push('新对话已创建', 'success');
    textareaRef.current?.focus();
  };

  /** 快捷指令：直接发送而非仅填到输入框 */
  const useQuickCmd = (cmd: string) => {
    push(`快捷指令：${cmd}`, 'info');
    sendMessage(cmd);
  };

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden relative">
      {/* Left Sidebar */}
      <aside className="w-[260px] min-w-[260px] flex flex-col border-r border-border bg-card">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold">历史对话</h2>
          <button
            onClick={() => push('对话搜索：请在上方框输入关键词', 'info')}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
            title="搜索对话"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* 对话搜索框（新增） */}
        <div className="px-3 py-2 border-b border-border">
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-muted border border-border focus-within:border-primary transition-all">
            <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <input
              value={convSearch}
              onChange={(e) => setConvSearch(e.target.value)}
              placeholder="搜索历史对话"
              className="flex-1 bg-transparent outline-none text-xs text-foreground placeholder:text-muted-foreground"
            />
            {convSearch && (
              <button
                onClick={() => setConvSearch('')}
                className="p-0.5 rounded hover:bg-card text-muted-foreground"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-2 space-y-1">
          {filteredConvs.length === 0 ? (
            <div className="text-center text-xs text-muted-foreground py-6">
              未匹配到相关对话
            </div>
          ) : (
            filteredConvs.map((conv) => (
              <div
                key={conv.id}
                className={`group relative flex items-stretch rounded-lg transition-all ${
                  activeConv === conv.id
                    ? 'bg-primary/10 border border-primary/20'
                    : 'hover:bg-muted border border-transparent'
                }`}
              >
                <button
                  onClick={() => {
                    setActiveConv(conv.id);
                    push(`已切换对话: ${conv.label}`);
                  }}
                  className={`flex-1 flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left ${
                    activeConv === conv.id ? 'text-primary' : 'text-foreground'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{conv.label}</span>
                </button>
                <button
                  onClick={() => {
                    setConvs((prev) => prev.filter((c) => c.id !== conv.id));
                    push(`对话已删除: ${conv.label}`, 'warn');
                  }}
                  className="opacity-0 group-hover:opacity-100 pr-2 text-muted-foreground hover:text-state-error transition-all"
                  title="删除对话"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
        <div className="p-3 border-t border-border">
          <button
            onClick={() => {
              setShowNewConvModal(true);
              setNewConvTitle('');
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg border border-dashed border-border text-sm text-muted-foreground hover:border-primary hover:text-primary transition-all"
          >
            <Plus className="w-4 h-4" />
            新建对话
          </button>
        </div>
      </aside>

      {/* Center Chat Workspace */}
      <section className="flex-1 flex flex-col min-w-0">
        {/* Quick Bar */}
        <div className="flex items-center gap-3 px-5 py-3 border-b border-border bg-card/50">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            快捷指令
          </span>
          <div className="flex gap-2 flex-wrap">
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                onClick={() => useQuickCmd(cmd)}
                className="group px-3 py-1 rounded-full border border-border bg-input text-xs text-foreground hover:border-primary hover:text-primary hover:bg-primary/5 transition-all inline-flex items-center gap-1"
                title="点击直接发送"
              >
                {cmd}
                <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>

        {/* Chat Thread */}
        <div ref={threadRef} className="flex-1 overflow-auto px-5 py-6 space-y-6">
          <div className="text-center">
            <span className="inline-block px-3 py-1 rounded-full bg-muted text-xs text-muted-foreground">今天</span>
          </div>

          {messages.map((msg) => {
            const fb = feedback[msg.id] ?? {};
            const isStreaming = streamingMsgId === msg.id;
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 group/msg relative ${
                  msg.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary flex-shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-muted border border-border flex items-center justify-center text-muted-foreground flex-shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[70%] rounded-xl p-4 relative ${
                    msg.role === 'assistant'
                      ? 'bg-card border border-border rounded-tl-none'
                      : 'bg-primary/10 border border-primary/20 rounded-tr-none'
                  }`}
                >
                  {msg.role === 'assistant' && msg.sender && (
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-medium text-primary">{msg.sender}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {msg.time}
                      </span>
                    </div>
                  )}
                  <div className="text-sm text-foreground leading-relaxed">
                    <p className="whitespace-pre-wrap">
                      {msg.content}
                      {isStreaming && (
                        <span className="inline-block w-1.5 h-4 ml-0.5 align-middle bg-primary animate-pulse rounded-sm" />
                      )}
                    </p>
                    {msg.list && (
                      <ol className="mt-2 pl-5 space-y-1 list-decimal">
                        {msg.list.map((item, i) => (
                          <li key={i} className="leading-relaxed">
                            {item}
                          </li>
                        ))}
                      </ol>
                    )}
                    {msg.citation && (
                      <button
                        onClick={() => {
                          const target = KNOWLEDGE_CARDS[0];
                          if (target) {
                            setKnowledgeDetail(target);
                            push('已定位到引用来源：规范条文', 'info');
                          }
                        }}
                        className="mt-3 w-full text-left flex items-center gap-1.5 px-3 py-2 rounded-lg bg-muted text-xs text-muted-foreground hover:bg-primary/5 hover:text-primary hover:border hover:border-primary/20 -m-0 border border-transparent transition-all"
                      >
                        <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{msg.citation}</span>
                        <ChevronRight className="w-3 h-3 ml-auto opacity-60" />
                      </button>
                    )}
                  </div>
                  {msg.role === 'assistant' && !isStreaming && (
                    <div className="flex items-center flex-wrap gap-1 mt-3 pt-3 border-t border-border">
                      <button
                        onClick={() => toggleThumbs(msg.id, 'thumbsUp')}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-all ${
                          fb.thumbsUp
                            ? 'bg-primary/10 text-primary border border-primary/30'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
                        }`}
                        title="回答有帮助"
                      >
                        <ThumbsUp className={`w-3.5 h-3.5 ${fb.thumbsUp ? 'fill-current' : ''}`} />
                        有用
                      </button>
                      <button
                        onClick={() => toggleThumbs(msg.id, 'thumbsDown')}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-all ${
                          fb.thumbsDown
                            ? 'bg-state-warning/10 text-state-warning border border-state-warning/30'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
                        }`}
                        title="回答无帮助"
                      >
                        <ThumbsDown className={`w-3.5 h-3.5 ${fb.thumbsDown ? 'fill-current' : ''}`} />
                        无用
                      </button>
                      <div className="w-px h-4 bg-border mx-0.5" />
                      <button
                        onClick={() => copyMessage(msg)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs text-muted-foreground hover:bg-muted hover:text-primary transition-all"
                        title="复制全文"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        复制
                      </button>
                      <button
                        onClick={() => quoteMessage(msg)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs text-muted-foreground hover:bg-muted hover:text-primary transition-all"
                        title="引用并追问"
                      >
                        <Quote className="w-3.5 h-3.5" />
                        引用
                      </button>
                      <button
                        onClick={() => regenerateMessage(msg.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs text-muted-foreground hover:bg-muted hover:text-primary transition-all"
                        title="重新生成"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        重生成
                      </button>

                      <div className="ml-auto relative">
                        <button
                          onClick={() => setMoreOpen(moreOpen === msg.id ? null : msg.id)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-all ${
                            moreOpen === msg.id
                              ? 'bg-muted text-foreground border border-border'
                              : 'text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
                          }`}
                          title="更多操作"
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </button>
                        {moreOpen === msg.id && (
                          <>
                            <div
                              className="fixed inset-0 z-40"
                              onClick={() => setMoreOpen(null)}
                            />
                            <div
                              className="absolute right-0 top-full mt-1.5 z-50 w-40 rounded-lg border border-border bg-card shadow-2xl py-1 overflow-hidden"
                              style={{ animation: 'page-enter 0.18s cubic-bezier(0.16,1,0.3,1)' }}
                            >
                              {[
                                { icon: Pin, label: '置顶这条消息', tip: 'success' },
                                { icon: Share2, label: '分享到工单', tip: 'info' },
                                { icon: Link2, label: '关联知识卡', tip: 'info' },
                                { icon: Download, label: '导出为 Markdown', tip: 'success' },
                                { icon: Trash2, label: '删除此消息', tip: 'warn', danger: true },
                              ].map((it) => {
                                const Icon = it.icon;
                                return (
                                  <button
                                    key={it.label}
                                    onClick={() => {
                                      if (it.label.includes('删除')) {
                                        deleteMessage(msg.id);
                                      } else {
                                        push(`${it.label}（演示动作）`, it.tip as any);
                                        setMoreOpen(null);
                                      }
                                    }}
                                    className={`w-full inline-flex items-center gap-2 px-3 py-2 text-xs transition-colors ${
                                      it.danger
                                        ? 'text-state-error hover:bg-state-error/10'
                                        : 'text-foreground hover:bg-muted'
                                    }`}
                                  >
                                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                                    {it.label}
                                  </button>
                                );
                              })}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                  {isStreaming && (
                    <div className="mt-3 pt-3 border-t border-border flex items-center gap-2 text-xs text-muted-foreground">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                      正在检索法规库并生成回答…
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Input Area */}
        <div className="px-5 py-4 border-t border-border bg-card/50">
          <div className="flex items-end gap-2 p-2 rounded-xl border border-border bg-input focus-within:border-primary transition-all">
            <button
              onClick={() => push('请选择要上传的参考文件（PDF / DOCX / 图片）', 'info')}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="上传附件"
            >
              <Upload className="w-4 h-4" />
            </button>
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                // 自动调整高度
                const el = e.currentTarget;
                el.style.height = 'auto';
                el.style.height = Math.min(el.scrollHeight, 180) + 'px';
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              rows={1}
              placeholder="请输入您的问题……（Enter 发送，Shift+Enter 换行）"
              className="flex-1 bg-transparent resize-none text-sm text-foreground placeholder:text-muted-foreground outline-none py-2"
              style={{ maxHeight: 180 }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!inputValue.trim() || !!streamingMsgId}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex-shrink-0"
            >
              {streamingMsgId ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  生成中
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  发送
                </>
              )}
            </button>
          </div>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-muted-foreground">
              AI生成内容仅供参考，请以正式法规与指挥命令为准。
            </p>
            <p className="text-xs text-muted-foreground font-mono">
              {inputValue.length} / 2000
            </p>
          </div>
        </div>
      </section>

      {/* Right Knowledge Panel */}
      <aside className="w-[280px] min-w-[280px] flex flex-col border-l border-border bg-card p-4 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">知识推荐</h2>
          <button
            onClick={() => push('知识面板：已按相关性排序 · 可手动刷新', 'info')}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
            title="更多操作 / 刷新推荐"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {KNOWLEDGE_CARDS.map((card) => {
            const Icon = KNOWLEDGE_ICONS[card.icon as keyof typeof KNOWLEDGE_ICONS] || FileText;
            return (
              <article
                key={card.id}
                className="panel p-4 hover:border-primary/40 hover:shadow-[0_0_0_1px_var(--zhfr-primary)_inset] transition-all cursor-pointer group"
                onClick={() => setKnowledgeDetail(card)}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      {card.type === 'regulation' ? '规范' : card.type === 'plan' ? '预案' : '案例'}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-3">
                  {card.summary}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {card.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-muted text-xs text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors cursor-default"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <div className="text-xs text-primary inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  查看全文 <ChevronRight className="w-3 h-3" />
                </div>
              </article>
            );
          })}
        </div>
      </aside>

      {/* ========== 知识详情弹窗 ========== */}
      {knowledgeDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={() => setKnowledgeDetail(null)}
        >
          <div
            className="rounded-xl border shadow-2xl flex flex-col"
            style={{
              width: 620,
              maxWidth: '90vw',
              maxHeight: '85vh',
              borderColor: 'var(--zhfr-border)',
              background: 'var(--zhfr-card)',
              animation: 'page-enter 0.3s cubic-bezier(0.16,1,0.3,1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
                  {React.createElement(
                    (KNOWLEDGE_ICONS[knowledgeDetail.icon as keyof typeof KNOWLEDGE_ICONS] ||
                      FileText) as any,
                    { className: 'w-5 h-5' }
                  )}
                </div>
                <div>
                  <h2 className="text-base font-semibold text-foreground">{knowledgeDetail.title}</h2>
                  <p className="text-xs text-muted-foreground">
                    {knowledgeDetail.type === 'regulation'
                      ? '规范条文'
                      : knowledgeDetail.type === 'plan'
                        ? '处置预案'
                        : '工程案例'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setKnowledgeDetail(null)}
                className="p-1.5 rounded-lg hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="p-3 rounded-lg bg-muted border border-border">
                <div className="text-xs text-muted-foreground mb-1">摘要</div>
                <div className="text-sm text-foreground leading-relaxed">
                  {knowledgeDetail.summary}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {knowledgeDetail.tags.map((t) => (
                  <button
                    key={t}
                    onClick={() => push(`按标签筛选知识：${t}`, 'info')}
                    className="px-2.5 py-1 rounded-md bg-primary/10 border border-primary/20 text-primary text-xs hover:bg-primary/20 transition-colors"
                  >
                    #{t}
                  </button>
                ))}
              </div>

              {(KNOWLEDGE_DETAIL[knowledgeDetail.id]?.chapters ?? []).map((ch, i) => (
                <section key={i}>
                  <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-[10px] font-mono">
                      {i + 1}
                    </span>
                    {ch.title}
                  </h3>
                  <div className="p-3.5 rounded-lg bg-card border border-border text-sm text-foreground leading-relaxed">
                    {ch.body}
                  </div>
                </section>
              ))}

              {/* 关联问答 / 追问建议 */}
              <section>
                <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  推荐追问
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    `请结合 ${knowledgeDetail.tags[0]} 给一份执行检查清单`,
                    `${knowledgeDetail.title} 常见的隐患与整改建议`,
                    `针对本区项目，${knowledgeDetail.title} 的审查要点`,
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        setKnowledgeDetail(null);
                        sendMessage(q);
                      }}
                      className="text-left px-3 py-2.5 rounded-lg bg-muted border border-border text-sm text-foreground hover:border-primary hover:text-primary hover:bg-primary/5 transition-all inline-flex items-center gap-2 group"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary flex-shrink-0" />
                      <span className="truncate">{q}</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-auto text-muted-foreground group-hover:text-primary" />
                    </button>
                  ))}
                </div>
              </section>

              {/* 关联知识 */}
              {(KNOWLEDGE_DETAIL[knowledgeDetail.id]?.related ?? []).length > 0 && (
                <section>
                  <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-2">
                    关联知识
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {KNOWLEDGE_DETAIL[knowledgeDetail.id].related.map((rid) => {
                      const r = KNOWLEDGE_CARDS.find((c) => c.id === rid);
                      if (!r) return null;
                      return (
                        <button
                          key={rid}
                          onClick={() => setKnowledgeDetail(r)}
                          className="text-left p-2.5 rounded-lg bg-card border border-border hover:border-primary transition-all"
                        >
                          <div className="text-xs font-semibold text-foreground truncate">
                            {r.title}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate mt-0.5">
                            {r.tags.join(' · ')}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            <div className="flex items-center gap-2 px-5 py-4 border-t border-border">
              <button
                onClick={() => {
                  sendMessage(
                    `请基于《${knowledgeDetail.title}》给我一份可直接在现场使用的检查清单。`
                  );
                  setKnowledgeDetail(null);
                }}
                className="flex-1 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:brightness-110 inline-flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                基于此知识继续问答
              </button>
              <button
                onClick={() => push(`${knowledgeDetail.title} 已添加下载队列（演示）`, 'success')}
                className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:border-primary hover:text-primary transition-all"
                title="下载 PDF"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => copyMessage({
                  id: knowledgeDetail.id,
                  role: 'assistant',
                  content: `${knowledgeDetail.title}\n${knowledgeDetail.summary}\n标签：${knowledgeDetail.tags.join(' / ')}`,
                })}
                className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:border-primary hover:text-primary transition-all"
                title="复制信息"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========== 新建对话弹窗 ========== */}
      {showNewConvModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' }}
          onClick={() => setShowNewConvModal(false)}
        >
          <div
            className="rounded-xl border shadow-2xl"
            style={{
              width: 400,
              maxWidth: '90vw',
              borderColor: 'var(--zhfr-border)',
              background: 'var(--zhfr-card)',
              animation: 'page-enter 0.25s cubic-bezier(0.16,1,0.3,1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h2 className="text-base font-semibold">新建对话</h2>
              <button
                onClick={() => setShowNewConvModal(false)}
                className="p-1.5 rounded-lg hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">对话标题（可留空）</label>
                <input
                  autoFocus
                  value={newConvTitle}
                  onChange={(e) => setNewConvTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && confirmNewConv()}
                  placeholder="例如：战时通风系统审查问题"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-input text-sm text-foreground placeholder:text-muted-foreground focus:border-primary outline-none transition-colors"
                />
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  留空时将使用"新对话 N"作为标题，可随时重命名。
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  '工程合规审查咨询',
                  '临战转换预案讨论',
                  '预警事件复盘分析',
                  '人员掩蔽时间测算',
                ].map((tpl) => (
                  <button
                    key={tpl}
                    onClick={() => setNewConvTitle(tpl)}
                    className="text-left px-2.5 py-2 rounded-lg bg-muted border border-border text-xs text-muted-foreground hover:border-primary hover:text-primary transition-all truncate"
                  >
                    {tpl}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border">
              <button
                onClick={() => setShowNewConvModal(false)}
                className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:border-primary hover:text-primary transition-all"
              >
                取消
              </button>
              <button
                onClick={confirmNewConv}
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:brightness-110 inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                创建
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** React.createElement helper reference to avoid TS6133 if JSX transform not configured */
import React from 'react';

