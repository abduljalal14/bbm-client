import AsyncStorage from '@react-native-async-storage/async-storage';
import { BBM_PALETTE } from '../theme/colors';
import { getDefaultApiBaseUrl } from './nestjsApi';
import { BbmSnapshot, IBbmRepository } from './repository';

const STORAGE_KEY = '@bbm_client_snapshot_v2';

export function createInitialSnapshot(): BbmSnapshot {
  return {
    user: {
      id: 'me',
      bbmPin: 'D7A4F91C',
      displayName: 'Budi Santoso',
      email: 'budi@bbm-clone.local',
      statusMessage: 'Available — Ready to chat on BBM!',
      availability: 'available',
      listeningTo: 'Sheila on 7 - Dan',
      avatarColor: BBM_PALETTE.primaryAccent,
      avatarIndex: 0,
    },
    contacts: [
      {
        id: 'c1',
        bbmPin: '2B9E4410',
        displayName: 'Rina Wijaya',
        statusMessage: 'Ngopi dulu sebelum ngoding ☕',
        availability: 'available',
        listeningTo: 'Tulus - Monokrom',
        avatarColor: BBM_PALETTE.avatarColors[0],
        avatarIndex: 1,
        category: 'Friends',
        lastSeen: 'Online',
      },
      {
        id: 'c2',
        bbmPin: '5F1C88A2',
        displayName: 'Dimas Pratama',
        statusMessage: 'In a meeting — urgent? PING!!!',
        availability: 'busy',
        avatarColor: BBM_PALETTE.avatarColors[1],
        avatarIndex: 2,
        category: 'Work',
        lastSeen: '5m ago',
      },
      {
        id: 'c3',
        bbmPin: '7C30AA91',
        displayName: 'Siti Rahma',
        statusMessage: 'Weekend vibes ✨',
        availability: 'available',
        avatarColor: BBM_PALETTE.avatarColors[3],
        avatarIndex: 3,
        category: 'Friends',
        lastSeen: 'Online',
      },
      {
        id: 'c4',
        bbmPin: '9E44BC12',
        displayName: 'Andi Saputra',
        statusMessage: 'Lagi deploy backend Laravel 🚀',
        availability: 'available',
        avatarColor: BBM_PALETTE.avatarColors[4],
        avatarIndex: 4,
        category: 'Work',
        lastSeen: '12m ago',
      },
      {
        id: 'c5',
        bbmPin: 'A18D77E0',
        displayName: 'Nadia Putri',
        statusMessage: 'Away from phone',
        availability: 'away',
        avatarColor: BBM_PALETTE.avatarColors[6],
        avatarIndex: 5,
        category: 'Family',
        lastSeen: '1h ago',
      },
    ],
    invites: [
      {
        id: 'inv1',
        direction: 'received',
        bbmPin: '3D88F012',
        displayName: 'Fajar Nugroho',
        message: 'Halo, accept PIN BBM ku ya! Dari grup kampus.',
        createdAt: '10:15 AM',
        avatarColor: BBM_PALETTE.avatarColors[5],
      },
      {
        id: 'inv2',
        direction: 'sent',
        bbmPin: '8A21C559',
        displayName: 'Reza Mahendra',
        message: 'Add BBM ya bro!',
        createdAt: 'Yesterday',
        avatarColor: BBM_PALETTE.avatarColors[7],
      },
    ],
    conversations: [
      {
        id: 'conv1',
        type: 'direct',
        title: 'Rina Wijaya',
        participantIds: ['c1'],
        avatarColor: BBM_PALETTE.avatarColors[0],
        avatarIndex: 1,
        lastMessageText: 'Jadi nongkrong jam 7 malam ini? :)',
        lastMessageKind: 'text',
        lastMessageTime: '17:42',
        lastMessageStatus: 'read',
        lastMessageOutgoing: false,
        unreadCount: 2,
      },
      {
        id: 'conv2',
        type: 'direct',
        title: 'Dimas Pratama',
        participantIds: ['c2'],
        avatarColor: BBM_PALETTE.avatarColors[1],
        avatarIndex: 2,
        lastMessageText: 'PING!!!',
        lastMessageKind: 'ping',
        lastMessageTime: '16:20',
        lastMessageStatus: 'delivered',
        lastMessageOutgoing: true,
        unreadCount: 0,
      },
      {
        id: 'conv_priv1',
        type: 'private',
        title: 'Private Chat • Siti Rahma',
        participantIds: ['c3'],
        avatarColor: '#8b8b8b',
        lastMessageText: 'Timed message (10s)',
        lastMessageKind: 'timed',
        lastMessageTime: '15:05',
        lastMessageStatus: 'read',
        lastMessageOutgoing: true,
        unreadCount: 0,
      },
      {
        id: 'conv_grp1',
        type: 'group',
        title: 'Tim React Native ID',
        participantIds: ['c1', 'c2', 'c4'],
        avatarColor: BBM_PALETTE.primaryColor,
        lastMessageText: 'Andi: API spec Laravel vs Supabase kita bahas besok ya',
        lastMessageKind: 'text',
        lastMessageTime: '14:10',
        unreadCount: 1,
        groupId: 'grp1',
      },
    ],
    messagesByConversation: {
      conv1: [
        {
          id: 'm1',
          conversationId: 'conv1',
          senderId: 'me',
          senderName: 'Budi Santoso',
          kind: 'text',
          text: 'Halo Rina! Aplikasi BBM clone-nya lagi dibangun nih di React Native =D',
          createdAt: '17:30',
          status: 'read',
          isOutgoing: true,
        },
        {
          id: 'm2',
          conversationId: 'conv1',
          senderId: 'c1',
          senderName: 'Rina Wijaya',
          kind: 'text',
          text: 'Wah keren banget! Ada fitur PING!!! dan status D / R kan? ;)',
          createdAt: '17:35',
          status: 'read',
          isOutgoing: false,
        },
        {
          id: 'm3',
          conversationId: 'conv1',
          senderId: 'me',
          senderName: 'Budi Santoso',
          kind: 'text',
          text: 'Pasti dong! Lengkap dengan Private Chat, Timed Message, dan Broadcast.',
          createdAt: '17:38',
          status: 'read',
          isOutgoing: true,
        },
        {
          id: 'm4',
          conversationId: 'conv1',
          senderId: 'c1',
          senderName: 'Rina Wijaya',
          kind: 'text',
          text: 'Jadi nongkrong jam 7 malam ini? :)',
          createdAt: '17:42',
          status: 'read',
          isOutgoing: false,
        },
      ],
      conv2: [
        {
          id: 'm5',
          conversationId: 'conv2',
          senderId: 'me',
          senderName: 'Budi Santoso',
          kind: 'text',
          text: 'Dimas, udah selesai meeting-nya?',
          createdAt: '16:15',
          status: 'read',
          isOutgoing: true,
        },
        {
          id: 'm6',
          conversationId: 'conv2',
          senderId: 'me',
          senderName: 'Budi Santoso',
          kind: 'ping',
          text: 'PING!!!',
          createdAt: '16:20',
          status: 'delivered',
          isOutgoing: true,
        },
      ],
      conv_priv1: [
        {
          id: 'm7',
          conversationId: 'conv_priv1',
          senderId: 'c3',
          senderName: 'Siti Rahma',
          kind: 'system',
          text: 'Private Chat started. Names are hidden in notifications.',
          createdAt: '15:00',
          status: 'read',
          isOutgoing: false,
        },
        {
          id: 'm8',
          conversationId: 'conv_priv1',
          senderId: 'me',
          senderName: 'Budi Santoso',
          kind: 'timed',
          text: 'Kode akses server staging: BBM-2026-DEV',
          createdAt: '15:05',
          status: 'read',
          isOutgoing: true,
          timedSeconds: 10,
        },
      ],
      conv_grp1: [
        {
          id: 'm9',
          conversationId: 'conv_grp1',
          senderId: 'c1',
          senderName: 'Rina Wijaya',
          kind: 'text',
          text: 'Welcome to BBM Group! Di sini bisa share chat, list tugas, dan event.',
          createdAt: '13:55',
          status: 'read',
          isOutgoing: false,
        },
        {
          id: 'm10',
          conversationId: 'conv_grp1',
          senderId: 'c4',
          senderName: 'Andi Saputra',
          kind: 'text',
          text: 'API spec Laravel vs Supabase kita bahas besok ya',
          createdAt: '14:10',
          status: 'read',
          isOutgoing: false,
        },
      ],
    },
    groups: [
      {
        id: 'grp1',
        name: 'Tim React Native ID',
        description: 'Diskusi pengembangan klien BBM React Native & API backend.',
        memberCount: 4,
        avatarColor: BBM_PALETTE.primaryColor,
        conversationId: 'conv_grp1',
        pictureCount: 12,
        lists: [
          {
            id: 'gl1',
            title: 'Finalisasi UI Chats & PING!!!',
            assignedTo: 'Budi',
            completed: true,
          },
          {
            id: 'gl2',
            title: 'Pilih backend: Laravel / NestJS / Supabase',
            assignedTo: 'Andi',
            completed: false,
          },
          {
            id: 'gl3',
            title: 'Integrasi WebSocket realtime D/R receipts',
            assignedTo: 'Rina',
            completed: false,
          },
        ],
        events: [
          {
            id: 'ge1',
            title: 'Sprint Review BBM Client',
            dateLabel: 'Besok, 19:30 WIB',
            location: 'Google Meet / Café Kemang',
          },
        ],
      },
      {
        id: 'grp2',
        name: 'Keluarga Besar',
        description: 'Grup kumpul keluarga & info acara.',
        memberCount: 9,
        avatarColor: BBM_PALETTE.groupLobbyEventsHeader,
        conversationId: 'conv_grp1',
        pictureCount: 28,
        lists: [
          {
            id: 'gl4',
            title: 'Bawa kue untuk kumpul Minggu',
            assignedTo: 'Nadia',
            completed: false,
          },
        ],
        events: [
          {
            id: 'ge2',
            title: 'Makan Siang Keluarga',
            dateLabel: 'Minggu, 12:00 WIB',
            location: 'Rumah Ibu',
          },
        ],
      },
    ],
    feeds: [
      {
        id: 'f1',
        authorId: 'c1',
        authorName: 'Rina Wijaya',
        authorAvatarColor: BBM_PALETTE.avatarColors[0],
        authorAvatarIndex: 1,
        type: 'status',
        content: 'Ngopi dulu sebelum ngoding ☕ — kangen banget sama bunyi PING!!! BBM!',
        createdAt: '10m ago',
        likes: 5,
        likedByMe: false,
      },
      {
        id: 'f2',
        authorId: 'c4',
        authorName: 'Andi Saputra',
        authorAvatarColor: BBM_PALETTE.avatarColors[4],
        authorAvatarIndex: 4,
        type: 'music',
        content: 'Listening to: Dewa 19 - Kangen',
        createdAt: '45m ago',
        likes: 3,
        likedByMe: true,
      },
      {
        id: 'f3',
        authorId: 'c3',
        authorName: 'Siti Rahma',
        authorAvatarColor: BBM_PALETTE.avatarColors[3],
        authorAvatarIndex: 3,
        type: 'avatar',
        content: 'Updated her display picture.',
        createdAt: '2h ago',
        likes: 8,
        likedByMe: false,
      },
    ],
    channels: [
      {
        id: 'ch1',
        pin: 'C00148B9A',
        name: 'Tech & Mobile Dev ID',
        category: 'Technology',
        description: 'Berita terbaru seputar React Native, Laravel, NestJS, dan Supabase.',
        subscribers: 14200,
        subscribed: true,
        avatarColor: BBM_PALETTE.primaryColor,
        posts: [
          {
            id: 'cp1',
            title: 'Tips Arsitektur Chat Realtime',
            body: 'Pisahkan layer repository di klien React Native agar mudah ganti backend antara Laravel Reverb, NestJS Socket.IO, atau Supabase Realtime.',
            createdAt: '1h ago',
            likes: 124,
            comments: 18,
            likedByMe: false,
          },
        ],
      },
      {
        id: 'ch2',
        pin: 'C008821FE',
        name: 'Nostalgia BlackBerry Indonesia',
        category: 'Community',
        description: 'Komunitas pecinta UI klasik BBM, PIN, dan emoticon ikonik.',
        subscribers: 8950,
        subscribed: false,
        avatarColor: BBM_PALETTE.avatarColors[5],
        posts: [
          {
            id: 'cp2',
            title: 'Masih ingat bunyi PING!!!?',
            body: 'Fitur paling legendaris di era 2010-an: PING!!! sampai HP getar dan tanda D berubah jadi R.',
            createdAt: '3h ago',
            likes: 310,
            comments: 42,
            likedByMe: false,
          },
        ],
      },
    ],
    settings: {
      darkMode: false,
      fontSize: 'medium',
      pingVibration: true,
      showReadReceipts: true,
      backendTarget: 'nestjs',
      apiBaseUrl: getDefaultApiBaseUrl(),
    },
  };
}

export class MockBbmRepository implements IBbmRepository {
  async loadSnapshot(): Promise<BbmSnapshot> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as BbmSnapshot;
      }
    } catch {
      // Fallback to initial seed data if storage is unavailable
    }
    const initial = createInitialSnapshot();
    await this.saveSnapshot(initial);
    return initial;
  }

  async saveSnapshot(snapshot: BbmSnapshot): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore persistence failures on ephemeral environments
    }
  }

  async resetSnapshot(): Promise<BbmSnapshot> {
    const fresh = createInitialSnapshot();
    await this.saveSnapshot(fresh);
    return fresh;
  }
}

export const defaultRepository: IBbmRepository = new MockBbmRepository();
