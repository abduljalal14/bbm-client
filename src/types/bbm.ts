export type AvailabilityStatus = 'available' | 'busy' | 'away';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export type MessageKind =
  | 'text'
  | 'ping'
  | 'broadcast'
  | 'timed'
  | 'voice_note'
  | 'image'
  | 'system';

export type BackendTarget = 'mock' | 'laravel' | 'nestjs' | 'supabase';

export interface UserProfile {
  id: string;
  bbmPin: string; // 8-character classic BBM PIN (e.g. D7A4F91C)
  displayName: string;
  email: string;
  statusMessage: string;
  availability: AvailabilityStatus;
  listeningTo?: string;
  avatarColor: string;
  avatarIndex?: number;
}

export interface Contact {
  id: string;
  bbmPin: string;
  displayName: string;
  statusMessage: string;
  availability: AvailabilityStatus;
  listeningTo?: string;
  avatarColor: string;
  avatarIndex?: number;
  category: string;
  lastSeen: string;
}

export interface PendingInvite {
  id: string;
  direction: 'received' | 'sent';
  bbmPin: string;
  displayName: string;
  message: string;
  createdAt: string;
  avatarColor: string;
  avatarIndex?: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  kind: MessageKind;
  text: string;
  createdAt: string;
  status: MessageStatus;
  isOutgoing: boolean;
  retracted?: boolean;
  timedSeconds?: number;
  expired?: boolean;
  voiceDurationSec?: number;
}

export interface Conversation {
  id: string;
  type: 'direct' | 'private' | 'group';
  title: string;
  participantIds: string[];
  avatarColor: string;
  avatarIndex?: number;
  lastMessageText: string;
  lastMessageKind: MessageKind;
  lastMessageTime: string;
  lastMessageStatus?: MessageStatus;
  lastMessageOutgoing?: boolean;
  unreadCount: number;
  groupId?: string;
}

export interface GroupListItem {
  id: string;
  title: string;
  assignedTo: string;
  completed: boolean;
}

export interface GroupEvent {
  id: string;
  title: string;
  dateLabel: string;
  location: string;
}

export interface BbmGroup {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  avatarColor: string;
  conversationId: string;
  lists: GroupListItem[];
  events: GroupEvent[];
  pictureCount: number;
}

export interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatarColor: string;
  authorAvatarIndex?: number;
  type: 'status' | 'avatar' | 'music' | 'channel';
  content: string;
  createdAt: string;
  likes: number;
  likedByMe: boolean;
}

export interface ChannelPost {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  likes: number;
  comments: number;
  likedByMe: boolean;
}

export interface Channel {
  id: string;
  pin: string; // Classic C00XXXXXX channel PIN
  name: string;
  category: string;
  description: string;
  subscribers: number;
  subscribed: boolean;
  avatarColor: string;
  posts: ChannelPost[];
}

export interface AppSettings {
  darkMode: boolean;
  fontSize: 'small' | 'medium' | 'large';
  pingVibration: boolean;
  showReadReceipts: boolean;
  backendTarget: BackendTarget;
  apiBaseUrl: string;
}
