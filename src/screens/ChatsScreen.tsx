import React from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BBM_ICONS } from '../assets/bbmAssets';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';
import { Conversation, MessageStatus } from '../types/bbm';
import { Avatar } from '../components/Avatar';

interface ChatsScreenProps {
  searchQuery: string;
  onOpenConversation: (conversationId: string) => void;
  onOpenBroadcast: () => void;
}

function StatusBadge({ status }: { status?: MessageStatus }) {
  if (!status) return null;
  const iconSource =
    status === 'read'
      ? BBM_ICONS.msgRead
      : status === 'delivered'
        ? BBM_ICONS.msgDelivered
        : status === 'sent'
          ? BBM_ICONS.msgSent
          : BBM_ICONS.msgSending;
  return (
    <Image
      source={iconSource}
      style={{ width: 16, height: 16 }}
      resizeMode="contain"
    />
  );
}

export const ChatsScreen: React.FC<ChatsScreenProps> = ({
  searchQuery,
  onOpenConversation,
  onOpenBroadcast,
}) => {
  const { snapshot, theme } = useBbm();
  const q = searchQuery.trim().toLowerCase();

  const items = snapshot.conversations.filter(
    (c) =>
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.lastMessageText.toLowerCase().includes(q)
  );

  const renderItem = ({ item }: { item: Conversation }) => {
    const isPing = item.lastMessageKind === 'ping';
    const isBroadcast = item.lastMessageKind === 'broadcast';
    return (
      <TouchableOpacity
        style={[
          styles.row,
          { backgroundColor: theme.surface, borderBottomColor: theme.divider },
        ]}
        onPress={() => onOpenConversation(item.id)}
      >
        <Avatar
          name={item.title.replace('Private Chat • ', '')}
          color={item.avatarColor}
          avatarIndex={item.avatarIndex}
          size={48}
          square
        />
        <View style={styles.body}>
          <View style={styles.topRow}>
            <View style={styles.titleWrap}>
              {item.type === 'private' && (
                <Image
                  source={BBM_ICONS.privateChat}
                  style={{ width: 15, height: 15, marginRight: 4 }}
                  resizeMode="contain"
                />
              )}
              {item.type === 'group' && (
                <Image
                  source={BBM_ICONS.groupBadge}
                  style={{ width: 15, height: 15, marginRight: 4 }}
                  resizeMode="contain"
                />
              )}
              <Text
                style={[styles.title, { color: theme.textPrimary }]}
                numberOfLines={1}
              >
                {item.title}
              </Text>
            </View>
            <Text style={[styles.time, { color: theme.timestamp }]}>
              {item.lastMessageTime}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.previewWrap}>
              {item.lastMessageOutgoing && (
                <StatusBadge status={item.lastMessageStatus} />
              )}
              {isPing && (
                <Image
                  source={BBM_ICONS.msgPing}
                  style={{ width: 15, height: 15 }}
                  resizeMode="contain"
                />
              )}
              <Text
                style={[
                  styles.preview,
                  {
                    color: isPing
                      ? BBM_PALETTE.chatBubbleAlertIncoming
                      : isBroadcast
                        ? theme.broadcastText
                        : theme.textSecondary,
                    fontWeight: isPing ? '700' : '400',
                  },
                ]}
                numberOfLines={1}
              >
                {item.lastMessageText}
              </Text>
            </View>
            {item.unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{item.unreadCount}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="chat-outline"
              size={44}
              color={BBM_PALETTE.primaryColor}
            />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Belum ada chat yang cocok.
            </Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={onOpenBroadcast}>
        <MaterialCommunityIcons name="broadcast" size={24} color="#ffffff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  body: {
    flex: 1,
    marginLeft: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  time: {
    fontSize: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  previewWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
    gap: 6,
  },
  preview: {
    fontSize: 13.5,
    flex: 1,
  },
  statusBadge: {
    width: 17,
    height: 17,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  unreadBadge: {
    backgroundColor: BBM_PALETTE.callHangupRed,
    minWidth: 21,
    height: 21,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 72,
    gap: 10,
  },
  emptyText: { fontSize: 14 },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 20,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: BBM_PALETTE.primaryColor,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
});
