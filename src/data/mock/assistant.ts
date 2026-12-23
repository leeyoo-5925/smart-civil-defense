// ============================================================
// AI智能助手页 Mock 数据
// ============================================================

export interface Conversation {
  id: string;
  label: string;
  active?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  sender?: string;
  time?: string;
  content: string;
  list?: string[];
  citation?: string;
  actions?: { thumbsUp?: boolean; thumbsDown?: boolean };
}

export interface KnowledgeCard {
  id: string;
  type: 'regulation' | 'plan' | 'case';
  icon: string;
  title: string;
  summary: string;
  tags: string[];
}

export const CONVERSATIONS: Conversation[] = [
  { id: '1', label: '民防工程合规咨询', active: true },
  { id: '2', label: '临战转换问题咨询' },
  { id: '3', label: '预警处置流程咨询' },
  { id: '4', label: '通风系统防护要求' },
  { id: '5', label: '给排水隐蔽工程规范' },
];

export const QUICK_COMMANDS = [
  '临战转换项目',
  '未处置预警',
  '构件存放要求',
  '防护流程要点',
];

export const CHAT_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    role: 'assistant',
    sender: '民防AI助手',
    time: '09:42',
    content: '您好，我是民防AI助手。可为您解答人防工程规范、临战转换、预警处置等问题。',
  },
  {
    id: '2',
    role: 'user',
    content: '请问这条规范的具体要求是什么？',
  },
  {
    id: '3',
    role: 'assistant',
    sender: '民防AI助手',
    time: '09:43',
    content: '您好，根据民防相关规定：',
    list: [
      '掩蔽工程需按标准划分防护单元',
      '战时通风、给水排水系统需符合防护要求',
      '出入口、通风口应满足战时密闭与消波措施',
    ],
    citation: '《人民防空地下室设计规范》GB50038-2005 第3.2.1条',
    actions: { thumbsUp: true, thumbsDown: false },
  },
];

export const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  {
    id: 'k1',
    type: 'regulation',
    icon: 'file-text',
    title: '规范条文',
    summary: '人民防空地下室设计规范中关于防护单元划分、战时通风与给排水系统的核心条款。',
    tags: ['GB50038', '防护单元'],
  },
  {
    id: 'k2',
    type: 'plan',
    icon: 'clipboard-list',
    title: '处置预案',
    summary: '临战转换阶段工程口部封堵、设备启用与人员掩蔽的预案模板与检查清单。',
    tags: ['临战转换', '口部封堵'],
  },
  {
    id: 'k3',
    type: 'case',
    icon: 'map-pin',
    title: '工程案例',
    summary: '近期同类工程的合规审查实例、常见隐患与整改措施，辅助现场决策。',
    tags: ['审查实例', '隐患整改'],
  },
];
