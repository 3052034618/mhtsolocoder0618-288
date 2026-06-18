import type {
  User,
  BusinessCard,
  Contact,
  Tag,
  Notification,
  ReminderSettings,
  PhoneContact,
} from '@/types';

export enum StorageKeys {
  CURRENT_USER = 'bizcard_current_user',
  USERS = 'bizcard_users',
  CARDS = 'bizcard_cards',
  CONTACTS = 'bizcard_contacts',
  TAGS = 'bizcard_tags',
  NOTIFICATIONS = 'bizcard_notifications',
  REMINDER_SETTINGS = 'bizcard_reminder_settings',
  PHONE_CONTACTS = 'bizcard_phone_contacts',
  INITIALIZED = 'bizcard_initialized',
}

export const storage = {
  get<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Storage set error:', error);
    }
  },

  remove(key: string): void {
    localStorage.removeItem(key);
  },

  clear(): void {
    Object.values(StorageKeys).forEach((key) => {
      localStorage.removeItem(key);
    });
  },
};

export const userStorage = {
  getAll(): Record<string, User> {
    return storage.get<Record<string, User>>(StorageKeys.USERS, {});
  },

  getById(id: string): User | null {
    const users = this.getAll();
    return users[id] || null;
  },

  getByEmail(email: string): User | null {
    const users = this.getAll();
    return Object.values<User>(users).find((u) => u.email === email) || null;
  },

  getByPhone(phone: string): User | null {
    const users = this.getAll();
    return Object.values<User>(users).find((u) => u.phone === phone) || null;
  },

  save(user: User): void {
    const users = this.getAll();
    users[user.id] = user;
    storage.set(StorageKeys.USERS, users);
  },

  getCurrent(): User | null {
    const userId = storage.get<string | null>(StorageKeys.CURRENT_USER, null);
    if (!userId) return null;
    return this.getById(userId);
  },

  setCurrent(userId: string | null): void {
    storage.set(StorageKeys.CURRENT_USER, userId);
  },
};

export const cardStorage = {
  getAll(): Record<string, BusinessCard> {
    return storage.get<Record<string, BusinessCard>>(StorageKeys.CARDS, {});
  },

  getById(id: string): BusinessCard | null {
    const cards = this.getAll();
    return cards[id] || null;
  },

  getByUserId(userId: string): BusinessCard | null {
    const cards = this.getAll();
    return Object.values<BusinessCard>(cards).find((c) => c.userId === userId) || null;
  },

  save(card: BusinessCard): void {
    const cards = this.getAll();
    cards[card.id] = card;
    storage.set(StorageKeys.CARDS, cards);
  },
};

export const contactStorage = {
  getAll(): Record<string, Contact> {
    return storage.get<Record<string, Contact>>(StorageKeys.CONTACTS, {});
  },

  getByOwner(ownerId: string): Contact[] {
    const contacts = this.getAll();
    return Object.values<Contact>(contacts).filter((c) => c.ownerId === ownerId);
  },

  getById(id: string): Contact | null {
    const contacts = this.getAll();
    return contacts[id] || null;
  },

  getByCardId(ownerId: string, cardId: string): Contact | null {
    const contacts = this.getByOwner(ownerId);
    return contacts.find((c) => c.cardId === cardId) || null;
  },

  save(contact: Contact): void {
    const contacts = this.getAll();
    contacts[contact.id] = contact;
    storage.set(StorageKeys.CONTACTS, contacts);
  },

  delete(id: string): void {
    const contacts = this.getAll();
    delete contacts[id];
    storage.set(StorageKeys.CONTACTS, contacts);
  },

  updateCardVersion(cardId: string, newVersion: number): void {
    const contacts = this.getAll();
    Object.values<Contact>(contacts).forEach((contact) => {
      if (contact.cardId === cardId && contact.cardVersion < newVersion) {
        contact.cardVersion = newVersion;
        contact.updatedAt = new Date().toISOString();
        contacts[contact.id] = contact;
      }
    });
    storage.set(StorageKeys.CONTACTS, contacts);
  },
};

export const tagStorage = {
  getAll(): Tag[] {
    return storage.get<Tag[]>(StorageKeys.TAGS, []);
  },

  save(tags: Tag[]): void {
    storage.set(StorageKeys.TAGS, tags);
  },

  add(tag: Tag): void {
    const tags = this.getAll();
    tags.push(tag);
    this.save(tags);
  },

  remove(id: string): void {
    const tags = this.getAll().filter((t) => t.id !== id);
    this.save(tags);
  },
};

export const notificationStorage = {
  getAll(): Notification[] {
    return storage.get<Notification[]>(StorageKeys.NOTIFICATIONS, []);
  },

  getByUser(userId: string): Notification[] {
    return this.getAll().filter((n) => n.toUserId === userId);
  },

  save(notification: Notification): void {
    const notifications = this.getAll();
    notifications.push(notification);
    storage.set(StorageKeys.NOTIFICATIONS, notifications);
  },

  markAsRead(notificationId: string): void {
    const notifications = this.getAll();
    const notification = notifications.find((n) => n.id === notificationId);
    if (notification) {
      notification.read = true;
      storage.set(StorageKeys.NOTIFICATIONS, notifications);
    }
  },

  markAllAsRead(userId: string): void {
    const notifications = this.getAll();
    notifications.forEach((n) => {
      if (n.toUserId === userId) {
        n.read = true;
      }
    });
    storage.set(StorageKeys.NOTIFICATIONS, notifications);
  },
};

export const reminderSettingsStorage = {
  get(userId: string): ReminderSettings {
    const allSettings = storage.get<Record<string, ReminderSettings>>(
      StorageKeys.REMINDER_SETTINGS,
      {}
    );
    return (
      allSettings[userId] || {
        enabled: true,
        daysThreshold: 30,
        onlyImportant: false,
      }
    );
  },

  save(userId: string, settings: ReminderSettings): void {
    const allSettings = storage.get<Record<string, ReminderSettings>>(
      StorageKeys.REMINDER_SETTINGS,
      {}
    );
    allSettings[userId] = settings;
    storage.set(StorageKeys.REMINDER_SETTINGS, allSettings);
  },
};

export const phoneContactStorage = {
  getAll(): PhoneContact[] {
    return storage.get<PhoneContact[]>(StorageKeys.PHONE_CONTACTS, []);
  },

  save(contacts: PhoneContact[]): void {
    storage.set(StorageKeys.PHONE_CONTACTS, contacts);
  },
};

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
