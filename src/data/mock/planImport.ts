// ============================================================
// 预案导入与解析页 Mock 数据（P-13）
// ============================================================

/** 文件状态 */
export type FileStatus = 'pending' | 'parsing' | 'preview' | 'imported' | 'failed';

/** 上传文件记录 */
export interface ImportFile {
  id: string;
  name: string;
  format: 'Word' | 'PDF' | 'OFD';
  size: string;
  uploadTime: string;
  status: FileStatus;
  /** 解析进度（0-100），仅 parsing 状态有效 */
  progress?: number;
  /** 解析质量评分（0-100），仅 imported/preview 状态有效 */
  score?: number;
  /** 失败原因 */
  failReason?: string;
  /** 解析出的章节数 */
  chapters?: number;
}

/** 已上传文件列表 */
export const IMPORT_FILES: ImportFile[] = [
  { id: 'f1', name: '锦江区人民防空应急预案.docx', format: 'Word', size: '2.4 MB', uploadTime: '09:12', status: 'imported', score: 95, chapters: 8 },
  { id: 'f2', name: '沙河街道社区疏散预案.pdf', format: 'PDF', size: '5.1 MB', uploadTime: '09:25', status: 'imported', score: 88, chapters: 6 },
  { id: 'f3', name: '人防工程平战转换方案.ofd', format: 'OFD', size: '3.2 MB', uploadTime: '09:31', status: 'preview', score: 92, chapters: 5 },
  { id: 'f4', name: '2026年度防空袭预案（修订稿）.docx', format: 'Word', size: '4.8 MB', uploadTime: '09:40', status: 'parsing', progress: 65 },
  { id: 'f5', name: '应急疏散演练方案.pdf', format: 'PDF', size: '1.6 MB', uploadTime: '09:45', status: 'pending' },
  { id: 'f6', name: '损坏_文件损坏测试.pdf', format: 'PDF', size: '0.8 MB', uploadTime: '09:28', status: 'failed', failReason: '文件已加密，无法解析' },
];

/** 解析阶段定义 */
export interface ParseStage {
  key: string;
  label: string;
  desc: string;
}

export const PARSE_STAGES: ParseStage[] = [
  { key: 'upload', label: '文件上传', desc: '文件校验与上传至服务器' },
  { key: 'format', label: '格式解析', desc: '提取文本内容与结构信息' },
  { key: 'nlp', label: '大模型章节抽取', desc: 'NLP 识别章节/条款/职责段落' },
];

/** 解析预览 · 章节树节点 */
export interface ChapterNode {
  id: string;
  title: string;
  level: number;
  /** 原文片段（摘要） */
  snippet: string;
  /** 识别置信度 */
  confidence: number;
  /** 是否需人工修订 */
  needFix?: boolean;
  children?: ChapterNode[];
}

/** 当前预览文件的章节树（模拟 NLP 解析结果） */
export const CHAPTER_TREE: ChapterNode[] = [
  {
    id: 'ch1',
    title: '一、总则',
    level: 1,
    snippet: '为提高本区人民防空能力，最大限度保护人民群众生命财产安全…',
    confidence: 96,
    children: [
      { id: 'ch1-1', title: '1.1 编制依据', level: 2, snippet: '依据《中华人民共和国人民防空法》及上级预案…', confidence: 98 },
      { id: 'ch1-2', title: '1.2 适用范围', level: 2, snippet: '本预案适用于锦江区行政区域内的人防应急行动…', confidence: 94 },
    ],
  },
  {
    id: 'ch2',
    title: '二、组织指挥体系',
    level: 1,
    snippet: '成立区人防指挥部，下设疏散引导组、抢险抢修组、医疗救护组…',
    confidence: 89,
    needFix: true,
    children: [
      { id: 'ch2-1', title: '2.1 指挥部组成', level: 2, snippet: '总指挥由区长担任，副总指挥由分管副区长担任…', confidence: 91 },
      { id: 'ch2-2', title: '2.2 工作组职责', level: 2, snippet: '疏散引导组负责组织居民按预定路线撤离…', confidence: 85, needFix: true },
    ],
  },
  {
    id: 'ch3',
    title: '三、疏散方案',
    level: 1,
    snippet: '预警发出后，按就近、快速、安全原则组织疏散…',
    confidence: 93,
    children: [
      { id: 'ch3-1', title: '3.1 疏散路线', level: 2, snippet: '一号路线：经沙河街→静安苑小区人防工程…', confidence: 95 },
      { id: 'ch3-2', title: '3.2 安置点分配', level: 2, snippet: '静安苑小区可安置 800 人，分配 A/B 两个安置区…', confidence: 90 },
    ],
  },
  {
    id: 'ch4',
    title: '四、保障措施',
    level: 1,
    snippet: '通信保障、物资保障、交通运输保障、医疗保障…',
    confidence: 87,
    needFix: true,
  },
];

/** 原文段落（与章节树对照） */
export interface OriginalParagraph {
  id: string;
  page: number;
  text: string;
  /** 关联的章节 ID */
  chapterId?: string;
}

export const ORIGINAL_PARAGRAPHS: OriginalParagraph[] = [
  { id: 'p1', page: 1, text: '锦江区人民防空应急预案\n\n一、总则\n\n1.1 编制依据\n依据《中华人民共和国人民防空法》《国家人民防空应急预案》及上级有关规定，结合本区实际，制定本预案。', chapterId: 'ch1-1' },
  { id: 'p2', page: 1, text: '1.2 适用范围\n本预案适用于锦江区行政区域内战时防空和平时应急处置中的人员疏散、掩蔽、救援等行动。', chapterId: 'ch1-2' },
  { id: 'p3', page: 2, text: '二、组织指挥体系\n\n2.1 指挥部组成\n成立区人防指挥部，总指挥由区长担任，副总指挥由分管副区长担任，成员由各街道办事处、相关部门主要负责人组成。', chapterId: 'ch2-1' },
  { id: 'p4', page: 3, text: '2.2 工作组职责\n疏散引导组：负责组织居民按预定路线撤离至指定人防工程。\n抢险抢修组：负责工程设施抢修与恢复。\n医疗救护组：负责伤员救治与卫生防疫。', chapterId: 'ch2-2' },
  { id: 'p5', page: 4, text: '三、疏散方案\n\n3.1 疏散路线\n预警发出后，按照就近、快速、安全的原则组织疏散。一号路线：经沙河街→静安苑小区人防工程（容量 1200 人）。', chapterId: 'ch3-1' },
  { id: 'p6', page: 5, text: '3.2 安置点分配\n静安苑小区人防工程可安置 800 人，分配 A/B 两个安置区，每个安置区 400 人，配有基本生活物资。', chapterId: 'ch3-2' },
  { id: 'p7', page: 6, text: '四、保障措施\n通信保障：启用专用通信频段与备用通信手段。\n物资保障：预储应急物资，定期检查更新。\n交通运输保障：征用社会车辆协助疏散运输。\n医疗保障：派出医疗队随行保障。', chapterId: 'ch4' },
];
