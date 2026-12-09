import { Platform } from 'react-native';
import {
  AvailabilityStatus,
  BbmGroup,
  Channel,
  Contact,
  Conversation,
  FeedPost,
  Message,
  MessageKind,
  PendingInvite,
  UserProfile,
} from '../types/bbm';

export function getDefaultApiBaseUrl(): string {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000/api/v1';
  }
  return 'http://localhost:3000/api/v1';
}

export function getSocketOrigin(apiBaseUrl: string): string {
  return apiBaseUrl.replace(/\/api\/v1\/?$/i, '').replace(/\/+$/, '');
}

interface EnvelopeSuccess<T> {
  success: true;
  data: T;
}

interface EnvelopeError {
  success: false;
  error?: {
    statusCode?: number;
    message?: string | string[];
  };
}

export interface AuthResponse {
  user: UserProfile;
  accessToken: string;
  refreshToken: string;
}

function formatTimeShort(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export class NestJsApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;

  constructor(baseUrl?: string) {
    this.baseUrl = (baseUrl || getDefaultApiBaseUrl()).replace(/\/+$/, '');
  }

  setBaseUrl(url: string) {
    this.baseUrl = url.trim().replace(/\/+$/, '');
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    };
    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers,
    });

    const json = (await res.json().catch(() => null)) as
      | EnvelopeSuccess<T>
      | EnvelopeError
      | null;

    if (!res.ok || (json && 'success' in json && json.success === false)) {
      const errObj = json && 'error' in json ? json.error : undefined;
      const rawMsg = errObj?.message;
      const message = Array.isArray(rawMsg)
        ? rawMsg.join(', ')
        : rawMsg || `Request failed (${res.status})`;
      throw new Error(message);
    }

    if (json && 'data' in json) {
      return json.data;
    }
    return json as unknown as T;
  }

  // --- Auth ---
  register(displayName: string, email: string, password: string) {
    return this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ displayName, email, password }),
    });
  }

  login(email: string, password: string) {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  me() {
    return this.request<UserProfile>('/auth/me');
  }

  // --- Users ---
  updateProfile(
    patch: Partial<{
      displayName: string;
      statusMessage: string;
      availability: AvailabilityStatus;
      listeningTo?: string;
      avatarIndex?: number;
    }>
  ) {
    return this.request<UserProfile>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  }

  // --- Contacts ---
  async listContacts(): Promise<Contact[]> {
    const rows = await this.request<
      Array<Contact & { online?: boolean }>
    >('/contacts');
    return rows.map((c) => ({
      ...c,
      lastSeen: c.online ? 'Online' : formatTimeShort(c.lastSeen) || 'Offline',
    }));
  }

  // --- Invites ---
  async listInvites(): Promise<PendingInvite[]> {
    const res = await this.request<{
      received: PendingInvite[];
      sent: PendingInvite[];
    }>('/invites');
    return [
      ...res.received.map((i) => ({ ...i, createdAt: formatTimeShort(i.createdAt) })),
      ...res.sent.map((i) => ({ ...i, createdAt: formatTimeShort(i.createdAt) })),
    ];
  }

  sendInviteByPin(bbmPin: string, message: string) {
    return this.request('/invites', {
      method: 'POST',
      body: JSON.stringify({ bbmPin: bbmPin.trim().toUpperCase(), message }),
    });
  }

  acceptInvite(inviteId: string) {
    return this.request(`/invites/${inviteId}/accept`, { method: 'POST' });
  }

  declineInvite(inviteId: string) {
    return this.request(`/invites/${inviteId}/decline`, { method: 'POST' });
  }

  // --- Conversations ---
  async listConversations(): Promise<Conversation[]> {
    const rows = await this.request<
      Array<
        Omit<Conversation, 'unreadCount'> & {
          unreadCount?: number;
        }
      >
    >('/conversations');
    return rows.map((c) => ({
      ...c,
      lastMessageTime: formatTimeShort(c.lastMessageTime),
      unreadCount: c.unreadCount ?? 0,
    }));
  }

  openOrCreateDirect(contactUserId: string, isPrivate = false) {
    return this.request<{ id: string }>('/conversations/direct', {
      method: 'POST',
      body: JSON.stringify({ contactUserId, isPrivate }),
    });
  }

  // --- Messages ---
  async listMessages(conversationId: string): Promise<Message[]> {
    const rows = await this.request<Message[]>(
      `/conversations/${conversationId}/messages?limit=50`
    );
    return rows.map((m) => ({
      ...m,
      createdAt: formatTimeShort(m.createdAt),
    }));
  }

  async sendMessage(
    conversationId: string,
    text: string,
    kind: MessageKind = 'text',
    options?: { timedSeconds?: number; voiceDurationSec?: number }
  ) {
    const res = await this.request<{
      id: string;
      conversationId: string;
      senderId: string;
      kind: MessageKind;
      text: string;
      timedSeconds?: number | null;
      createdAt: string;
      status: Message['status'];
    }>(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        text,
        kind,
        timedSeconds: options?.timedSeconds,
        voiceDurationSec: options?.voiceDurationSec,
      }),
    });
    return { ...res, createdAt: formatTimeShort(res.createdAt) };
  }

  async sendPing(conversationId: string) {
    const res = await this.request<{
      id: string;
      conversationId: string;
      senderId: string;
      kind: MessageKind;
      text: string;
      createdAt: string;
      status: Message['status'];
    }>(`/conversations/${conversationId}/ping`, { method: 'POST' });
    return { ...res, createdAt: formatTimeShort(res.createdAt) };
  }

  retractMessage(conversationId: string, messageId: string) {
    return this.request(
      `/conversations/${conversationId}/messages/${messageId}/retract`,
      { method: 'POST' }
    );
  }

  markDelivered(conversationId: string) {
    return this.request(`/conversations/${conversationId}/delivered`, {
      method: 'POST',
    });
  }

  markRead(conversationId: string) {
    return this.request(`/conversations/${conversationId}/read`, {
      method: 'POST',
    });
  }

  sendBroadcast(contactUserIds: string[], text: string) {
    return this.request('/messages/broadcast', {
      method: 'POST',
      body: JSON.stringify({ contactUserIds, text }),
    });
  }

  // --- Groups ---
  async listGroups(): Promise<BbmGroup[]> {
    const rows = await this.request<
      Array<Omit<BbmGroup, 'memberCount' | 'pictureCount'> & { memberCount?: number }>
    >('/groups');
    return rows.map((g) => ({
      ...g,
      memberCount: g.memberCount ?? 1,
      pictureCount: 0,
      lists: g.lists ?? [],
      events: g.events ?? [],
    }));
  }

  addGroupListItem(groupId: string, title: string, assignedTo?: string) {
    return this.request(`/groups/${groupId}/lists`, {
      method: 'POST',
      body: JSON.stringify({ title, assignedTo }),
    });
  }

  toggleGroupListItem(groupId: string, itemId: string) {
    return this.request(`/groups/${groupId}/lists/${itemId}/toggle`, {
      method: 'PATCH',
    });
  }

  addGroupEvent(groupId: string, title: string, dateLabel: string, location: string) {
    return this.request(`/groups/${groupId}/events`, {
      method: 'POST',
      body: JSON.stringify({ title, dateLabel, location }),
    });
  }

  // --- Feeds ---
  async listFeeds(): Promise<FeedPost[]> {
    const rows = await this.request<FeedPost[]>('/feeds');
    return rows.map((f) => ({
      ...f,
      createdAt: formatTimeShort(f.createdAt),
    }));
  }

  createFeedPost(content: string) {
    return this.request('/feeds', {
      method: 'POST',
      body: JSON.stringify({ content, type: 'status' }),
    });
  }

  toggleFeedLike(feedId: string) {
    return this.request(`/feeds/${feedId}/like`, { method: 'POST' });
  }

  // --- Channels ---
  async listChannels(): Promise<Channel[]> {
    const rows = await this.request<Channel[]>('/channels');
    return rows.map((ch) => ({
      ...ch,
      posts: (ch.posts ?? []).map((p) => ({
        ...p,
        comments: p.comments ?? 0,
        createdAt: formatTimeShort(p.createdAt),
      })),
    }));
  }

  toggleChannelSubscription(channelId: string) {
    return this.request(`/channels/${channelId}/subscribe`, { method: 'POST' });
  }

  toggleChannelPostLike(postId: string) {
    return this.request(`/channels/posts/${postId}/like`, { method: 'POST' });
  }

  // --- HTTP Sync Poll (Hostinger-compatible near-realtime) ---
  syncPoll(since?: string | null, activeConversationId?: string | null) {
    const params = new URLSearchParams();
    if (since) params.set('since', since);
    if (activeConversationId) params.set('activeConversationId', activeConversationId);
    const qs = params.toString();
    return this.request<{
      serverTime: string;
      newMessages: Array<{
        id: string;
        conversationId: string;
        senderId: string;
        senderName: string;
        kind: MessageKind;
        text: string;
        timedSeconds?: number | null;
        createdAt: string;
        status: Message['status'];
      }>;
      updatedReceipts: Array<{
        conversationId: string;
        messageId: string;
        status: Message['status'];
      }>;
      retractedMessages: Array<{
        conversationId: string;
        messageId: string;
        retractedAt: string;
      }>;
      onlineUserIds: string[];
    }>(`/sync/poll${qs ? `?${qs}` : ''}`);
  }
}

export const nestApi = new NestJsApiClient();
