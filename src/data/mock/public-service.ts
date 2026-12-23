// ============================================================
// 公众便民服务 · mock 数据
//  避难场所查询 / 人防知识科普
// ============================================================
import { wgs84ToGcj02 } from '@/utils/coord';

/* ---------------- 避难场所 ---------------- */

export type ShelterStatus = 'open' | 'busy' | 'maintain';

export interface Shelter {
  id: string;
  name: string;
  type: string;        // 小区/学校/公共/写字楼等
  address: string;
  lat: number;
  lng: number;
  capacity: string;    // 容纳人数
  distance: number;    // 距中心距离(km)
  status: ShelterStatus;
  tag: string;         // 便民标注（如 24h开放）
  level: string;       // 人防工程等级（附建式/单建式 + 防核武器等级）
  openTime: string;    // 便民开放时间
  intro: string;       // 人防工程简介
  facilities: string[]; // 配套功能
}

export const SHELTER_STATUS: Record<ShelterStatus, { text: string; color: string }> = {
  open: { text: '开放', color: '#10b981' },
  busy: { text: '拥挤', color: '#f59e0b' },
  maintain: { text: '维护中', color: '#7d8ba1' },
};

export const SHELTERS: Shelter[] = [
  {
    id: 'S-001', name: '锦东庭园人防地下室', type: '居住区', address: '锦江区东大街营康路 128 号',
    lat: 30.658, lng: 104.098, capacity: '1,500人', distance: 0.4, status: 'open', tag: '24h开放',
    level: '核6B级·附建式人员掩蔽', openTime: '全天开放',
    intro: '锦东庭园地下一层设置了全街道规模最大的人员掩蔽区，平时作为地下车库与纳凉空间开放，战时应转换为应急掩蔽场所，掩蔽人员达 1500 人。',
    facilities: ['滤毒通风', '独立供电', '应急供水', '男女卫生间', '无障碍通道'],
  },
  {
    id: 'S-002', name: '万科·金域蓝湾人防', type: '居住区', address: '锦江区水碾河路 38 号',
    lat: 30.655, lng: 104.108, capacity: '1,200人', distance: 0.6, status: 'open', tag: '可掩蔽',
    level: '核6级·附建式人员掩蔽', openTime: '6:00-22:00',
    intro: '金域蓝湾地下一、二层人防区域与住宅楼贯通，设有双扇防护密闭门，是小区居民就近掩蔽的首选场所，周边道路两侧设有人防疏散指示牌。',
    facilities: ['防护密闭门', '滤毒通风', '应急照明', '茶水供应', '母婴区'],
  },
  {
    id: 'S-003', name: '沙河国际中心人防', type: '公共设施', address: '锦江区沙河大道 88 号',
    lat: 30.654, lng: 104.098, capacity: '1,600人', distance: 0.3, status: 'busy', tag: '高峰期',
    level: '核5级·单建式公共掩蔽', openTime: '9:00-18:00',
    intro: '沙河国际中心地下三层为单建式公共人防工程，是商圈与地铁周边人流的主要疏散阵地，分区配置医疗救护与物资储备功能，高峰期需配合指挥分流。',
    facilities: ['医疗救护', '物资储备', '滤毒通风', '备用发电', '指挥通信'],
  },
  {
    id: 'S-004', name: '塔子山·壹号院人防', type: '居住区', address: '锦江区塔子山北路 66 号',
    lat: 30.649, lng: 104.115, capacity: '800人', distance: 1.5, status: 'open', tag: '兼停车',
    level: '核6B级·附建式人员掩蔽', openTime: '全天开放',
    intro: '壹号院人防功能以停车为主、掩蔽为辅，平时提供社区停车位，战时应转换为人员临时集结与掩蔽点，配备机械排烟与应急出入通道。',
    facilities: ['机械排烟', '应急疏散梯', '供水点', '卫生设施'],
  },
  {
    id: 'S-005', name: '五冶大厦应急避难所', type: '公共设施', address: '锦江区牛市口五冶路 12 号',
    lat: 30.657, lng: 104.090, capacity: '1,400人', distance: 1.1, status: 'open', tag: '指挥型',
    level: '核6级·单建式指挥通信', openTime: '全天开放',
    intro: '五冶大厦地下设街道级指挥通信人防工程，兼容应急避难功能，配备卫星通信与指挥终端，可在重大灾害时临时作为片区指挥机动平台。',
    facilities: ['指挥通信', '卫星终端', '滤毒通风', '大型储水', '应急电力'],
  },
  {
    id: 'S-006', name: '沙河社区卫生中心人防', type: '医疗', address: '锦江区沙河东一街 21 号',
    lat: 30.653, lng: 104.106, capacity: '500人', distance: 0.5, status: 'open', tag: '医疗救护',
    level: '核6级·医疗救护工程', openTime: '8:00-20:00',
    intro: '依托社区卫生服务中心建立转化型医疗救护工程，可快速转为伤员分类救治、临时观测与物资转储场地，是区域内移动医疗支援的重要支撑。',
    facilities: ['手术准备间', '无菌更衣', '供氧管路', '药物储藏', '洁净通风'],
  },
  {
    id: 'S-007', name: '塔子山·江悦府人防', type: '居住区', address: '锦江区江滨路 100 号',
    lat: 30.655, lng: 104.114, capacity: '1,300人', distance: 1.2, status: 'maintain', tag: '设备检修',
    level: '核6级·附建式人员掩蔽', openTime: '暂停开放（检修中）',
    intro: '江悦府人防正在进行滤毒通风与防护门例行检修，检修期间不对外开放使用，恢复开放后将通过指示牌与平台公告同步，请周知。',
    facilities: ['滤毒通风（检修中）', '防护密闭门', '应急供水', '卫生设施'],
  },
  {
    id: 'S-008', name: '交大·智慧国际中心人防', type: '公共设施', address: '锦江区交大路 5 号',
    lat: 30.667, lng: 104.095, capacity: '1,100人', distance: 1.6, status: 'open', tag: '智慧指挥',
    level: '核5级·单建式人员掩蔽', openTime: '9:00-22:00',
    intro: '智慧国际中心为市区示范性智慧人防工程，部署了高度监测与智能照明系统，战时可联动周边区域统一调度掩蔽人群，兼具指挥与人员掩蔽双功能。',
    facilities: ['智能监测', '滤毒通风', '应急照明', '广播调度', '停车转换'],
  },
  {
    id: 'S-009', name: '沙河科技大厦人防', type: '办公', address: '锦江区科技路 301 号',
    lat: 30.656, lng: 104.104, capacity: '1,000人', distance: 0.4, status: 'open', tag: '物资储备',
    level: '核6级·物资储备工程', openTime: '8:30-19:00',
    intro: '科技大厦地下为片区物资储备型人防工程，平时承担应急物资周转仓储，战时应转换为饮用水、干粮与医疗物资的集中储备发放点。',
    facilities: ['物资仓储', '冷链区', '滤毒通风', '装卸平台', '监控安防'],
  },
  {
    id: 'S-010', name: '龙湖·沙河锦城人防', type: '居住区', address: '锦江区锦华路 77 号',
    lat: 30.650, lng: 104.111, capacity: '1,300人', distance: 1.0, status: 'busy', tag: '商圈覆盖',
    level: '核6级·附建式人员掩蔽', openTime: '6:00-23:00',
    intro: '沙河锦城商业裙楼地下人防覆盖周边商圈与公交枢纽，高峰期容纳量大，平日人流密集，建议错峰进入，方便快速掩蔽与商业应急疏散。',
    facilities: ['滤毒通风', '应急供电', '商业共用通道', '卫生设施'],
  },
];

/** 一键导航链接（唤起高德地图 App / 网页导航；高德使用 GCJ-02 坐标） */
export const genNavUrl = (s: Shelter, mode: 'drive' | 'walk' = 'walk'): string => {
  const [lat, lng] = wgs84ToGcj02(s.lat, s.lng);
  return `https://uri.amap.com/navigation?to=${lng.toFixed(6)},${lat.toFixed(6)},${encodeURIComponent(s.name)}&mode=${mode}&coordinate=gaode`;
};

/** "我的位置"（以沙河街道中心作模拟定位点） */
export const MY_POSITION: { lat: number; lng: number; name: string } = {
  lat: 30.655, lng: 104.102, name: '我的位置（沙河街道中心）',
};

export const SHELTER_CENTER: [number, number] = [30.655, 104.102];

/* ---------------- 疏散仿真 · 居住点 / 商业点 ---------------- */

export type OriginType = 'residential' | 'commercial';

export interface OriginPoint {
  id: string;
  name: string;
  type: OriginType;
  lat: number;
  lng: number;
  population: number; // 常住/在岗人口（人）
}

export const ORIGIN_TYPE_META: Record<OriginType, { label: string; color: string }> = {
  residential: { label: '居住点', color: '#00d4ff' },
  commercial: { label: '商业点', color: '#f59e0b' },
};

export const ORIGIN_POINTS: OriginPoint[] = [
  { id: 'R-01', name: '锦东庭园小区', type: 'residential', lat: 30.6578, lng: 104.0965, population: 600 },
  { id: 'R-02', name: '万科·金域蓝湾', type: 'residential', lat: 30.6546, lng: 104.1065, population: 740 },
  { id: 'R-03', name: '塔子山·壹号院', type: 'residential', lat: 30.6485, lng: 104.1135, population: 460 },
  { id: 'R-04', name: '塔子山·江悦府', type: 'residential', lat: 30.6558, lng: 104.1122, population: 410 },
  { id: 'R-05', name: '龙湖·沙河锦城', type: 'residential', lat: 30.6512, lng: 104.1128, population: 620 },
  { id: 'R-06', name: '双桥子社区', type: 'residential', lat: 30.6595, lng: 104.0928, population: 380 },
  { id: 'R-07', name: '万年场社区', type: 'residential', lat: 30.6628, lng: 104.1055, population: 540 },
  { id: 'R-08', name: '水碾河路北社区', type: 'residential', lat: 30.6608, lng: 104.1018, population: 420 },
  { id: 'R-09', name: '沙河源小区', type: 'residential', lat: 30.6496, lng: 104.1015, population: 500 },
  { id: 'R-10', name: '东大路东段社区', type: 'residential', lat: 30.6568, lng: 104.1062, population: 320 },
  { id: 'C-01', name: '沙河国际中心商圈', type: 'commercial', lat: 30.6538, lng: 104.0965, population: 500 },
  { id: 'C-02', name: '五冶大厦商务楼宇', type: 'commercial', lat: 30.6562, lng: 104.0892, population: 280 },
  { id: 'C-03', name: '沙河科技大厦', type: 'commercial', lat: 30.6552, lng: 104.1035, population: 250 },
  { id: 'C-04', name: '交大·智慧国际中心', type: 'commercial', lat: 30.6662, lng: 104.0942, population: 320 },
  { id: 'C-05', name: '万象城商圈', type: 'commercial', lat: 30.6522, lng: 104.1088, population: 700 },
  { id: 'C-06', name: '东郊记忆文创商圈', type: 'commercial', lat: 30.6652, lng: 104.1108, population: 340 },
];

/* ---------------- 人防知识科普 ---------------- */

export type KnowCategory = '防空警报' | '人防常识' | '应急避险' | '民防装备';

export interface KnowArticle {
  id: string;
  title: string;
  category: KnowCategory;
  brief: string;
  updatedAt: string;
  read: number;       // 阅读量(次)
  points: string[];   // 核心要点
}

export const KNOW_CATEGORIES: Array<'全部' | KnowCategory> = [
  '全部', '防空警报', '人防常识', '应急避险', '民防装备',
];

export const CATEGORY_COLOR: Record<KnowCategory, string> = {
  防空警报: '#ef4444',
  人防常识: '#10b981',
  应急避险: '#f59e0b',
  民防装备: '#00d4ff',
};

export const KNOWLEDGE_ARTICLES: KnowArticle[] = [
  {
    id: 'K-01', title: '防空警报信号三分钟听懂', category: '防空警报', updatedAt: '2026-08-28',
    read: 2841, brief: '预先警报、空袭警报、解除警报的识别方法，以及不同的应对动作。',
    points: ['鸣 36 秒停 24 秒、反复 3 遍为预先警报，应尽快进入掩蔽/人防工程', '鸣 6 秒停 6 秒、反复 15 遍为空袭警报，就近隐蔽、切断电源燃气', '连续鸣 3 分钟为解除警报，方可有序返回地面'],
  },
  {
    id: 'K-02', title: '什么是人防工程？百姓身边的地下堡垒', category: '人防常识', updatedAt: '2026-08-26',
    read: 1907, brief: '人防工程是平时服务、急时应急、战时防空的地下建筑，走进你身边的防灾空间。',
    points: ['分为人员掩蔽、医疗救护、物资储备、指挥通信等类型', '平时作车位、地下商业、纳凉使用，战时应快速转换', '设有防护密闭门、滤毒通风、独立水电等系统'],
  },
  {
    id: 'K-03', title: '空袭来临如何做到 3 分钟避险', category: '应急避险', updatedAt: '2026-08-22',
    read: 3420, brief: '从听到警报到达安全掩蔽位置，掌握最实用的应急避险流程。',
    points: ['放下手头事务，关闭火源燃气，切断电源', '携带应急包（证件、饮水、药品、照明）就近疏散', '避开门窗、电梯与高层，沿疏散指示进入人防工程'],
  },
  {
    id: 'K-04', title: '应急包要装什么？一张清单告诉你', category: '应急避险', updatedAt: '2026-08-18',
    read: 2568, brief: '家庭应急包必备物资清单，装好它关键时刻能救命。',
    points: ['证件类：身份证、户口本复印件、重要票据', '生活类：饮用水、压缩食品、照明、充电宝', '医护类：常用药、绷带、酒精棉片、口罩'],
  },
  {
    id: 'K-05', title: '防护密闭门到底有多重要', category: '民防装备', updatedAt: '2026-08-15',
    read: 988, brief: '防护密闭门是人防工程的“第一道防线”，一起了解它的作用。',
    points: ['阻止冲击波、毒剂与放射性沾染进入工程', '与密闭阀、滤毒通风系统协同构成防护体系', '日常由专业维保定期检修，确保战时可靠'],
  },
  {
    id: 'K-06', title: '滤毒通风：工程内部的“空气守卫”', category: '人防常识', updatedAt: '2026-08-12',
    read: 1320, brief: '在外部空气被污染时，滤毒通风系统如何保障掩蔽人员的空气安全。',
    points: ['分为清洁、滤毒、隔绝三种通风工况', '滤毒工况下经滤毒罐净化外界含毒空气进入', '隔绝通风用于极端封闭，依赖内部储氧'],
  },
  {
    id: 'K-07', title: '遇到地震等灾害怎么办', category: '应急避险', updatedAt: '2026-08-08',
    read: 4107, brief: '除空袭外，人防设施也能在平时灾害中发挥应急避险作用。',
    points: ['地震时先伏地、遮挡、抓牢，震后再撤离', '留意小区内人防工程的开放公告与指引', '听从社区与民防部门统一组织转移'],
  },
  {
    id: 'K-08', title: '人防警报器的区别：电动与电声', category: '民防装备', updatedAt: '2026-08-05',
    read: 756, brief: '城市上空两种主要警报器的原理与覆盖特点。',
    points: ['电动警报器依靠电机转动喇叭发声，声级高', '电声警报器可播放多种信号，便于统一调度', '覆盖盲区会由社区移动警报补点'],
  },
];