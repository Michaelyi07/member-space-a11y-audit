// All data is fictional test data generated for the UAT mock workbench.
// Amounts are stored in integer cents (分) per platform conventions.

export const PAGE_LIST = [
  { path: '/login', name: '登录' },
  { path: '/members', name: '会员列表' },
  { path: '/member-360', name: '会员 360' },
  { path: '/sop-exec', name: 'SOP 执行页' },
  { path: '/opportunity-kanban', name: '商机看板' },
  { path: '/bd-funnel', name: '招商漏斗' },
  { path: '/quotation', name: '报价单' },
  { path: '/room-status', name: '房态' },
  { path: '/dashboard', name: '驾驶舱' },
  { path: '/knowledge-qa', name: '知识问答' },
  { path: '/review-queue', name: '复核队列' },
  { path: '/settings', name: '设置' },
  { path: '/messages', name: '消息中心' },
  { path: '/tasks', name: '任务中心' },
  { path: '/resources', name: '资源库' },
] as const;

export function fen(n: number): string {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  return `${sign}¥${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

export interface Member {
  id: string; name: string; org: string; level: string; phone: string; joined: string; balance: number;
}

export const MEMBERS: Member[] = [
  { id: 'M-0001', name: '测试会员甲', org: '示例科技（虚构）', level: '铂金', phone: '13800000001', joined: '2026-01-12', balance: 1280045 },
  { id: 'M-0002', name: '测试会员乙', org: '示例制造（虚构）', level: '黄金', phone: '13800000002', joined: '2026-02-03', balance: 640050 },
  { id: 'M-0003', name: '测试会员丙', org: '示例商贸（虚构）', level: '白银', phone: '13800000003', joined: '2026-03-21', balance: 198000 },
  { id: 'M-0004', name: '测试会员丁', org: '示例物流（虚构）', level: '铂金', phone: '13800000004', joined: '2026-04-15', balance: 990000 },
  { id: 'M-0005', name: '测试会员戊', org: '示例能源（虚构）', level: '黄金', phone: '13800000005', joined: '2026-05-08', balance: 352100 },
  { id: 'M-0006', name: '测试会员己', org: '示例文创（虚构）', level: '白银', phone: '13800000006', joined: '2026-06-30', balance: 87500 },
  { id: 'M-0007', name: '测试会员庚', org: '示例农业（虚构）', level: '黄金', phone: '13800000007', joined: '2026-07-19', balance: 410230 },
  { id: 'M-0008', name: '测试会员辛', org: '示例医疗（虚构）', level: '铂金', phone: '13800000008', joined: '2026-08-11', balance: 1500000 },
];

export const MEMBER_360 = {
  member: MEMBERS[0],
  touchpoints: [
    { date: '2026-11-02', type: '到场拜访', note: '洽谈二期入驻' },
    { date: '2026-10-18', type: '电话回访', note: '会议室月租续订' },
    { date: '2026-09-27', type: '活动参与', note: '产业对接沙龙' },
  ],
  assets: [
    { name: 'A座 12F-03 工位包', until: '2027-01-31' },
    { name: '路演厅 月度权益', until: '2026-12-31' },
  ],
};

export const SOP_STEPS = [
  { id: 'S1', title: '会员入驻资料核验', done: true },
  { id: 'S2', title: '场地与工位分配', done: true },
  { id: 'S3', title: '系统账号开通', done: false },
  { id: 'S4', title: '首次回访排期', done: false },
];

export interface Opportunity { id: string; title: string; org: string; stage: string; amount: number }

export const STAGES = ['线索', '初步接触', '方案报价', '商务谈判', '签约'] as const;

export const OPPORTUNITIES: Opportunity[] = [
  { id: 'O-101', title: '园区入驻意向', org: '示例芯片（虚构）', stage: '线索', amount: 4800000 },
  { id: 'O-102', title: '整层租赁意向', org: '示例软件（虚构）', stage: '初步接触', amount: 12000000 },
  { id: 'O-103', title: '联合办公续约', org: '示例设计（虚构）', stage: '方案报价', amount: 3600000 },
  { id: 'O-104', title: '会籍升级', org: '示例生物（虚构）', stage: '商务谈判', amount: 950000 },
  { id: 'O-105', title: '活动场地包年', org: '示例咨询（虚构）', stage: '签约', amount: 2200000 },
  { id: 'O-106', title: '路演厅长期合作', org: '示例传媒（虚构）', stage: '线索', amount: 1800000 },
];

export const FUNNEL = [
  { stage: '线索触达', count: 86, conv: 100 },
  { stage: '有效沟通', count: 52, conv: 60 },
  { stage: '到场考察', count: 31, conv: 36 },
  { stage: '方案报价', count: 18, conv: 21 },
  { stage: '签约入驻', count: 9, conv: 10 },
];

export const QUOTATION_ITEMS = [
  { name: '独立办公室 A-1203（月）', qty: 6, unit: 880000 },
  { name: '会议室时数包（20 小时）', qty: 2, unit: 60000 },
  { name: '企业会籍年费', qty: 1, unit: 1980000 },
  { name: '活动场地首月优惠', qty: 1, unit: -30000 },
];

export interface Room { id: string; type: string; status: string; tenant: string }

export const ROOMS: Room[] = [
  ...Array.from({ length: 6 }, (_, i) => ({ id: `A-1${i + 1}0`, type: '独立办公室', status: '在租', tenant: MEMBERS[i].org })),
  { id: 'A-201', type: '会议室', status: '空闲', tenant: '—' },
  { id: 'A-202', type: '会议室', status: '在租', tenant: MEMBERS[1].org },
  { id: 'A-203', type: '路演厅', status: '预留', tenant: MEMBERS[3].org },
  { id: 'B-101', type: '开放工位', status: '在租', tenant: MEMBERS[5].org },
  { id: 'B-102', type: '开放工位', status: '空闲', tenant: '—' },
  { id: 'B-103', type: '开放工位', status: '维修', tenant: '—' },
];

export const MONTHLY = [
  { label: '7月', income: 8200000, newMembers: 5 },
  { label: '8月', income: 8650000, newMembers: 7 },
  { label: '9月', income: 9100000, newMembers: 6 },
  { label: '10月', income: 8840000, newMembers: 4 },
  { label: '11月', income: 9520000, newMembers: 8 },
  { label: '12月', income: 9980000, newMembers: 6 },
];

export const KB_QA = [
  { q: '会籍等级如何升降级？', a: '虚构规则示例：年度消费满 20 万自动升黄金，连续两次季度考核不达标降级。' },
  { q: '会议室如何预订？', a: '虚构规则示例：工作台「房态」页选择空闲房间提交预订，审批通过后生效。' },
  { q: '发票开具周期？', a: '虚构规则示例：每月 5 个工作日内完成上月费用发票开具。' },
];

export const REVIEW_ITEMS = [
  { id: 'R-501', title: '会员入驻资料复核', owner: '测试复核员一', risk: '低' },
  { id: 'R-502', title: '大额退款申请复核', owner: '测试复核员二', risk: '高' },
  { id: 'R-503', title: '商机金额变更复核', owner: '测试复核员三', risk: '中' },
];

export const MESSAGES = [
  { id: 'N1', title: '会员甲提交了会议室预订申请', time: '2026-12-03 09:12' },
  { id: 'N2', title: '商机 O-102 进入商务谈判阶段', time: '2026-12-02 16:40' },
  { id: 'N3', title: 'SOP「会员入驻资料核验」待执行', time: '2026-12-02 10:05' },
  { id: 'N4', title: '月度驾驶舱报告已生成', time: '2026-12-01 08:30' },
];

export const TASKS = [
  { id: 'T1', title: '跟进示例芯片入驻意向', due: '2026-12-05', done: false },
  { id: 'T2', title: '准备路演厅物料', due: '2026-12-08', done: false },
  { id: 'T3', title: '复核本月招商漏斗数据', due: '2026-12-10', done: true },
];

export const RESOURCES = [
  { id: 'RS1', title: '产业对接手册（示例）', tag: '文档' },
  { id: 'RS2', title: '场地合作政策摘要', tag: '文档' },
  { id: 'RS3', title: '供应商白名单（虚构）', tag: '表格' },
];
