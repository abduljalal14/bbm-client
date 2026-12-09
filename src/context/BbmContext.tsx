import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BbmSnapshot } from '../services/repository';
import { createInitialSnapshot, defaultRepository } from '../services/mockRepository';
import { getDefaultApiBaseUrl, nestApi } from '../services/nestjsApi';
import { realtimeClient } from '../services/realtimeClient';
import { playBbmSound } from '../services/soundService';
import { BBM_PALETTE, BbmTheme, DARK_THEME, LIGHT_THEME } from '../theme/colors';
import {
  AppSettings,
  Message,
  MessageKind,
  UserProfile,
} from '../types/bbm';

const AUTH_TOKEN_KEY = '@bbm_nestjs_access_token';
const API_URL_KEY = '@bbm_nestjs_api_url_v2';

export interface ActionResult {
  ok: boolean;
  error?: string;
}

interface BbmContextValue {
  ready: boolean;
  isAuthenticated: boolean;
  socketConnected: boolean;
  apiBaseUrl: string;
  snapshot: BbmSnapshot;
  theme: BbmTheme;
  chatFontSizePx: number;
  setApiBaseUrl: (url: string) => void;
  register: (
    displayName: string,
    email: string,
    password: string,
    serverUrl?: string
  ) => Promise<ActionResult>;
  signIn: (
    email: string,
    password: string,
    serverUrl?: string
  ) => Promise<ActionResult>;
  signOut: () => Promise<void>;
  refreshAll: () => Promise<void>;
  loadConversationMessages: (conversationId: string) => Promise<void>;
  markConversationRead: (conversationId: string) => void;
  openOrCreateChat: (contactId: string, isPrivate?: boolean) => Promise<string | null>;
  sendMessage: (
    conversationId: string,
    text: string,
    kind?: MessageKind,
    options?: { timedSeconds?: number; voiceDurationSec?: number }
  ) => Promise<void>;
  sendPing: (conversationId: string) => Promise<void>;
  retractMessage: (conversationId: string, messageId: string) => Promise<void>;
  sendBroadcast: (contactIds: string[], text: string) => Promise<void>;
  addInviteByPin: (pin: string, message: string) => Promise<ActionResult>;
  acceptInvite: (inviteId: string) => Promise<void>;
  declineInvite: (inviteId: string) => Promise<void>;
  postFeedStatus: (content: string) => Promise<void>;
  toggleFeedLike: (feedId: string) => Promise<void>;
  toggleGroupListItem: (groupId: string, itemId: string) => Promise<void>;
  addGroupListItem: (groupId: string, title: string) => Promise<void>;
  addGroupEvent: (
    groupId: string,
    title: string,
    dateLabel: string,
    location: string
  ) => Promise<void>;
  toggleChannelSubscription: (channelId: string) => Promise<void>;
  toggleChannelPostLike: (channelId: string, postId: string) => Promise<void>;
  updateProfile: (
    patch: Partial<
      Pick<
        UserProfile,
        'displayName' | 'statusMessage' | 'availability' | 'listeningTo' | 'avatarIndex'
      >
    >
  ) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetDemoData: () => Promise<void>;
}

const BbmContext = createContext<BbmContextValue | null>(null);

function nowTimeLabel(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const BbmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [apiBaseUrl, setApiBaseUrlState] = useState<string>(getDefaultApiBaseUrl());
  const [snapshot, setSnapshot] = useState<BbmSnapshot>(createInitialSnapshot);
  const activeConversationRef = useRef<string | null>(null);
  const userIdRef = useRef<string>('me');

  const setApiBaseUrl = (url: string) => {
    const clean = url.trim().replace(/\/+$/, '');
    setApiBaseUrlState(clean);
    nestApi.setBaseUrl(clean);
    void AsyncStorage.setItem(API_URL_KEY, clean);
    setSnapshot((prev) => ({
      ...prev,
      settings: { ...prev.settings, apiBaseUrl: clean, backendTarget: 'nestjs' },
    }));
  };

  const connectRealtime = (baseUrl: string, token: string, currentUserId: string) => {
    userIdRef.current = currentUserId;
    realtimeClient.connect(baseUrl, token, {
      onConnectionChange: (connected) => setSocketConnected(connected),
      onMessage: (ev) => {
        const isOutgoing = ev.senderId === userIdRef.current;
        if (!isOutgoing) {
          playBbmSound('notification');
          void nestApi.markDelivered(ev.conversationId).catch(() => undefined);
          if (activeConversationRef.current === ev.conversationId) {
            void nestApi.markRead(ev.conversationId).catch(() => undefined);
          }
        }
        setSnapshot((prev) => {
          const existingList = prev.messagesByConversation[ev.conversationId] ?? [];
          if (existingList.some((m) => m.id === ev.id)) return prev;
          const incomingMsg: Message = {
            id: ev.id,
            conversationId: ev.conversationId,
            senderId: ev.senderId,
            senderName: isOutgoing ? prev.user.displayName : 'Contact',
            kind: ev.kind,
            text: ev.text,
            createdAt: nowTimeLabel(),
            status: ev.status,
            isOutgoing,
            timedSeconds: ev.timedSeconds ?? undefined,
          };
          const hasConv = prev.conversations.some((c) => c.id === ev.conversationId);
          return {
            ...prev,
            conversations: hasConv
              ? prev.conversations.map((c) =>
                  c.id === ev.conversationId
                    ? {
                        ...c,
                        lastMessageText: ev.text,
                        lastMessageKind: ev.kind,
                        lastMessageTime: nowTimeLabel(),
                        lastMessageOutgoing: isOutgoing,
                        lastMessageStatus: ev.status,
                        unreadCount:
                          isOutgoing || activeConversationRef.current === ev.conversationId
                            ? c.unreadCount
                            : c.unreadCount + 1,
                      }
                    : c
                )
              : prev.conversations,
            messagesByConversation: {
              ...prev.messagesByConversation,
              [ev.conversationId]: [...existingList, incomingMsg],
            },
          };
        });
        void refreshAll();
      },
      onPing: (ev) => {
        const isOutgoing = ev.senderId === userIdRef.current;
        if (!isOutgoing) {
          Vibration.vibrate([0, 150, 80, 150]);
          playBbmSound('ping');
          void nestApi.markDelivered(ev.conversationId).catch(() => undefined);
        }
        setSnapshot((prev) => {
          const existingList = prev.messagesByConversation[ev.conversationId] ?? [];
          if (existingList.some((m) => m.id === ev.id)) return prev;
          const pingMsg: Message = {
            id: ev.id,
            conversationId: ev.conversationId,
            senderId: ev.senderId,
            senderName: isOutgoing ? prev.user.displayName : 'Contact',
            kind: 'ping',
            text: 'PING!!!',
            createdAt: nowTimeLabel(),
            status: ev.status,
            isOutgoing,
          };
          return {
            ...prev,
            messagesByConversation: {
              ...prev.messagesByConversation,
              [ev.conversationId]: [...existingList, pingMsg],
            },
          };
        });
        void refreshAll();
      },
      onReceipt: (ev) => {
        setSnapshot((prev) => ({
          ...prev,
          conversations: prev.conversations.map((c) =>
            c.id === ev.conversationId ? { ...c, lastMessageStatus: ev.status } : c
          ),
          messagesByConversation: {
            ...prev.messagesByConversation,
            [ev.conversationId]: (prev.messagesByConversation[ev.conversationId] ?? []).map(
              (m) => (m.id === ev.messageId ? { ...m, status: ev.status } : m)
            ),
          },
        }));
      },
      onRetracted: (ev) => {
        setSnapshot((prev) => ({
          ...prev,
          messagesByConversation: {
            ...prev.messagesByConversation,
            [ev.conversationId]: (prev.messagesByConversation[ev.conversationId] ?? []).map(
              (m) =>
                m.id === ev.messageId
                  ? { ...m, retracted: true, text: 'Message retracted' }
                  : m
            ),
          },
        }));
      },
      onOnlineUsers: (onlineIds) => {
        const onlineSet = new Set(onlineIds);
        setSnapshot((prev) => ({
          ...prev,
          contacts: prev.contacts.map((c) => ({
            ...c,
            lastSeen: onlineSet.has(c.id) ? 'Online' : 'Offline',
          })),
        }));
      },
    });
  };

  const refreshAll = async () => {
    if (!nestApi.getAccessToken()) return;
    try {
      const [user, contacts, invites, conversations, groups, feeds, channels] =
        await Promise.all([
          nestApi.me(),
          nestApi.listContacts(),
          nestApi.listInvites(),
          nestApi.listConversations(),
          nestApi.listGroups(),
          nestApi.listFeeds(),
          nestApi.listChannels(),
        ]);

      userIdRef.current = user.id;
      conversations.forEach((c) => realtimeClient.joinConversation(c.id));

      setSnapshot((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          ...user,
          avatarColor: user.avatarColor || BBM_PALETTE.primaryAccent,
        },
        contacts,
        invites,
        conversations,
        groups,
        feeds,
        channels,
      }));
    } catch {
      // Keep current snapshot if a transient refresh fails
    }
  };

  // Restore saved session & API URL on startup
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [savedUrl, savedToken] = await Promise.all([
          AsyncStorage.getItem(API_URL_KEY),
          AsyncStorage.getItem(AUTH_TOKEN_KEY),
        ]);
        const effectiveUrl = savedUrl || getDefaultApiBaseUrl();
        if (mounted) {
          setApiBaseUrlState(effectiveUrl);
        }
        nestApi.setBaseUrl(effectiveUrl);

        if (savedToken) {
          nestApi.setAccessToken(savedToken);
          try {
            const me = await nestApi.me();
            if (mounted) {
              setIsAuthenticated(true);
              connectRealtime(effectiveUrl, savedToken, me.id);
              await refreshAll();
            }
          } catch {
            nestApi.setAccessToken(null);
            await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
          }
        }
      } finally {
        if (mounted) setReady(true);
      }
    })();

    return () => {
      mounted = false;
      realtimeClient.disconnect();
    };
  }, []);

  const register = async (
    displayName: string,
    email: string,
    password: string,
    serverUrl?: string
  ): Promise<ActionResult> => {
    try {
      const url = (serverUrl || apiBaseUrl).trim().replace(/\/+$/, '');
      setApiBaseUrl(url);
      const auth = await nestApi.register(displayName, email, password);
      nestApi.setAccessToken(auth.accessToken);
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, auth.accessToken);
      setIsAuthenticated(true);
      connectRealtime(url, auth.accessToken, auth.user.id);
      await refreshAll();
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Registrasi gagal',
      };
    }
  };

  const signIn = async (
    email: string,
    password: string,
    serverUrl?: string
  ): Promise<ActionResult> => {
    try {
      const url = (serverUrl || apiBaseUrl).trim().replace(/\/+$/, '');
      setApiBaseUrl(url);
      const auth = await nestApi.login(email, password);
      nestApi.setAccessToken(auth.accessToken);
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, auth.accessToken);
      setIsAuthenticated(true);
      connectRealtime(url, auth.accessToken, auth.user.id);
      await refreshAll();
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Login gagal',
      };
    }
  };

  const signOut = async () => {
    realtimeClient.disconnect();
    nestApi.setAccessToken(null);
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    setSocketConnected(false);
    setIsAuthenticated(false);
  };

  const loadConversationMessages = async (conversationId: string) => {
    activeConversationRef.current = conversationId;
    realtimeClient.joinConversation(conversationId);
    try {
      const msgs = await nestApi.listMessages(conversationId);
      setSnapshot((prev) => ({
        ...prev,
        messagesByConversation: {
          ...prev.messagesByConversation,
          [conversationId]: msgs,
        },
      }));
      await nestApi.markRead(conversationId).catch(() => undefined);
    } catch {
      // Ignore transient fetch errors
    }
  };

  const markConversationRead = (conversationId: string) => {
    activeConversationRef.current = conversationId;
    setSnapshot((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      ),
    }));
    void nestApi.markRead(conversationId).catch(() => undefined);
  };

  const openOrCreateChat = async (
    contactId: string,
    isPrivate = false
  ): Promise<string | null> => {
    try {
      const conv = await nestApi.openOrCreateDirect(contactId, isPrivate);
      await refreshAll();
      await loadConversationMessages(conv.id);
      return conv.id;
    } catch (err) {
      Alert.alert(
        'Gagal Membuka Chat',
        err instanceof Error ? err.message : 'Tidak dapat membuat percakapan'
      );
      return null;
    }
  };

  const sendMessage = async (
    conversationId: string,
    text: string,
    kind: MessageKind = 'text',
    options?: { timedSeconds?: number; voiceDurationSec?: number }
  ) => {
    const trimmed = text.trim();
    if (!trimmed && kind !== 'ping' && kind !== 'voice_note') return;

    try {
      if (kind === 'voice_note') {
        playBbmSound('voiceStart');
      } else if (kind !== 'ping') {
        playBbmSound('notification');
      }
      const res = await nestApi.sendMessage(
        conversationId,
        trimmed || 'Voice Note',
        kind,
        options
      );
      setSnapshot((prev) => {
        const list = prev.messagesByConversation[conversationId] ?? [];
        if (list.some((m) => m.id === res.id)) return prev;
        const msg: Message = {
          id: res.id,
          conversationId,
          senderId: prev.user.id,
          senderName: prev.user.displayName,
          kind: res.kind,
          text: res.text,
          createdAt: res.createdAt,
          status: res.status,
          isOutgoing: true,
          timedSeconds: res.timedSeconds ?? undefined,
        };
        return {
          ...prev,
          conversations: prev.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  lastMessageText: res.text,
                  lastMessageKind: res.kind,
                  lastMessageTime: res.createdAt,
                  lastMessageOutgoing: true,
                  lastMessageStatus: res.status,
                }
              : c
          ),
          messagesByConversation: {
            ...prev.messagesByConversation,
            [conversationId]: [...list, msg],
          },
        };
      });
    } catch (err) {
      Alert.alert(
        'Gagal Mengirim Pesan',
        err instanceof Error ? err.message : 'Periksa koneksi ke NestJS backend'
      );
    }
  };

  const sendPing = async (conversationId: string) => {
    if (snapshot.settings.pingVibration) {
      Vibration.vibrate([0, 110, 70, 110]);
    }
    playBbmSound('ping');
    try {
      const res = await nestApi.sendPing(conversationId);
      setSnapshot((prev) => {
        const list = prev.messagesByConversation[conversationId] ?? [];
        if (list.some((m) => m.id === res.id)) return prev;
        const pingMsg: Message = {
          id: res.id,
          conversationId,
          senderId: prev.user.id,
          senderName: prev.user.displayName,
          kind: 'ping',
          text: 'PING!!!',
          createdAt: res.createdAt,
          status: res.status,
          isOutgoing: true,
        };
        return {
          ...prev,
          messagesByConversation: {
            ...prev.messagesByConversation,
            [conversationId]: [...list, pingMsg],
          },
        };
      });
    } catch (err) {
      Alert.alert(
        'PING!!! Dibatasi',
        err instanceof Error ? err.message : 'Tunggu beberapa detik sebelum PING lagi.'
      );
    }
  };

  const retractMessage = async (conversationId: string, messageId: string) => {
    try {
      await nestApi.retractMessage(conversationId, messageId);
      setSnapshot((prev) => ({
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
    } catch (err) {
      Alert.alert('Gagal Retract', err instanceof Error ? err.message : 'Error');
    }
  };

  const sendBroadcast = async (contactIds: string[], text: string) => {
    if (!text.trim() || contactIds.length === 0) return;
    try {
      await nestApi.sendBroadcast(contactIds, text);
      await refreshAll();
    } catch (err) {
      Alert.alert('Gagal Broadcast', err instanceof Error ? err.message : 'Error');
    }
  };

  const addInviteByPin = async (pin: string, message: string): Promise<ActionResult> => {
    try {
      await nestApi.sendInviteByPin(pin, message);
      await refreshAll();
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal mengirim undangan PIN',
      };
    }
  };

  const acceptInvite = async (inviteId: string) => {
    await nestApi.acceptInvite(inviteId);
    await refreshAll();
  };

  const declineInvite = async (inviteId: string) => {
    await nestApi.declineInvite(inviteId);
    await refreshAll();
  };

  const postFeedStatus = async (content: string) => {
    if (!content.trim()) return;
    await nestApi.createFeedPost(content);
    await refreshAll();
  };

  const toggleFeedLike = async (feedId: string) => {
    await nestApi.toggleFeedLike(feedId);
    await refreshAll();
  };

  const toggleGroupListItem = async (groupId: string, itemId: string) => {
    await nestApi.toggleGroupListItem(groupId, itemId);
    await refreshAll();
  };

  const addGroupListItem = async (groupId: string, title: string) => {
    await nestApi.addGroupListItem(groupId, title, snapshot.user.displayName);
    await refreshAll();
  };

  const addGroupEvent = async (
    groupId: string,
    title: string,
    dateLabel: string,
    location: string
  ) => {
    await nestApi.addGroupEvent(groupId, title, dateLabel, location);
    await refreshAll();
  };

  const toggleChannelSubscription = async (channelId: string) => {
    await nestApi.toggleChannelSubscription(channelId);
    await refreshAll();
  };

  const toggleChannelPostLike = async (_channelId: string, postId: string) => {
    await nestApi.toggleChannelPostLike(postId);
    await refreshAll();
  };

  const updateProfile = async (
    patch: Partial<
      Pick<
        UserProfile,
        'displayName' | 'statusMessage' | 'availability' | 'listeningTo' | 'avatarIndex'
      >
    >
  ) => {
    const updated = await nestApi.updateProfile(patch);
    setSnapshot((prev) => ({
      ...prev,
      user: { ...prev.user, ...updated },
    }));
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    if (patch.apiBaseUrl) {
      setApiBaseUrl(patch.apiBaseUrl);
    }
    setSnapshot((prev) => ({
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
      socketConnected,
      apiBaseUrl,
      snapshot,
      theme,
      chatFontSizePx,
      setApiBaseUrl,
      register,
      signIn,
      signOut,
      refreshAll,
      loadConversationMessages,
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
    [ready, isAuthenticated, socketConnected, apiBaseUrl, snapshot, theme, chatFontSizePx]
  );

  return <BbmContext.Provider value={value}>{children}</BbmContext.Provider>;
};

export function useBbm(): BbmContextValue {
  const ctx = useContext(BbmContext);
  if (!ctx) throw new Error('useBbm must be used within BbmProvider');
  return ctx;
}
