import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Vibration } from 'react-native';
import { BbmSnapshot } from '../services/repository';
import { createInitialSnapshot, defaultRepository } from '../services/mockRepository';
import { BBM_PALETTE, BbmTheme, DARK_THEME, LIGHT_THEME } from '../theme/colors';
import { playBbmSound } from '../services/soundService';
import {
  AppSettings,
  AvailabilityStatus,
  Message,
  MessageKind,
  UserProfile,
} from '../types/bbm';

interface BbmContextValue {
  ready: boolean;
  isAuthenticated: boolean;
  snapshot: BbmSnapshot;
  theme: BbmTheme;
  chatFontSizePx: number;
  signIn: (email: string, displayName?: string) => void;
  signOut: () => void;
  markConversationRead: (conversationId: string) => void;
  openOrCreateChat: (contactId: string, isPrivate?: boolean) => string;
  sendMessage: (
    conversationId: string,
    text: string,
    kind?: MessageKind,
    options?: { timedSeconds?: number; voiceDurationSec?: number }
  ) => void;
  sendPing: (conversationId: string) => void;
  retractMessage: (conversationId: string, messageId: string) => void;
  sendBroadcast: (contactIds: string[], text: string) => void;
  addInviteByPin: (pin: string, message: string) => { ok: boolean; error?: string };
  acceptInvite: (inviteId: string) => void;
  declineInvite: (inviteId: string) => void;
  postFeedStatus: (content: string) => void;
  toggleFeedLike: (feedId: string) => void;
  toggleGroupListItem: (groupId: string, itemId: string) => void;
  addGroupListItem: (groupId: string, title: string) => void;
  addGroupEvent: (groupId: string, title: string, dateLabel: string, location: string) => void;
  toggleChannelSubscription: (channelId: string) => void;
  toggleChannelPostLike: (channelId: string, postId: string) => void;
  updateProfile: (patch: Partial<Pick<UserProfile, 'displayName' | 'statusMessage' | 'availability' | 'listeningTo' | 'avatarIndex'>>) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetDemoData: () => Promise<void>;
}

const BbmContext = createContext<BbmContextValue | null>(null);

function nowTimeLabel(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export const BbmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [snapshot, setSnapshot] = useState<BbmSnapshot>(createInitialSnapshot);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    let mounted = true;
    defaultRepository.loadSnapshot().then((loaded) => {
      if (mounted) {
        setSnapshot(loaded);
        setReady(true);
      }
    });
    return () => {
      mounted = false;
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const persist = (updater: (prev: BbmSnapshot) => BbmSnapshot) => {
    setSnapshot((prev) => {
      const next = updater(prev);
      void defaultRepository.saveSnapshot(next);
      return next;
    });
  };

  const schedule = (fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const signIn = (email: string, displayName?: string) => {
    const cleanEmail = email.trim() || snapshot.user.email;
    const cleanName = displayName?.trim() || snapshot.user.displayName;
    persist((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        email: cleanEmail,
        displayName: cleanName,
      },
    }));
    setIsAuthenticated(true);
  };

  const signOut = () => {
    setIsAuthenticated(false);
  };

  const markConversationRead = (conversationId: string) => {
    persist((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      ),
    }));
  };

  const openOrCreateChat = (contactId: string, isPrivate = false): string => {
    const existing = snapshot.conversations.find(
      (c) =>
        c.type === (isPrivate ? 'private' : 'direct') &&
        c.participantIds.includes(contactId)
    );
    if (existing) {
      return existing.id;
    }
    const contact = snapshot.contacts.find((c) => c.id === contactId);
    const convId = `${isPrivate ? 'conv_priv' : 'conv'}_${Date.now()}`;
    const newConv = {
      id: convId,
      type: (isPrivate ? 'private' : 'direct') as 'private' | 'direct',
      title: isPrivate
        ? `Private Chat • ${contact?.displayName ?? 'Contact'}`
        : contact?.displayName ?? 'Contact',
      participantIds: [contactId],
      avatarColor: isPrivate ? BBM_PALETTE.privateChatToolbar : (contact?.avatarColor ?? BBM_PALETTE.primaryColor),
      avatarIndex: isPrivate ? undefined : contact?.avatarIndex,
      lastMessageText: isPrivate ? 'Private Chat started' : 'Start a conversation',
      lastMessageKind: (isPrivate ? 'system' : 'text') as MessageKind,
      lastMessageTime: nowTimeLabel(),
      unreadCount: 0,
    };

    const initialMessages: Message[] = isPrivate
      ? [
          {
            id: `sys_${Date.now()}`,
            conversationId: convId,
            senderId: 'system',
            senderName: 'System',
            kind: 'system',
            text: 'Private Chat started. Names are hidden in notifications.',
            createdAt: nowTimeLabel(),
            status: 'read',
            isOutgoing: false,
          },
        ]
      : [];

    persist((prev) => ({
      ...prev,
      conversations: [newConv, ...prev.conversations],
      messagesByConversation: {
        ...prev.messagesByConversation,
        [convId]: initialMessages,
      },
    }));
    return convId;
  };

  const sendMessage = (
    conversationId: string,
    text: string,
    kind: MessageKind = 'text',
    options?: { timedSeconds?: number; voiceDurationSec?: number }
  ) => {
    const trimmed = text.trim();
    if (!trimmed && kind !== 'ping' && kind !== 'voice_note') return;

    const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const time = nowTimeLabel();
    const message: Message = {
      id: msgId,
      conversationId,
      senderId: snapshot.user.id,
      senderName: snapshot.user.displayName,
      kind,
      text: kind === 'ping' ? 'PING!!!' : trimmed || 'Voice Note',
      createdAt: time,
      status: 'sent',
      isOutgoing: true,
      timedSeconds: options?.timedSeconds,
      voiceDurationSec: options?.voiceDurationSec,
    };

    persist((prev) => {
      const list = prev.messagesByConversation[conversationId] ?? [];
      const conversations = prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              lastMessageText:
                kind === 'timed'
                  ? `Timed message (${options?.timedSeconds ?? 10}s)`
                  : message.text,
              lastMessageKind: kind,
              lastMessageTime: time,
              lastMessageStatus: 'sent' as const,
              lastMessageOutgoing: true,
            }
          : c
      );
      return {
        ...prev,
        conversations,
        messagesByConversation: {
          ...prev.messagesByConversation,
          [conversationId]: [...list, message],
        },
      };
    });

    if (kind === 'voice_note') {
      playBbmSound('voiceStart');
    } else if (kind !== 'ping') {
      playBbmSound('notification');
    }

    // Simulate classic BBM status progression: ✓ (sent) -> D (delivered) -> R (read)
    schedule(() => {
      persist((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId ? { ...c, lastMessageStatus: 'delivered' } : c
        ),
        messagesByConversation: {
          ...prev.messagesByConversation,
          [conversationId]: (prev.messagesByConversation[conversationId] ?? []).map((m) =>
            m.id === msgId ? { ...m, status: 'delivered' } : m
          ),
        },
      }));
    }, 650);

    schedule(() => {
      persist((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId ? { ...c, lastMessageStatus: 'read' } : c
        ),
        messagesByConversation: {
          ...prev.messagesByConversation,
          [conversationId]: (prev.messagesByConversation[conversationId] ?? []).map((m) =>
            m.id === msgId ? { ...m, status: 'read' } : m
          ),
        },
      }));
    }, 1700);

    // Expire timed message automatically
    if (kind === 'timed' && options?.timedSeconds) {
      schedule(() => {
        persist((prev) => ({
          ...prev,
          messagesByConversation: {
            ...prev.messagesByConversation,
            [conversationId]: (prev.messagesByConversation[conversationId] ?? []).map((m) =>
              m.id === msgId ? { ...m, expired: true, text: 'Timed message expired' } : m
            ),
          },
        }));
      }, options.timedSeconds * 1000);
    }
  };

  const sendPing = (conversationId: string) => {
    if (snapshot.settings.pingVibration) {
      Vibration.vibrate([0, 110, 70, 110]);
    }
    playBbmSound('ping');
    sendMessage(conversationId, 'PING!!!', 'ping');
  };

  const retractMessage = (conversationId: string, messageId: string) => {
    persist((prev) => ({
      ...prev,
      messagesByConversation: {
        ...prev.messagesByConversation,
        [conversationId]: (prev.messagesByConversation[conversationId] ?? []).map((m) =>
          m.id === messageId
            ? { ...m, retracted: true, text: 'Message retracted' }
            : m
        ),
      },
    }));
  };

  const sendBroadcast = (contactIds: string[], text: string) => {
    const trimmed = text.trim();
    if (!trimmed || contactIds.length === 0) return;

    contactIds.forEach((cid) => {
      const convId = openOrCreateChat(cid, false);
      sendMessage(convId, `[Broadcast] ${trimmed}`, 'broadcast');
    });
  };

  const addInviteByPin = (pin: string, message: string): { ok: boolean; error?: string } => {
    const normalized = pin.trim().toUpperCase();
    if (!/^[A-F0-9]{8}$/.test(normalized)) {
      return { ok: false, error: 'BBM PIN harus 8 karakter heksadesimal (contoh: 7A3F91C0).' };
    }
    if (normalized === snapshot.user.bbmPin) {
      return { ok: false, error: 'Tidak bisa menambahkan PIN milik sendiri.' };
    }
    const alreadyContact = snapshot.contacts.some((c) => c.bbmPin === normalized);
    if (alreadyContact) {
      return { ok: false, error: 'PIN ini sudah ada di daftar Contacts.' };
    }

    const color =
      BBM_PALETTE.avatarColors[snapshot.invites.length % BBM_PALETTE.avatarColors.length];
    persist((prev) => ({
      ...prev,
      invites: [
        {
          id: `inv_${Date.now()}`,
          direction: 'sent',
          bbmPin: normalized,
          displayName: `BBM User (${normalized})`,
          message: message.trim() || 'Hi, please add me on BBM!',
          createdAt: nowTimeLabel(),
          avatarColor: color,
        },
        ...prev.invites,
      ],
    }));
    return { ok: true };
  };

  const acceptInvite = (inviteId: string) => {
    const inv = snapshot.invites.find((i) => i.id === inviteId);
    if (!inv) return;

    persist((prev) => ({
      ...prev,
      invites: prev.invites.filter((i) => i.id !== inviteId),
      contacts: [
        {
          id: `c_${Date.now()}`,
          bbmPin: inv.bbmPin,
          displayName: inv.displayName,
          statusMessage: 'Just joined BBM!',
          availability: 'available' as AvailabilityStatus,
          avatarColor: inv.avatarColor,
          category: 'Friends',
          lastSeen: 'Online',
        },
        ...prev.contacts,
      ],
    }));
  };

  const declineInvite = (inviteId: string) => {
    persist((prev) => ({
      ...prev,
      invites: prev.invites.filter((i) => i.id !== inviteId),
    }));
  };

  const postFeedStatus = (content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    persist((prev) => ({
      ...prev,
      user: { ...prev.user, statusMessage: trimmed },
      feeds: [
        {
          id: `feed_${Date.now()}`,
          authorId: prev.user.id,
          authorName: prev.user.displayName,
          authorAvatarColor: prev.user.avatarColor,
          type: 'status',
          content: trimmed,
          createdAt: 'Just now',
          likes: 0,
          likedByMe: false,
        },
        ...prev.feeds,
      ],
    }));
  };

  const toggleFeedLike = (feedId: string) => {
    persist((prev) => ({
      ...prev,
      feeds: prev.feeds.map((f) =>
        f.id === feedId
          ? {
              ...f,
              likedByMe: !f.likedByMe,
              likes: f.likedByMe ? Math.max(0, f.likes - 1) : f.likes + 1,
            }
          : f
      ),
    }));
  };

  const toggleGroupListItem = (groupId: string, itemId: string) => {
    persist((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              lists: g.lists.map((it) =>
                it.id === itemId ? { ...it, completed: !it.completed } : it
              ),
            }
          : g
      ),
    }));
  };

  const addGroupListItem = (groupId: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    persist((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              lists: [
                ...g.lists,
                {
                  id: `gl_${Date.now()}`,
                  title: trimmed,
                  assignedTo: prev.user.displayName.split(' ')[0],
                  completed: false,
                },
              ],
            }
          : g
      ),
    }));
  };

  const addGroupEvent = (
    groupId: string,
    title: string,
    dateLabel: string,
    location: string
  ) => {
    if (!title.trim()) return;
    persist((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              events: [
                ...g.events,
                {
                  id: `ge_${Date.now()}`,
                  title: title.trim(),
                  dateLabel: dateLabel.trim() || 'TBA',
                  location: location.trim() || 'Online',
                },
              ],
            }
          : g
      ),
    }));
  };

  const toggleChannelSubscription = (channelId: string) => {
    persist((prev) => ({
      ...prev,
      channels: prev.channels.map((ch) =>
        ch.id === channelId
          ? {
              ...ch,
              subscribed: !ch.subscribed,
              subscribers: ch.subscribed ? ch.subscribers - 1 : ch.subscribers + 1,
            }
          : ch
      ),
    }));
  };

  const toggleChannelPostLike = (channelId: string, postId: string) => {
    persist((prev) => ({
      ...prev,
      channels: prev.channels.map((ch) =>
        ch.id === channelId
          ? {
              ...ch,
              posts: ch.posts.map((p) =>
                p.id === postId
                  ? {
                      ...p,
                      likedByMe: !p.likedByMe,
                      likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
                    }
                  : p
              ),
            }
          : ch
      ),
    }));
  };

  const updateProfile = (
    patch: Partial<
      Pick<
        UserProfile,
        'displayName' | 'statusMessage' | 'availability' | 'listeningTo' | 'avatarIndex'
      >
    >
  ) => {
    persist((prev) => ({
      ...prev,
      user: { ...prev.user, ...patch },
    }));
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    persist((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const resetDemoData = async () => {
    const fresh = await defaultRepository.resetSnapshot();
    setSnapshot(fresh);
  };

  const theme = snapshot.settings.darkMode ? DARK_THEME : LIGHT_THEME;
  const chatFontSizePx =
    snapshot.settings.fontSize === 'small'
      ? 13
      : snapshot.settings.fontSize === 'large'
        ? 17
        : 15;

  const value = useMemo<BbmContextValue>(
    () => ({
      ready,
      isAuthenticated,
      snapshot,
      theme,
      chatFontSizePx,
      signIn,
      signOut,
      markConversationRead,
      openOrCreateChat,
      sendMessage,
      sendPing,
      retractMessage,
      sendBroadcast,
      addInviteByPin,
      acceptInvite,
      declineInvite,
      postFeedStatus,
      toggleFeedLike,
      toggleGroupListItem,
      addGroupListItem,
      addGroupEvent,
      toggleChannelSubscription,
      toggleChannelPostLike,
      updateProfile,
      updateSettings,
      resetDemoData,
    }),
    [ready, isAuthenticated, snapshot, theme, chatFontSizePx]
  );

  return <BbmContext.Provider value={value}>{children}</BbmContext.Provider>;
};

export function useBbm(): BbmContextValue {
  const ctx = useContext(BbmContext);
  if (!ctx) throw new Error('useBbm must be used within BbmProvider');
  return ctx;
}
