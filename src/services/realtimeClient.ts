import { AppState, type NativeEventSubscription } from 'react-native';
import { MessageKind, MessageStatus } from '../types/bbm';
import { nestApi } from './nestjsApi';

export interface RealtimeMessageEvent {
  id: string;
  conversationId: string;
  senderId: string;
  senderName?: string;
  kind: MessageKind;
  text: string;
  timedSeconds?: number | null;
  createdAt: string;
  status: MessageStatus;
}

export interface RealtimeReceiptEvent {
  conversationId: string;
  messageId: string;
  status: MessageStatus;
}

export interface RealtimeRetractEvent {
  conversationId: string;
  messageId: string;
  retractedAt: string;
}

export interface RealtimeHandlers {
  onMessage?: (event: RealtimeMessageEvent) => void;
  onPing?: (event: RealtimeMessageEvent) => void;
  onReceipt?: (event: RealtimeReceiptEvent) => void;
  onRetracted?: (event: RealtimeRetractEvent) => void;
  onOnlineUsers?: (onlineUserIds: string[]) => void;
  onConnectionChange?: (connected: boolean) => void;
}

const ACTIVE_CHAT_INTERVAL_MS = 2500;
const IDLE_INTERVAL_MS = 6000;

/**
 * Adaptive HTTP Sync client for Hostinger Unlimited Web Hosting (no inbound WebSocket needed).
 * Polls GET /api/v1/sync/poll every 2.5s in an open chat, 6s on main tabs, and pauses in background.
 */
class HttpSyncClient {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private appStateSub: NativeEventSubscription | null = null;
  private running = false;
  private paused = false;
  private lastCursor: string | null = null;
  private activeConversationId: string | null = null;
  private handlers: RealtimeHandlers = {};

  connect(_apiBaseUrl: string, _token: string, handlers: RealtimeHandlers) {
    this.disconnect();
    this.handlers = handlers;
    this.running = true;
    this.paused = AppState.currentState !== 'active';
    this.lastCursor = new Date().toISOString();

    this.appStateSub = AppState.addEventListener('change', (state) => {
      const wasPaused = this.paused;
      this.paused = state !== 'active';
      if (wasPaused && !this.paused && this.running) {
        this.scheduleNext(100);
      }
    });

    this.scheduleNext(300);
  }

  setActiveConversation(conversationId: string | null) {
    this.activeConversationId = conversationId;
    if (this.running && !this.paused && conversationId) {
      this.scheduleNext(150);
    }
  }

  joinConversation(conversationId: string) {
    this.setActiveConversation(conversationId);
  }

  disconnect() {
    this.running = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.appStateSub?.remove();
    this.appStateSub = null;
    this.activeConversationId = null;
    this.handlers.onConnectionChange?.(false);
  }

  private scheduleNext(delayMs?: number) {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (!this.running || this.paused) return;

    const wait =
      delayMs ??
      (this.activeConversationId ? ACTIVE_CHAT_INTERVAL_MS : IDLE_INTERVAL_MS);

    this.timer = setTimeout(() => {
      void this.tick();
    }, wait);
  }

  private async tick() {
    if (!this.running || this.paused) return;
    try {
      const data = await nestApi.syncPoll(this.lastCursor, this.activeConversationId);
      this.lastCursor = data.serverTime;
      this.handlers.onConnectionChange?.(true);

      for (const msg of data.newMessages) {
        if (msg.kind === 'ping') {
          this.handlers.onPing?.(msg);
        } else {
          this.handlers.onMessage?.(msg);
        }
      }

      for (const receipt of data.updatedReceipts) {
        this.handlers.onReceipt?.(receipt);
      }

      for (const retracted of data.retractedMessages) {
        this.handlers.onRetracted?.(retracted);
      }

      this.handlers.onOnlineUsers?.(data.onlineUserIds);
    } catch {
      this.handlers.onConnectionChange?.(false);
    } finally {
      this.scheduleNext();
    }
  }
}

export const realtimeClient = new HttpSyncClient();
