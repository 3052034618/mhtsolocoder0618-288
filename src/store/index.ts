import { create } from 'zustand';
import type {
  User,
  BusinessCard,
  Contact,
  Tag,
  Notification,
  ReminderSettings,
  ContactNotes,
  AppState,
} from '@/types';
import {
  userStorage,
  cardStorage,
  contactStorage,
  tagStorage,
  notificationStorage,
  reminderSettingsStorage,
  generateId,
} from '@/utils/storage';
import { BASE_URL } from '@/utils/constants';

interface AppActions {
  init: () => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  createCard: (card: Omit<BusinessCard, 'id' | 'userId' | 'version' | 'createdAt' | 'updatedAt'>) => void;
  updateCard: (card: Partial<BusinessCard>) => void;
  getCardWithVersionCheck: (cardId: string) => BusinessCard | null;
  addContact: (cardId: string, notes?: ContactNotes, tags?: string[]) => boolean;
  updateContact: (contactId: string, updates: Partial<Contact>) => void;
  deleteContact: (contactId: string) => void;
  markContacted: (contactId: string) => void;
  addTag: (name: string, color: string) => Tag;
  removeTag: (tagId: string) => void;
  updateReminderSettings: (settings: Partial<ReminderSettings>) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  getContactsNeedingFollowUp: () => Contact[];
  filterContacts: (filters: {
    search?: string;
    company?: string;
    industry?: string;
    tags?: string[];
  }) => Contact[];
  generateCardShareUrl: (cardId: string) => string;
  parseCardIdFromUrl: (url: string) => string | null;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

type AppStore = AppState & AppActions;

const getInitialState = (): AppState => ({
  user: null,
  myCard: null,
  contacts: [],
  cards: {},
  tags: [],
  notifications: [],
  reminderSettings: {
    enabled: true,
    daysThreshold: 30,
    onlyImportant: false,
  },
  loading: false,
  error: null,
});

export const useAppStore = create<AppStore>((set, get) => ({
  ...getInitialState(),

  init: () => {
    const user = userStorage.getCurrent();
    if (!user) return;

    const myCard = cardStorage.getByUserId(user.id);
    const contacts = contactStorage.getByOwner(user.id);
    const cards: Record<string, BusinessCard> = {};
    
    contacts.forEach((contact) => {
      const card = cardStorage.getById(contact.cardId);
      if (card) {
        if (card.version > contact.cardVersion) {
          contactStorage.updateCardVersion(contact.cardId, card.version);
          contact.cardVersion = card.version;
        }
        cards[card.id] = card;
      }
    });

    if (myCard) {
      cards[myCard.id] = myCard;
    }

    const tags = tagStorage.getAll();
    const notifications = notificationStorage.getByUser(user.id);
    const reminderSettings = reminderSettingsStorage.get(user.id);

    set({
      user,
      myCard,
      contacts,
      cards,
      tags,
      notifications,
      reminderSettings,
    });
  },

  login: async (email: string, password: string): Promise<boolean> => {
    set({ loading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    let user = userStorage.getByEmail(email);
    
    if (!user) {
      user = userStorage.getByPhone(email);
    }

    if (!user) {
      set({ loading: false, error: '用户不存在，请先注册' });
      return false;
    }

    userStorage.setCurrent(user.id);
    get().init();
    set({ loading: false });
    return true;
  },

  register: async (email: string, password: string, name: string): Promise<boolean> => {
    set({ loading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 800));

    const existingUser = userStorage.getByEmail(email);
    if (existingUser) {
      set({ loading: false, error: '该邮箱已被注册' });
      return false;
    }

    const now = new Date().toISOString();
    const newUser: User = {
      id: generateId(),
      email,
      createdAt: now,
      updatedAt: now,
    };

    userStorage.save(newUser);
    userStorage.setCurrent(newUser.id);
    get().init();
    set({ loading: false });
    return true;
  },

  logout: () => {
    userStorage.setCurrent(null);
    set(getInitialState());
  },

  createCard: (cardData) => {
    const { user } = get();
    if (!user) return;

    const now = new Date().toISOString();
    const newCard: BusinessCard = {
      ...cardData,
      id: generateId(),
      userId: user.id,
      version: 1,
      createdAt: now,
      updatedAt: now,
    };

    cardStorage.save(newCard);
    set((state) => ({
      myCard: newCard,
      cards: { ...state.cards, [newCard.id]: newCard },
    }));
  },

  updateCard: (updates) => {
    const { myCard } = get();
    if (!myCard) return;

    const now = new Date().toISOString();
    const updatedCard: BusinessCard = {
      ...myCard,
      ...updates,
      version: myCard.version + 1,
      updatedAt: now,
    };

    cardStorage.save(updatedCard);
    contactStorage.updateCardVersion(updatedCard.id, updatedCard.version);

    set((state) => ({
      myCard: updatedCard,
      cards: { ...state.cards, [updatedCard.id]: updatedCard },
    }));
  },

  getCardWithVersionCheck: (cardId: string): BusinessCard | null => {
    const { contacts, cards } = get();
    const contact = contacts.find((c) => c.cardId === cardId);
    const card = cardStorage.getById(cardId);

    if (!card) return cards[cardId] || null;

    if (contact && card.version > contact.cardVersion) {
      contactStorage.updateCardVersion(cardId, card.version);
      contact.cardVersion = card.version;
      contact.updatedAt = new Date().toISOString();
      contactStorage.save(contact);

      set((state) => ({
        contacts: state.contacts.map((c) =>
          c.id === contact.id ? contact : c
        ),
        cards: { ...state.cards, [cardId]: card },
      }));
    }

    return card;
  },

  addContact: (cardId, notes = {}, tags = []) => {
    const { user } = get();
    if (!user) return false;

    const existingContact = contactStorage.getByCardId(user.id, cardId);
    if (existingContact) {
      set({ error: '该联系人已在您的人脉库中' });
      return false;
    }

    const card = cardStorage.getById(cardId);
    if (!card) {
      set({ error: '名片不存在' });
      return false;
    }

    const now = new Date().toISOString();
    const newContact: Contact = {
      id: generateId(),
      ownerId: user.id,
      cardId,
      cardVersion: card.version,
      notes,
      tags,
      importance: 'normal',
      lastContactedAt: now,
      addedAt: now,
      updatedAt: now,
    };

    contactStorage.save(newContact);

    const notification: Notification = {
      id: generateId(),
      type: 'contact_added',
      fromUserId: user.id,
      toUserId: card.userId,
      relatedCardId: cardId,
      read: false,
      createdAt: now,
    };
    notificationStorage.save(notification);

    set((state) => ({
      contacts: [...state.contacts, newContact],
      cards: { ...state.cards, [cardId]: card },
    }));

    return true;
  },

  updateContact: (contactId, updates) => {
    const { contacts } = get();
    const contact = contacts.find((c) => c.id === contactId);
    if (!contact) return;

    const updatedContact: Contact = {
      ...contact,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    contactStorage.save(updatedContact);
    set((state) => ({
      contacts: state.contacts.map((c) =>
        c.id === contactId ? updatedContact : c
      ),
    }));
  },

  deleteContact: (contactId) => {
    contactStorage.delete(contactId);
    set((state) => ({
      contacts: state.contacts.filter((c) => c.id !== contactId),
    }));
  },

  markContacted: (contactId) => {
    get().updateContact(contactId, {
      lastContactedAt: new Date().toISOString(),
    });
  },

  addTag: (name, color) => {
    const { tags } = get();
    const newTag: Tag = {
      id: generateId(),
      name,
      color,
      isSystem: false,
    };
    tagStorage.add(newTag);
    set({ tags: [...tags, newTag] });
    return newTag;
  },

  removeTag: (tagId) => {
    tagStorage.remove(tagId);
    set((state) => ({
      tags: state.tags.filter((t) => t.id !== tagId),
    }));
  },

  updateReminderSettings: (settings) => {
    const { user, reminderSettings } = get();
    if (!user) return;

    const newSettings = { ...reminderSettings, ...settings };
    reminderSettingsStorage.save(user.id, newSettings);
    set({ reminderSettings: newSettings });
  },

  markNotificationRead: (notificationId) => {
    notificationStorage.markAsRead(notificationId);
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  },

  markAllNotificationsRead: () => {
    const { user } = get();
    if (!user) return;
    notificationStorage.markAllAsRead(user.id);
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  getContactsNeedingFollowUp: (): Contact[] => {
    const { contacts, reminderSettings } = get();
    const now = new Date();

    return contacts.filter((contact) => {
      if (reminderSettings.onlyImportant && contact.importance !== 'high') {
        return false;
      }
      const lastContact = contact.lastContactedAt
        ? new Date(contact.lastContactedAt)
        : new Date(contact.addedAt);
      const daysDiff = Math.floor(
        (now.getTime() - lastContact.getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysDiff >= reminderSettings.daysThreshold;
    });
  },

  filterContacts: (filters) => {
    const { contacts, cards } = get();
    let filtered = [...contacts];

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter((contact) => {
        const card = cards[contact.cardId];
        if (!card) return false;
        return (
          card.name.toLowerCase().includes(searchLower) ||
          card.company.toLowerCase().includes(searchLower) ||
          card.title.toLowerCase().includes(searchLower)
        );
      });
    }

    if (filters.company) {
      filtered = filtered.filter((contact) => {
        const card = cards[contact.cardId];
        return card && card.company === filters.company;
      });
    }

    if (filters.industry) {
      filtered = filtered.filter((contact) => {
        const card = cards[contact.cardId];
        return card && card.industry === filters.industry;
      });
    }

    if (filters.tags && filters.tags.length > 0) {
      filtered = filtered.filter((contact) =>
        filters.tags!.some((tag) => contact.tags.includes(tag))
      );
    }

    return filtered;
  },

  generateCardShareUrl: (cardId: string): string => {
    return `${BASE_URL}/card/view/${cardId}`;
  },

  parseCardIdFromUrl: (url: string): string | null => {
    const match = url.match(/\/card\/view\/([a-zA-Z0-9-]+)/);
    return match ? match[1] : null;
  },

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
