import type {
  User,
  BusinessCard,
  Contact,
  PhoneContact,
  Notification,
} from '@/types';
import { generateId } from './storage';
import { COLOR_SCHEMES } from './constants';

const mockUsers: User[] = [
  {
    id: 'user-1',
    email: 'zhangwei@example.com',
    phone: '13800138001',
    avatar: '',
    createdAt: '2024-01-15T10:00:00.000Z',
    updatedAt: '2024-01-15T10:00:00.000Z',
  },
  {
    id: 'user-2',
    email: 'liming@example.com',
    phone: '13800138002',
    avatar: '',
    createdAt: '2024-02-20T14:30:00.000Z',
    updatedAt: '2024-02-20T14:30:00.000Z',
  },
  {
    id: 'user-3',
    email: 'wangfang@example.com',
    phone: '13800138003',
    avatar: '',
    createdAt: '2024-03-10T09:15:00.000Z',
    updatedAt: '2024-03-10T09:15:00.000Z',
  },
  {
    id: 'user-4',
    email: 'chenjie@example.com',
    phone: '13800138004',
    avatar: '',
    createdAt: '2024-04-05T16:45:00.000Z',
    updatedAt: '2024-04-05T16:45:00.000Z',
  },
  {
    id: 'user-5',
    email: 'liuhong@example.com',
    phone: '13800138005',
    avatar: '',
    createdAt: '2024-05-12T11:20:00.000Z',
    updatedAt: '2024-05-12T11:20:00.000Z',
  },
  {
    id: 'user-6',
    email: 'zhaoyan@example.com',
    phone: '13800138006',
    avatar: '',
    createdAt: '2024-06-01T08:00:00.000Z',
    updatedAt: '2024-06-01T08:00:00.000Z',
  },
  {
    id: 'user-7',
    email: 'sunqiang@example.com',
    phone: '13800138007',
    avatar: '',
    createdAt: '2024-06-15T13:30:00.000Z',
    updatedAt: '2024-06-15T13:30:00.000Z',
  },
  {
    id: 'user-8',
    email: 'zhoumei@example.com',
    phone: '13800138008',
    avatar: '',
    createdAt: '2024-07-20T10:10:00.000Z',
    updatedAt: '2024-07-20T10:10:00.000Z',
  },
];

const mockCards: BusinessCard[] = [
  {
    id: 'card-1',
    userId: 'user-1',
    name: '张伟',
    title: '高级产品经理',
    company: '字节跳动',
    industry: '互联网/科技',
    phone: '13800138001',
    email: 'zhangwei@example.com',
    address: '北京市海淀区知春路',
    website: 'https://zhangwei.design',
    socialAccounts: [
      { platform: 'wechat', username: 'zhangwei_design', url: '' },
      { platform: 'linkedin', username: 'zhangwei', url: 'https://linkedin.com/in/zhangwei' },
    ],
    templateId: 'modern',
    colorScheme: COLOR_SCHEMES[0],
    version: 1,
    createdAt: '2024-01-15T10:00:00.000Z',
    updatedAt: '2024-01-15T10:00:00.000Z',
  },
  {
    id: 'card-2',
    userId: 'user-2',
    name: '李明',
    title: '合伙人',
    company: '红杉资本',
    industry: '金融投资',
    phone: '13800138002',
    email: 'liming@sequoia.com',
    address: '上海市浦东新区陆家嘴',
    website: 'https://sequoia.com',
    socialAccounts: [
      { platform: 'wechat', username: 'liming_vc', url: '' },
      { platform: 'linkedin', username: 'liming', url: 'https://linkedin.com/in/liming' },
    ],
    templateId: 'classic',
    colorScheme: COLOR_SCHEMES[1],
    version: 2,
    createdAt: '2024-02-20T14:30:00.000Z',
    updatedAt: '2024-08-10T09:00:00.000Z',
  },
  {
    id: 'card-3',
    userId: 'user-3',
    name: '王芳',
    title: '市场总监',
    company: '阿里巴巴',
    industry: '互联网/科技',
    phone: '13800138003',
    email: 'wangfang@alibaba.com',
    address: '杭州市余杭区文一西路',
    website: 'https://alibaba.com',
    socialAccounts: [
      { platform: 'wechat', username: 'wangfang_mkt', url: '' },
      { platform: 'weibo', username: '王芳Alibaba', url: 'https://weibo.com/wangfang' },
    ],
    templateId: 'modern',
    colorScheme: COLOR_SCHEMES[2],
    version: 1,
    createdAt: '2024-03-10T09:15:00.000Z',
    updatedAt: '2024-03-10T09:15:00.000Z',
  },
  {
    id: 'card-4',
    userId: 'user-4',
    name: '陈杰',
    title: '技术VP',
    company: '美团',
    industry: '互联网/科技',
    phone: '13800138004',
    email: 'chenjie@meituan.com',
    address: '北京市朝阳区望京',
    website: 'https://meituan.com',
    socialAccounts: [
      { platform: 'github', username: 'chenjie', url: 'https://github.com/chenjie' },
      { platform: 'twitter', username: 'chenjie_dev', url: 'https://twitter.com/chenjie_dev' },
    ],
    templateId: 'minimal',
    colorScheme: COLOR_SCHEMES[3],
    version: 1,
    createdAt: '2024-04-05T16:45:00.000Z',
    updatedAt: '2024-04-05T16:45:00.000Z',
  },
  {
    id: 'card-5',
    userId: 'user-5',
    name: '刘红',
    title: '主编',
    company: '36氪',
    industry: '文化传媒',
    phone: '13800138005',
    email: 'liuhong@36kr.com',
    address: '北京市朝阳区东三环',
    website: 'https://36kr.com',
    socialAccounts: [
      { platform: 'wechat', username: 'liuhong_media', url: '' },
      { platform: 'weibo', username: '刘红36氪', url: 'https://weibo.com/liuhong' },
    ],
    templateId: 'creative',
    colorScheme: COLOR_SCHEMES[4],
    version: 1,
    createdAt: '2024-05-12T11:20:00.000Z',
    updatedAt: '2024-05-12T11:20:00.000Z',
  },
  {
    id: 'card-6',
    userId: 'user-6',
    name: '赵燕',
    title: '创始人CEO',
    company: '创新科技',
    industry: '互联网/科技',
    phone: '13800138006',
    email: 'zhaoyan@chuangxin.com',
    address: '深圳市南山区科技园',
    website: 'https://chuangxin.com',
    socialAccounts: [
      { platform: 'wechat', username: 'zhaoyan_ceo', url: '' },
      { platform: 'linkedin', username: 'zhaoyan', url: 'https://linkedin.com/in/zhaoyan' },
    ],
    templateId: 'modern',
    colorScheme: COLOR_SCHEMES[5],
    version: 1,
    createdAt: '2024-06-01T08:00:00.000Z',
    updatedAt: '2024-06-01T08:00:00.000Z',
  },
  {
    id: 'card-7',
    userId: 'user-7',
    name: '孙强',
    title: '销售总监',
    company: '华为',
    industry: '制造业',
    phone: '13800138007',
    email: 'sunqiang@huawei.com',
    address: '深圳市龙岗区坂田',
    website: 'https://huawei.com',
    socialAccounts: [
      { platform: 'wechat', username: 'sunqiang_hw', url: '' },
    ],
    templateId: 'classic',
    colorScheme: COLOR_SCHEMES[0],
    version: 1,
    createdAt: '2024-06-15T13:30:00.000Z',
    updatedAt: '2024-06-15T13:30:00.000Z',
  },
  {
    id: 'card-8',
    userId: 'user-8',
    name: '周梅',
    title: '投资经理',
    company: '真格基金',
    industry: '金融投资',
    phone: '13800138008',
    email: 'zhoumei@zhenfund.com',
    address: '北京市海淀区中关村',
    website: 'https://zhenfund.com',
    socialAccounts: [
      { platform: 'wechat', username: 'zhoumei_invest', url: '' },
      { platform: 'linkedin', username: 'zhoumei', url: 'https://linkedin.com/in/zhoumei' },
    ],
    templateId: 'modern',
    colorScheme: COLOR_SCHEMES[2],
    version: 1,
    createdAt: '2024-07-20T10:10:00.000Z',
    updatedAt: '2024-07-20T10:10:00.000Z',
  },
];

function generateMockContacts(ownerId: string): Contact[] {
  const now = new Date();
  const contacts: Contact[] = [];

  const contactData = [
    { cardId: 'card-2', tags: ['tag-1'], importance: 'high' as const, daysAgo: 5 },
    { cardId: 'card-3', tags: ['tag-3'], importance: 'normal' as const, daysAgo: 12 },
    { cardId: 'card-4', tags: ['tag-4', 'tag-5'], importance: 'high' as const, daysAgo: 25 },
    { cardId: 'card-5', tags: ['tag-3'], importance: 'normal' as const, daysAgo: 35 },
    { cardId: 'card-6', tags: ['tag-2', 'tag-4'], importance: 'high' as const, daysAgo: 45 },
    { cardId: 'card-7', tags: ['tag-2'], importance: 'normal' as const, daysAgo: 18 },
    { cardId: 'card-8', tags: ['tag-1'], importance: 'high' as const, daysAgo: 60 },
  ];

  const notesData: Record<string, { meetingContext: string; conversation: string }> = {
    'card-2': {
      meetingContext: '2024年8月15日 北京创投峰会',
      conversation: '聊了AIGC领域的投资机会，他对我们的SaaS产品很感兴趣，约了下周三喝咖啡深聊',
    },
    'card-3': {
      meetingContext: '2024年8月8日 阿里合作伙伴大会',
      conversation: '谈到双11的营销合作，她愿意帮我们对接天猫事业部的资源',
    },
    'card-4': {
      meetingContext: '2024年7月20日 美团技术开放日',
      conversation: '交流了微服务架构的最佳实践，他推荐了几本书让我看',
    },
    'card-5': {
      meetingContext: '2024年6月30日 36氪WISE大会',
      conversation: '她对我们的创业故事很感兴趣，说可以安排一次专访',
    },
    'card-6': {
      meetingContext: '2024年6月10日 深圳创业者晚宴',
      conversation: '她的公司正在找SaaS服务商，我们的产品正好匹配需求，下周发方案',
    },
    'card-7': {
      meetingContext: '2024年7月5日 华为生态大会',
      conversation: '他负责政企大客户销售，可以帮我们对接几个国企客户',
    },
    'card-8': {
      meetingContext: '2024年5月20日 真格基金Demo Day',
      conversation: '当时项目还在早期，她建议我们先验证PMF，现在可以再联系',
    },
  };

  contactData.forEach(({ cardId, tags, importance, daysAgo }) => {
    const addedAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    const lastContactedAt = new Date(addedAt.getTime() + Math.random() * 3 * 24 * 60 * 60 * 1000);
    const notes = notesData[cardId];

    contacts.push({
      id: generateId(),
      ownerId,
      cardId,
      cardVersion: cardId === 'card-2' ? 1 : 1,
      notes: notes || { meetingContext: '', conversation: '', customNotes: '' },
      tags,
      importance,
      lastContactedAt: lastContactedAt.toISOString(),
      addedAt: addedAt.toISOString(),
      updatedAt: addedAt.toISOString(),
    });
  });

  return contacts;
}

function generatePhoneContacts(): PhoneContact[] {
  const names = [
    '吴刚', '郑丽', '黄磊', '林静', '徐峰', '何婷', '高磊', '马丽',
    '罗阳', '梁娟', '宋涛', '唐敏', '韩冰', '冯雪', '董明', '萧然',
    '程浩', '曹颖', '袁野', '邓萍', '许阳', '傅蓉', '沈鹏', '曾华',
    '彭娟', '吕刚', '苏婷', '蒋磊', '蔡敏', '贾伟', '丁玲', '魏强',
    '薛梅', '叶青', '阎鑫', '余波', '潘艳', '杜军', '戴丽', '夏雨',
    '钟明', '田甜', '任帅', '姜华', '范冰', '方磊', '石婷', '姚远',
    '龙洋', '孔琳',
  ];

  const companies = [
    '腾讯科技', '百度', '京东', '小米', '字节跳动', '美团', '滴滴',
    '网易', '拼多多', '快手', 'B站', '知乎', '小红书', '蚂蚁集团',
    '阿里云', '华为', 'OPPO', 'vivo', '荣耀', '联想',
  ];

  return names.map((name, index) => {
    const phone = `139${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`;
    const email = `${name.toLowerCase().replace(/\s/g, '')}@example.com`;
    const company = companies[index % companies.length];
    const isMatched = index < 3;

    return {
      id: `phone-${index + 1}`,
      name,
      phone,
      email,
      company,
      isMatched,
      matchedContactId: isMatched ? `contact-${index + 1}` : undefined,
    };
  });
}

function generateNotifications(userId: string): Notification[] {
  const now = new Date();
  return [
    {
      id: generateId(),
      type: 'contact_added',
      fromUserId: 'user-2',
      toUserId: userId,
      relatedCardId: 'card-2',
      read: false,
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: generateId(),
      type: 'card_updated',
      fromUserId: 'user-2',
      toUserId: userId,
      relatedCardId: 'card-2',
      read: false,
      createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: generateId(),
      type: 'reminder',
      toUserId: userId,
      read: true,
      createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

import { storage, StorageKeys } from './storage';
import { tagStorage, notificationStorage, phoneContactStorage } from './storage';
import { DEFAULT_TAGS } from './constants';

export function initializeMockData(currentUserId: string): void {
  if (storage.get(StorageKeys.INITIALIZED, false)) {
    return;
  }

  const users: Record<string, User> = {};
  mockUsers.forEach((user) => {
    users[user.id] = user;
  });
  storage.set(StorageKeys.USERS, users);

  const cards: Record<string, BusinessCard> = {};
  mockCards.forEach((card) => {
    cards[card.id] = card;
  });
  storage.set(StorageKeys.CARDS, cards);

  const contacts = generateMockContacts(currentUserId);
  const contactsRecord: Record<string, Contact> = {};
  contacts.forEach((contact) => {
    contactsRecord[contact.id] = contact;
  });
  storage.set(StorageKeys.CONTACTS, contactsRecord);

  tagStorage.save(DEFAULT_TAGS);

  const notifications = generateNotifications(currentUserId);
  storage.set(StorageKeys.NOTIFICATIONS, notifications);

  const phoneContacts = generatePhoneContacts();
  phoneContactStorage.save(phoneContacts);

  storage.set(StorageKeys.INITIALIZED, true);
}

export { mockUsers, mockCards, generateMockContacts, generatePhoneContacts, generateNotifications };
