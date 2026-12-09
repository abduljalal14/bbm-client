 import {
  AppSettings,
  BbmGroup,
  Channel,
  Contact,
  Conversation,
  FeedPost,
  Message,
  PendingInvite,
  UserProfile,
} from '../types/bbm';

/**
 * Backend-agnostic client repository contract.
 * Swap MockBbmRepository with LaravelBbmRepository, NestJsBbmRepository,
 * or SupabaseBbmRepository without touching UI screens.
 */
export interface BbmSnapshot {
  user: UserProfile;
  contacts: Contact[];
  invites: PendingInvite[];
  conversations: Conversation[];
  messagesByConversation: Record<string, Message[]>;
  groups: BbmGroup[];
  feeds: FeedPost[];
  channels: Channel[];
  settings: AppSettings;
}

export interface IBbmRepository {
  loadSnapshot(): Promise<BbmSnapshot>;
  saveSnapshot(snapshot: BbmSnapshot): Promise<void>;
  resetSnapshot(): Promise<BbmSnapshot>;
}
