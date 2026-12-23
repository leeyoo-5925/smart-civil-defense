// ============================================================
// 全局导航分组 → 路由映射
// 当前阶段仅交付驾驶舱大屏；其余页面在后续迭代补充
// ============================================================

export interface NavItem {
  path: string;
  label: string;
}

export interface NavGroup {
  key: string;
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    key: 'dashboard',
    label: '驾驶舱',
    items: [{ path: '/dashboard', label: '驾驶舱大屏' }],
  },
];
