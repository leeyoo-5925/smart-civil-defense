// ============================================================
// 五大域新增页面配置（轻量概览页，对应功能清单 P-xx）
// ============================================================
import type { HopeKpi, HopeSection } from '@/components/ui/DomainPlaceholder';

export interface HopConfig {
  code: string;
  title: string;
  desc: string;
  kpis: HopeKpi[];
  sections: HopeSection[];
}

// —— 工程监管 ——
export const LEDGER_CONFIG: HopConfig = {
  code: 'P-03',
  title: '工程台账列表',
  desc: '工程全生命周期台账：总工程数 / 在用 / 在建 / 停用 / 红色工程数，支持搜索与状态筛选、新建工程。',
  kpis: [
    { label: '总工程数', value: '48', unit: '座' },
    { label: '在用', value: '29', unit: '座' },
    { label: '在建', value: '6', unit: '座' },
    { label: '红色工程', value: '3', unit: '座' },
  ],
  sections: [
    { title: '台账主表', desc: '名称/编号/类型/区域/生命周期状态/传感器在线数/健康指数/最近预警时间，分页展示。', tag: '核心' },
    { title: '工具栏', desc: '搜索（名称/编号）、生命周期 5 态筛选、4 类工程筛选、新建工程入口。' },
    { title: '顶部状态卡', desc: '总工程/在用/在建/停用/红色工程数，可点击下钻联动筛选。' },
    { title: '行交互', desc: '行点击进入工程档案详情；行内快捷菜单：查看监测、创建巡检。' },
  ],
};

export const RECTIFY_CONFIG: HopConfig = {
  code: 'P-11',
  title: '整改闭环管理',
  desc: '问题→整改单→派发→督办→验收→复验的闭环工作台，服务「整改任务闭环（FR-A-08）」。',
  kpis: [
    { label: '待整改', value: '7', unit: '单' },
    { label: '督办中', value: '2', unit: '单' },
    { label: '待验收', value: '4', unit: '单' },
    { label: '本月闭环率', value: '86', unit: '%' },
  ],
  sections: [
    { title: '整改单主表', desc: '整改单号/来源（巡检/预警/评估）/问题摘要/工程/负责人/期限/状态徽章/超期标记。', tag: '核心' },
    { title: '状态流转', desc: '待派发→整改中→督办→待验收→已闭环；所有流转记录操作人/时间/意见，形成整改档案。' },
    { title: '详情抽屉', desc: '问题描述（含照片）+ 处置记录 + 验收记录；验收人不可为整改负责人。' },
    { title: '来源接入', desc: '来自巡检异常、预警处置自动生成整改单，需人工派发。' },
  ],
};

// —— 预案管理 ——
export const PLAN_IMPORT_CONFIG: HopConfig = {
  code: 'P-13',
  title: '预案导入与解析',
  desc: '预案多格式（Word/PDF/OFD）上传与 NLP 解析：上传 → 大模型解析章节/条款 → 人工确认 → 入库。',
  kpis: [
    { label: '待解析', value: '2', unit: '份' },
    { label: '已入库', value: '35', unit: '份' },
    { label: '平均解析质量', value: '92', unit: '分' },
  ],
  sections: [
    { title: '上传区', desc: '拖拽/选择文件，大小与格式校验，失败原因提示。', tag: '入口' },
    { title: '解析进度', desc: '文件上传 → 格式解析 → 大模型章节抽取 三段进度（含耗时）。' },
    { title: '解析预览', desc: '结构化章节树与原文对照（左右分栏），条目可点击定位原文。' },
    { title: '人工修订', desc: '对识别错误的章节/职责段落可编辑，修订触发重新评分。' },
  ],
};

export const PLAN_SLICE_CONFIG: HopConfig = {
  code: 'P-14',
  title: '切片加工工作台',
  desc: '预案五要素切片：按触发条件/处置步骤/责任岗位/资源需求/时限要求自动切片 + 质检 + 人工修订。',
  kpis: [
    { label: '待切片', value: '12', unit: '份' },
    { label: '已切片', value: '23', unit: '份' },
    { label: '质检通过率', value: '94', unit: '%' },
  ],
  sections: [
    { title: '五要素切片', desc: '触发条件/处置步骤/责任岗位/资源需求/时限要求自动抽取，语义对齐。', tag: '核心' },
    { title: '质检', desc: '结构完整性/语义一致性评分，低于阈值标记需人工修订。' },
    { title: '修订', desc: '切片结果可编辑，修订后重新质检并更新版本。' },
    { title: '发布装载', desc: '质检通过后装载入四级体系，进入可被匹配命中的集合。' },
  ],
};

export const PLAN_ORG_CONFIG: HopConfig = {
  code: 'P-15',
  title: '预案体系组织',
  desc: '四级预案体系树（总体/专项/部门/现场）编排，节点挂载切片、层级管理与校验。',
  kpis: [
    { label: '应急预案', value: '48', unit: '份' },
    { label: '已挂载切片', value: '126', unit: '个' },
    { label: '体系层级', value: '4', unit: '级' },
  ],
  sections: [
    { title: '体系树', desc: '总体/专项/部门/现场四级预案树，节点计数，可折叠。', tag: '核心' },
    { title: '层级校验', desc: '拖拽调整层级，校验不得跨父级乱挂，非法挂载拦截并提示。' },
    { title: '节点挂载', desc: '预案切片挂载到对应节点，形成层层细化的执行体系。' },
  ],
};

export const PLAN_MATCH_CONFIG: HopConfig = {
  code: 'P-16',
  title: '预案匹配与命中详情',
  desc: '事件触发预案自动匹配（≤3s 三路召回），展示命中预案、匹配度、命中要素与执行建议。',
  kpis: [
    { label: '命中次数', value: '19', unit: '次' },
    { label: '平均命中', value: '2.8', unit: '秒' },
    { label: '平均匹配度', value: '91', unit: '%' },
  ],
  sections: [
    { title: '三路召回', desc: '事件要素 + 语义 + 关键词三路召回预案，聚合去重排序。', tag: '核心' },
    { title: '命中详情', desc: '命中的预案切片、匹配度、触发条件/责任岗位/时限要素高亮展示。' },
    { title: '执行链接', desc: '一键进入预案详情或直接调用处置流程（含倒计时引导）。' },
  ],
};

// —— 平战转换 ——
export const CONVERT_CONFIG: HopConfig = {
  code: 'P-17',
  title: '平战转换总览',
  desc: '平战转换聚合总览：专篇管理、项目台账、三阶段进度、逆转换入口，含「转入战时」主按钮。',
  kpis: [
    { label: '转换专篇', value: '6', unit: '个' },
    { label: '进行中项目', value: '12', unit: '项' },
    { label: '已恢复', value: '9', unit: '项' },
    { label: '当前状态', value: '平时' },
  ],
  sections: [
    { title: '转入战时', desc: '全局强确认按钮，触发三态联动与计时器。', tag: '核心' },
    { title: '专篇卡', desc: '各防护区转换专篇概览，点击进入专篇详情。' },
    { title: '项目进度', desc: '进行中的转换项目与三阶段进度，点击进入编排页。' },
    { title: '战后恢复', desc: '逆转换与恢复检查入口。' },
  ],
};

export const CONVERT_SPECIAL_CONFIG: HopConfig = {
  code: 'P-18',
  title: '转换专篇详情',
  desc: '单防护区转换专篇：转换目标、要素清单、责任分工、时限与资源需求。',
  kpis: [
    { label: '转换要素', value: '18', unit: '项' },
    { label: '责任岗位', value: '7', unit: '个' },
    { label: '预计耗时', value: '30', unit: 'min' },
  ],
  sections: [
    { title: '专篇要素', desc: '目标/任务清单/资源/时限按五类要素结构化呈现。', tag: '核心' },
    { title: '责任分工', desc: '岗位责任人、联系电话、执行状态逐项列明。' },
    { title: '生成台账', desc: '一键由专篇生成转换项目台账并进入编排。' },
  ],
};

export const CONVERT_LEDGER_CONFIG: HopConfig = {
  code: 'P-19',
  title: '转换项目台账',
  desc: '转换项目资产台账：构件盘点，转换批次、状态、负责人与截止跟踪。',
  kpis: [
    { label: '转换项目', value: '12', unit: '项' },
    { label: '构件清单', value: '320', unit: '项' },
    { label: '已盘点', value: '275', unit: '项' },
  ],
  sections: [
    { title: '项目台账', desc: '项目/构件/批次/状态/负责人/截止时间，多条件筛选。', tag: '核心' },
    { title: '构件盘点', desc: '防护单元、密闭门、滤毒设备等构件清点与状态登记。' },
    { title: '进入编排', desc: '清单齐备后进入三阶段编排与倒计时跟踪。' },
  ],
};

export const CONVERT_SCHEDULE_CONFIG: HopConfig = {
  code: 'P-20',
  title: '三阶段编排与进度',
  desc: '30/15/3 分钟三阶段转换倒计时编排：任务排程、进度跟踪、滞后预警。',
  kpis: [
    { label: '阶段一 · 30', value: '—', unit: 'min' },
    { label: '阶段二 · 15', value: '—', unit: 'min' },
    { label: '阶段三 · 3', value: '—', unit: 'min' },
    { label: '滞后预警', value: '0', unit: '项' },
  ],
  sections: [
    { title: '三阶段编排', desc: '30/15/3 分钟阶段任务自动排程与倒计时。', tag: '核心' },
    { title: '进度跟踪', desc: '各阶段完成度、剩余时间、责任岗位实时呈现。' },
    { title: '滞后预警', desc: '阶段超时自动预警并上报，可一键加派。' },
  ],
};

export const CONVERT_REVERSE_CONFIG: HopConfig = {
  code: 'P-21',
  title: '逆转换管理',
  desc: '战后逆转换：恢复检查、验收与回到平时态，保障从战时向平时的安全恢复。',
  kpis: [
    { label: '待恢复', value: '3', unit: '项' },
    { label: '恢复中', value: '5', unit: '项' },
    { label: '已完成验收', value: '9', unit: '项' },
  ],
  sections: [
    { title: '恢复检查', desc: '分类设备/设施恢复到位核查清单，逐项打勾留痕。', tag: '核心' },
    { title: '验收', desc: '验收人复核通过后记录，验收通过自动回到平时态。' },
    { title: '档案归档', desc: '逆转换全程操作人/时间/意见形成档案，留痕可溯。' },
  ],
};

// —— 公众服务 ——
export const PUBLIC_ADMIN_CONFIG: HopConfig = {
  code: 'P-24',
  title: '公众服务管理（政务侧）',
  desc: '公众服务内容与规则管理：避难场所正面清单、信息公开脱敏规则、公众号/渠道配置。',
  kpis: [
    { label: '避难场所', value: '52', unit: '个' },
    { label: '已发布文章', value: '38', unit: '篇' },
    { label: '脱敏规则', value: '12', unit: '条' },
  ],
  sections: [
    { title: '正面清单管理', desc: '可向公众公开的场所与信息清单维护。', tag: '核心' },
    { title: '信息脱敏', desc: '涉及内部信息按脱敏规则处理后再发布，合规展示。' },
    { title: '渠道配置', desc: '公众号/小程序等发布渠道与模板管理。' },
    { title: '公众端联动', desc: '同步到公众便民端，供市民查询与导航。' },
  ],
};

// —— 能力支撑（中台）——
export const ONTOLOGY_CONFIG: HopConfig = {
  code: 'P-22',
  title: '本体与知识管理',
  desc: '人防领域本体图谱与知识管理：实体/关系维护、语义链展示，支撑预案切片与智能检索。',
  kpis: [
    { label: '实体类型', value: '24', unit: '类' },
    { label: '关系', value: '186', unit: '条' },
    { label: '知识条目', value: '642', unit: '条' },
  ],
  sections: [
    { title: '本体图谱', desc: '人防工程/预案/要素/岗位等实体与关系可视化。', tag: '核心' },
    { title: '语义链', desc: '跨实体语义关联链展示，支撑预案命中与答疑。' },
    { title: '知识维护', desc: '实体/关系增删改与质量校验。' },
  ],
};

export const FUSE_CONFIG: HopConfig = {
  code: 'P-23',
  title: '态势融合工作台',
  desc: '多源数据态势融合：数据源接入、图层叠加、事件汇聚，为指挥大屏提供融合态势。',
  kpis: [
    { label: '数据源', value: '8', unit: '路' },
    { label: '汇聚事件', value: '126', unit: '条' },
    { label: '图层', value: '12', unit: '层' },
  ],
  sections: [
    { title: '数据源接入', desc: '各子系统/传感器数据源状态与接入管理。', tag: '核心' },
    { title: '图层叠加', desc: '工程/预警/资源等图层叠加与显隐控制。' },
    { title: '事件汇聚', desc: '多源事件去重汇聚，供指挥大屏汇总展演。' },
  ],
};