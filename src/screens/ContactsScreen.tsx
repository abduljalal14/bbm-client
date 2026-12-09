import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';
import { Contact } from '../types/bbm';
import { Avatar } from '../components/Avatar';

interface ContactsScreenProps {
  searchQuery: string;
  onStartChat: (contactId: string, isPrivate?: boolean) => void;
  onOpenInvites: () => void;
}

export const ContactsScreen: React.FC<ContactsScreenProps> = ({
  searchQuery,
  onStartChat,
  onOpenInvites,
}) => {
  const { snapshot, theme } = useBbm();
  const q = searchQuery.trim().toLowerCase();

  const contacts = snapshot.contacts.filter(
    (c) =>
      !q ||
      c.displayName.toLowerCase().includes(q) ||
      c.bbmPin.toLowerCase().includes(q) ||
      c.statusMessage.toLowerCase().includes(q)
  );

  const renderItem = ({ item }: { item: Contact }) => (
    <TouchableOpacity
      style={[
        styles.row,
        { backgroundColor: theme.surface, borderBottomColor: theme.divider },
      ]}
      onPress={() => onStartChat(item.id, false)}
    >
      <Avatar
        name={item.displayName}
        color={item.avatarColor}
        avatarIndex={item.avatarIndex}
        size={46}
        status={item.availability}
        square
      />
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: theme.textPrimary }]} numberOfLines={1}>
            {item.displayName}
          </Text>
          <Text style={[styles.pin, { color: BBM_PALETTE.customPinColor }]}>
            {item.bbmPin}
          </Text>
        </View>
        <Text
          style={[styles.status, { color: theme.textSecondary }]}
          numberOfLines={1}
        >
          {item.statusMessage}
        </Text>
        {item.listeningTo ? (
          <View style={styles.musicRow}>
            <MaterialCommunityIcons
              name="music-note"
              size={12}
              color={BBM_PALETTE.primaryColor}
            />
            <Text style={[styles.musicText, { color: theme.timestamp }]} numberOfLines={1}>
              {item.listeningTo}
            </Text>
          </View>
        ) : null}
      </View>

      <TouchableOpacity
        style={styles.privateBtn}
        onPress={() => onStartChat(item.id, true)}
        accessibilityLabel="Start Private Chat"
      >
        <MaterialCommunityIcons
          name="lock-outline"
          size={19}
          color={theme.textSecondary}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <TouchableOpacity
        style={[
          styles.addBanner,
          { backgroundColor: theme.tabBarBg, borderBottomColor: theme.divider },
        ]}
        onPress={onOpenInvites}
      >
        <MaterialCommunityIcons
          name="account-plus"
          size={20}
          color={BBM_PALETTE.primaryColor}
        />
        <Text style={[styles.addBannerText, { color: BBM_PALETTE.primaryColor }]}>
          Invite Contact by BBM PIN / Barcode
        </Text>
        <MaterialCommunityIcons
          name="chevron-right"
          size={20}
          color={theme.timestamp}
        />
      </TouchableOpacity>

      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ color: theme.textSecondary }}>
              Kontak tidak ditemukan.
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  addBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  addBannerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 15.5,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  pin: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  status: {
    fontSize: 13,
    marginTop: 2,
  },
  musicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 3,
  },
  musicText: {
    fontSize: 11.5,
    fontStyle: 'italic',
  },
  privateBtn: {
    padding: 8,
    marginLeft: 4,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 56,
  },
});
