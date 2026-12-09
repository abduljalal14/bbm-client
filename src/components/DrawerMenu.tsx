import React from 'react';
import {
  Image,
  ImageSourcePropType,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BBM_ICONS } from '../assets/bbmAssets';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';
import { Avatar } from './Avatar';

export type DrawerDestination =
  | 'profile'
  | 'invites'
  | 'channels'
  | 'broadcast'
  | 'settings';

interface DrawerMenuProps {
  visible: boolean;
  onClose: () => void;
  onNavigate: (dest: DrawerDestination) => void;
}

export const DrawerMenu: React.FC<DrawerMenuProps> = ({
  visible,
  onClose,
  onNavigate,
}) => {
  const { snapshot, theme, signOut } = useBbm();
  const { user, invites } = snapshot;
  const receivedCount = invites.filter((i) => i.direction === 'received').length;

  const items: {
    key: DrawerDestination;
    label: string;
    icon: ImageSourcePropType;
    badge?: number;
  }[] = [
    { key: 'invites', label: 'Invites & BBM PIN', icon: BBM_ICONS.drawerInvite, badge: receivedCount },
    { key: 'channels', label: 'BBM Channels', icon: BBM_ICONS.drawerChannels },
    { key: 'broadcast', label: 'New Broadcast Message', icon: BBM_ICONS.menuBroadcast },
    { key: 'profile', label: 'My Profile & Status', icon: BBM_ICONS.contactDefault },
    { key: 'settings', label: 'Settings', icon: BBM_ICONS.drawerSettings },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.drawer, { backgroundColor: theme.drawerBg }]}>
          {/* BBM Drawer Profile Header */}
          <TouchableOpacity
            style={[styles.header, { backgroundColor: theme.drawerHeaderBg }]}
            onPress={() => {
              onClose();
              onNavigate('profile');
            }}
          >
            <Avatar
              name={user.displayName}
              color={BBM_PALETTE.primaryColor}
              avatarIndex={user.avatarIndex}
              size={58}
              status={user.availability}
              square
            />
            <Text style={styles.name}>{user.displayName}</Text>
            <Text style={styles.status} numberOfLines={1}>
              {user.statusMessage}
            </Text>
            <View style={styles.pinBadge}>
              <MaterialCommunityIcons name="qrcode" size={14} color="#ffffff" />
              <Text style={styles.pinText}>PIN: {user.bbmPin}</Text>
            </View>
          </TouchableOpacity>

          {/* Drawer Items */}
          <View style={styles.menuList}>
            {items.map((item) => (
              <TouchableOpacity
                key={item.key}
                style={styles.menuItem}
                onPress={() => {
                  onClose();
                  onNavigate(item.key);
                }}
              >
                <Image
                  source={item.icon}
                  style={{ width: 22, height: 22 }}
                  resizeMode="contain"
                />
                <Text style={[styles.menuLabel, { color: theme.textPrimary }]}>
                  {item.label}
                </Text>
                {item.badge ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.footer, { borderTopColor: theme.divider }]}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                onClose();
                signOut();
              }}
            >
              <MaterialCommunityIcons name="logout" size={22} color={BBM_PALETTE.callHangupRed} />
              <Text style={[styles.menuLabel, { color: BBM_PALETTE.callHangupRed }]}>
                Sign Out
              </Text>
            </TouchableOpacity>
            <Text style={[styles.versionText, { color: theme.timestamp }]}>
              BBM Client (RN) • Inspired by v2.13.1.14
            </Text>
          </View>
        </View>
        <Pressable style={styles.outside} onPress={onClose} />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  drawer: {
    width: 285,
    height: '100%',
    elevation: 8,
  },
  outside: {
    flex: 1,
  },
  header: {
    paddingTop: 48,
    paddingBottom: 18,
    paddingHorizontal: 18,
  },
  name: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
  },
  status: {
    color: '#a3cde6',
    fontSize: 13,
    marginTop: 2,
  },
  pinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 10,
    gap: 5,
  },
  pinText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  menuList: {
    flex: 1,
    paddingTop: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 16,
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  badge: {
    backgroundColor: BBM_PALETTE.callHangupRed,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  footer: {
    borderTopWidth: 1,
    paddingBottom: 20,
  },
  versionText: {
    fontSize: 11,
    paddingHorizontal: 18,
    marginTop: 4,
  },
});
