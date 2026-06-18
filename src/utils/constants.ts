import type { CardTemplate, ColorScheme, Tag } from '@/types';

export const COLOR_SCHEMES: ColorScheme[] = [
  {
    primary: '#1E3A5F',
    secondary: '#2D5A8A',
    background: '#FAF9F6',
    text: '#2D3748',
    accent: '#FF6B6B',
  },
  {
    primary: '#2C3E50',
    secondary: '#34495E',
    background: '#F5F5F0',
    text: '#1A1A2E',
    accent: '#E74C3C',
  },
  {
    primary: '#1ABC9C',
    secondary: '#16A085',
    background: '#F8F9FA',
    text: '#2C3E50',
    accent: '#F39C12',
  },
  {
    primary: '#9B59B6',
    secondary: '#8E44AD',
    background: '#FDFEFF',
    text: '#2D3436',
    accent: '#00B894',
  },
  {
    primary: '#E67E22',
    secondary: '#D35400',
    background: '#FFFBF5',
    text: '#2C3E50',
    accent: '#27AE60',
  },
  {
    primary: '#34495E',
    secondary: '#2C3E50',
    background: '#FFFFFF',
    text: '#2D3436',
    accent: '#E74C3C',
  },
];

export const CARD_TEMPLATES: CardTemplate[] = [
  {
    id: 'classic',
    name: '经典商务',
    description: '传统稳重的商务风格，适合金融、法律等传统行业',
    layout: 'classic',
    thumbnail: '',
  },
  {
    id: 'modern',
    name: '现代简约',
    description: '简洁明快的现代设计，突出个人品牌',
    layout: 'modern',
    thumbnail: '',
  },
  {
    id: 'minimal',
    name: '极简主义',
    description: '大量留白，核心信息一目了然',
    layout: 'minimal',
    thumbnail: '',
  },
  {
    id: 'creative',
    name: '创意设计',
    description: '独特的视觉设计，适合创意、设计行业',
    layout: 'creative',
    thumbnail: '',
  },
];

export const DEFAULT_TAGS: Tag[] = [
  { id: 'tag-1', name: '投资人', color: '#9B59B6', isSystem: true },
  { id: 'tag-2', name: '潜在客户', color: '#E74C3C', isSystem: true },
  { id: 'tag-3', name: '媒体', color: '#3498DB', isSystem: true },
  { id: 'tag-4', name: '合作伙伴', color: '#27AE60', isSystem: true },
  { id: 'tag-5', name: '同行', color: '#F39C12', isSystem: true },
  { id: 'tag-6', name: '求职者', color: '#1ABC9C', isSystem: true },
];

export const INDUSTRIES = [
  '互联网/科技',
  '金融投资',
  '教育培训',
  '医疗健康',
  '文化传媒',
  '房地产',
  '制造业',
  '零售消费',
  '法律咨询',
  '政府机构',
  '其他',
];

export const SOCIAL_PLATFORMS = [
  { value: 'wechat', label: '微信', icon: 'MessageCircle' },
  { value: 'linkedin', label: 'LinkedIn', icon: 'Briefcase' },
  { value: 'github', label: 'GitHub', icon: 'Github' },
  { value: 'twitter', label: 'Twitter', icon: 'Twitter' },
  { value: 'weibo', label: '微博', icon: 'AtSign' },
] as const;

export const BASE_URL = 'https://bizcard.example.com';
