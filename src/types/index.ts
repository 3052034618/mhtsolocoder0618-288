export interface User {
  id: string;
  phone?: string;
  email?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SocialAccount {
  platform: 'wechat' | 'linkedin' | 'github' | 'twitter' | 'weibo';
  username: string;
  url?: string;
}

export interface ColorScheme {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string;
}

export interface CardTemplate {
  id: string;
  name: string;
  description: string;
  layout: 'classic' | 'modern' | 'minimal' | 'creative';
  thumbnail: string;
}

export interface BusinessCard {
  id: string;
  userId: string;
  name: string;
  title: string;
  company: string;
  industry?: string;
  phone?: string;
  email?: string;
  address?: string;
  website?: string;
  socialAccounts: SocialAccount[];
  templateId: string;
  colorScheme: ColorScheme;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContactNotes {
  meetingContext?: string;
  conversation?: string;
  customNotes?: string;
}

export interface Contact {
  id: string;
  ownerId: string;
  cardId: string;
  cardVersion: number;
  notes: ContactNotes;
  tags: string[];
  importance: 'high' | 'normal' | 'low';
  lastContactedAt?: string;
  addedAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  isSystem: boolean;
}

export interface ReminderSettings {
  enabled: boolean;
  daysThreshold: number;
  onlyImportant: boolean;
}

export interface Notification {
  id: string;
  type: 'contact_added' | 'card_updated' | 'reminder';
  fromUserId?: string;
  toUserId: string;
  relatedCardId?: string;
  read: boolean;
  createdAt: string;
}

export interface PhoneContact {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  company?: string;
  isMatched: boolean;
  matchedContactId?: string;
}

export type PageType = 
  | 'login'
  | 'card-create'
  | 'card-edit'
  | 'card-mine'
  | 'card-view'
  | 'contacts'
  | 'contact-detail'
  | 'contact-edit'
  | 'reminders'
  | 'import'
  | 'scan';

export interface AppState {
  user: User | null;
  myCard: BusinessCard | null;
  contacts: Contact[];
  cards: Record<string, BusinessCard>;
  tags: Tag[];
  notifications: Notification[];
  reminderSettings: ReminderSettings;
  loading: boolean;
  error: string | null;
}
