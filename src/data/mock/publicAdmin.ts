// ============================================================
// 公众服务管理 Mock 数据（P-23）
// ============================================================

/** 避难场所信息 */
export interface ShelterEntry {
  id: string;
  name: string;
  type: 'community' | 'park' | 'school' | 'building';
  capacity: number;     // 可容纳人数
  area: string;         // 面积
  address: string;
  materials: number;    // 应急物资种类
  facilities: number;   // 设施数
  manager: string;
  phone: string;
  status: 'open' | 'maintenance' | 'closed';
  rating: number;       // 1-5 星
}

export const SHELTER_TYPE_LABELS: Record<string, string> = {
  community: '社区地下',
  park: '公园掩体',
  school: '学校地下',
  building: '办公楼地下',
};

export const SHELTER_TYPE_COLORS: Record<string, string> = {
  community: '#00d4ff',
  park: '#10b981',
  school: '#f59e0b',
  building: '#8b5cf6',
};

export const SHELTER_STATUS: Record<string, { label: string; cls: string }> = {
  open: { label: '开放', cls: 'pa-status open' },
  maintenance: { label: '维护中', cls: 'pa-status maintenance' },
  closed: { label: '暂停', cls: 'pa-status closed' },
};

export const SHELTER_ENTRIES: ShelterEntry[] = [
  { id: 's1', name: '静安苑小区地下人防', type: 'community', capacity: 800, area: '1,200㎡', address: '锦江区沙河街道静安路88号', materials: 12, facilities: 18, manager: '王主任', phone: '138****1001', status: 'open', rating: 5 },
  { id: 's2', name: '沙河公园地下掩体', type: 'park', capacity: 1500, area: '2,500㎡', address: '锦江区沙河街道沙河公园地下', materials: 18, facilities: 24, manager: '李主任', phone: '138****1002', status: 'open', rating: 4 },
  { id: 's3', name: '区政府地下人防工程', type: 'building', capacity: 600, area: '950㎡', address: '锦江区锦官驿街10号', materials: 10, facilities: 15, manager: '赵主任', phone: '138****1003', status: 'open', rating: 4 },
  { id: 's4', name: '锦江文体中心地下', type: 'building', capacity: 1200, area: '1,800㎡', address: '锦江区天仙桥南路22号', materials: 16, facilities: 22, manager: '陈主任', phone: '138****1004', status: 'maintenance', rating: 4 },
  { id: 's5', name: '沙河小学地下人防', type: 'school', capacity: 900, area: '1,400㎡', address: '锦江区沙河街道沙河小学', materials: 11, facilities: 16, manager: '孙主任', phone: '138****1005', status: 'open', rating: 3 },
  { id: 's6', name: '静安苑 B 栋地下', type: 'community', capacity: 500, area: '800㎡', address: '锦江区沙河街道静安路88号B栋', materials: 8, facilities: 12, manager: '王主任', phone: '138****1001', status: 'open', rating: 4 },
  { id: 's7', name: '沙河街道办地下', type: 'building', capacity: 400, area: '600㎡', address: '锦江区沙河街道办事处地下', materials: 7, facilities: 10, manager: '周主任', phone: '138****1006', status: 'closed', rating: 3 },
  { id: 's8', name: '锦华路人防工程', type: 'community', capacity: 700, area: '1,100㎡', address: '锦江区沙河街道锦华路56号', materials: 10, facilities: 14, manager: '吴主任', phone: '138****1007', status: 'open', rating: 4 },
];

/** 疏散线路 */
export interface EvacRoute {
  id: string;
  name: string;
  from: string;   // 出发点
  to: string;     // 目的地避难场所
  distance: string;
  duration: string;  // 步行耗时
  population: number; // 覆盖人数
  sections: number;   // 检查点数
  status: 'active' | 'inactive' | 'draft';
}

export const ROUTE_STATUS: Record<string, { label: string; cls: string }> = {
  active: { label: '启用', cls: 'pa-status open' },
  inactive: { label: '停用', cls: 'pa-status closed' },
  draft: { label: '草稿', cls: 'pa-status maintenance' },
};

export const EVAC_ROUTES: EvacRoute[] = [
  { id: 'r1', name: '静安苑 → 静安苑地下人防', from: '静安苑小区主出入口', to: '静安苑小区地下人防', distance: '180 m', duration: '3 min', population: 1200, sections: 3, status: 'active' },
  { id: 'r2', name: '沙河公园东门 → 沙河公园掩体', from: '沙河公园东门', to: '沙河公园地下掩体', distance: '250 m', duration: '5 min', population: 2500, sections: 4, status: 'active' },
  { id: 'r3', name: '区政府广场 → 区政府地下', from: '区政府前广场', to: '区政府地下人防工程', distance: '100 m', duration: '2 min', population: 800, sections: 2, status: 'active' },
  { id: 'r4', name: '锦江文体中心 → 文体中心地下', from: '锦江文体中心主入口', to: '锦江文体中心地下', distance: '120 m', duration: '2 min', population: 1500, sections: 3, status: 'draft' },
  { id: 'r5', name: '沙河小学 → 沙河小学地下', from: '沙河小学教学楼前', to: '沙河小学地下人防', distance: '80 m', duration: '1 min', population: 900, sections: 2, status: 'active' },
  { id: 'r6', name: '锦华路口 → 锦华路人防', from: '锦华路与静安路交叉口', to: '锦华路人防工程', distance: '220 m', duration: '4 min', population: 1100, sections: 3, status: 'inactive' },
];

/** 科普文章 */
export interface KnowArticle {
  id: string;
  title: string;
  category: 'alert' | 'shelter' | 'escape' | 'medical' | 'legal';
  author: string;
  views: number;
  publishDate: string;
  status: 'published' | 'pending' | 'rejected';
  excerpt: string;
}

export const KNOW_CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
  alert: { label: '警报识别', color: '#ef4444' },
  shelter: { label: '避难常识', color: '#10b981' },
  escape: { label: '疏散要领', color: '#00d4ff' },
  medical: { label: '急救知识', color: '#f59e0b' },
  legal: { label: '法规政策', color: '#8b5cf6' },
};

export const ARTICLE_STATUS: Record<string, { label: string; cls: string }> = {
  published: { label: '已发布', cls: 'pa-status open' },
  pending: { label: '待审核', cls: 'pa-status maintenance' },
  rejected: { label: '已退回', cls: 'pa-status closed' },
};

export const KNOW_ARTICLES: KnowArticle[] = [
  { id: 'k1', title: '防空警报信号的三种识别方法', category: 'alert', author: '人防宣教处', views: 12480, publishDate: '2026-08-20', status: 'published', excerpt: '预先警报、空袭警报、解除警报的响法含义及应对动作...' },
  { id: 'k2', title: '紧急避难"三要三不要"原则', category: 'shelter', author: '人防宣教处', views: 8920, publishDate: '2026-08-15', status: 'published', excerpt: '要服从指挥、要携带应急包、要快速行动...' },
  { id: 'k3', title: '家庭应急物资清单（建议版）', category: 'shelter', author: '后勤保障处', views: 15620, publishDate: '2026-08-10', status: 'published', excerpt: '水、食物、药品、照明、通讯、保暖等八大类30项必备...' },
  { id: 'k4', title: '火灾环境下的疏散逃生技巧', category: 'escape', author: '消防支队', views: 6780, publishDate: '2026-08-25', status: 'pending', excerpt: '低姿匍匐、湿毛巾掩口鼻、安全出口选择...' },
  { id: 'k5', title: '心脏骤停 CPR 操作指南', category: 'medical', author: '急救中心', views: 4350, publishDate: '2026-08-28', status: 'pending', excerpt: '判断意识、呼救、胸外按压、人工呼吸四步...' },
  { id: 'k6', title: '人民防空法核心条款解读', category: 'legal', author: '法规处', views: 2180, publishDate: '2026-08-05', status: 'published', excerpt: '公民权利义务、工程保护、法律责任等重点条款...' },
  { id: 'k7', title: '地震次生灾害防空洞使用', category: 'shelter', author: '人防宣教处', views: 3280, publishDate: '2026-09-01', status: 'rejected', excerpt: '退回原因：需补充震后余震应对章节' },
];
