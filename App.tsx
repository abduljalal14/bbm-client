import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BbmProvider, useBbm } from './src/context/BbmContext';
import { BBM_PALETTE } from './src/theme/colors';
import { DrawerDestination, DrawerMenu } from './src/components/DrawerMenu';
import { LoginScreen } from './src/screens/LoginScreen';
import { ChatsScreen } from './src/screens/ChatsScreen';
import { ContactsScreen } from './src/screens/ContactsScreen';
import { GroupsScreen } from './src/screens/GroupsScreen';
import { FeedsScreen } from './src/screens/FeedsScreen';
import { ConversationScreen } from './src/screens/ConversationScreen';
import { InvitesScreen } from './src/screens/InvitesScreen';
import { ChannelsScreen } from './src/screens/ChannelsScreen';
import { BroadcastScreen } from './src/screens/BroadcastScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

type MainTab = 'chats' | 'contacts' | 'groups' | 'feeds';

type ActiveRoute =
  | { name: 'main' }
  | { name: 'conversation'; conversationId: string }
  | { name: DrawerDestination };

const TABS: {
  key: MainTab;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
  { key: 'chats', label: 'Chats', icon: 'chat-outline' },
  { key: 'contacts', label: 'Contacts', icon: 'account-multiple-outline' },
  { key: 'groups', label: 'Groups', icon: 'account-group-outline' },
  { key: 'feeds', label: 'Feeds', icon: 'newspaper-variant-outline' },
];

const BbmAppShell: React.FC = () => {
  const {
    ready,
    isAuthenticated,
    socketConnected,
    snapshot,
    theme,
    refreshAll,
    loadConversationMessages,
    markConversationRead,
    openOrCreateChat,
  } = useBbm();

  const [activeTab, setActiveTab] = useState<MainTab>('chats');
  const [route, setRoute] = useState<ActiveRoute>({ name: 'main' });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={BBM_PALETTE.primaryColor} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: BBM_PALETTE.setup2Background }}>
        <StatusBar style="light" />
        <LoginScreen />
      </SafeAreaView>
    );
  }

  const openConversation = (conversationId: string) => {
    markConversationRead(conversationId);
    void loadConversationMessages(conversationId);
    setRoute({ name: 'conversation', conversationId });
  };

  const handleStartChat = async (contactId: string, isPrivate = false) => {
    const convId = await openOrCreateChat(contactId, isPrivate);
    if (convId) {
      openConversation(convId);
    }
  };

  const totalUnread = snapshot.conversations.reduce(
    (sum, c) => sum + c.unreadCount,
    0
  );

  const renderOverlayScreen = () => {
    if (route.name === 'conversation') {
      return (
        <ConversationScreen
          conversationId={route.conversationId}
          onBack={() => setRoute({ name: 'main' })}
        />
      );
    }
    if (route.name === 'invites') {
      return <InvitesScreen onBack={() => setRoute({ name: 'main' })} />;
    }
    if (route.name === 'channels') {
      return <ChannelsScreen onBack={() => setRoute({ name: 'main' })} />;
    }
    if (route.name === 'broadcast') {
      return <BroadcastScreen onBack={() => setRoute({ name: 'main' })} />;
    }
    if (route.name === 'profile') {
      return <ProfileScreen onBack={() => setRoute({ name: 'main' })} />;
    }
    if (route.name === 'settings') {
      return <SettingsScreen onBack={() => setRoute({ name: 'main' })} />;
    }
    return null;
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.toolbarBg }]}>
      <StatusBar style="light" />

      {route.name !== 'main' ? (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
          {renderOverlayScreen()}
        </View>
      ) : (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
          {/* Classic BBM Toolbar (toolbar_main.xml) */}
          <View style={[styles.toolbar, { backgroundColor: theme.toolbarBg }]}>
            <TouchableOpacity
              style={styles.toolbarBtn}
              onPress={() => setDrawerOpen(true)}
            >
              <MaterialCommunityIcons name="menu" size={25} color="#ffffff" />
            </TouchableOpacity>

            {searchOpen ? (
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search BBM..."
                placeholderTextColor="#c8ebfa"
                autoFocus
                style={styles.searchInput}
              />
            ) : (
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 6, gap: 6 }}>
                <Text style={styles.toolbarTitle}>
                  BBM • {TABS.find((t) => t.key === activeTab)?.label}
                </Text>
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: socketConnected ? '#58c473' : '#f7941e',
                  }}
                />
              </View>
            )}

            <TouchableOpacity
              style={styles.toolbarBtn}
              onPress={() => void refreshAll()}
            >
              <MaterialCommunityIcons name="refresh" size={22} color="#ffffff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.toolbarBtn}
              onPress={() => {
                if (searchOpen) {
                  setSearchQuery('');
                  setSearchOpen(false);
                } else {
                  setSearchOpen(true);
                }
              }}
            >
              <MaterialCommunityIcons
                name={searchOpen ? 'close' : 'magnify'}
                size={23}
                color="#ffffff"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.toolbarBtn}
              onPress={() => setRoute({ name: 'invites' })}
            >
              <MaterialCommunityIcons name="account-plus-outline" size={23} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {/* Classic BBM Top Tab Bar (BbmTablayout in fragment_main_activity.xml) */}
          <View
            style={[
              styles.tabBar,
              {
                backgroundColor: theme.tabBarBg,
                borderBottomColor: theme.divider,
              },
            ]}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.tabItem,
                    active && {
                      borderBottomWidth: 3,
                      borderBottomColor: theme.tabActive,
                    },
                  ]}
                  onPress={() => setActiveTab(tab.key)}
                >
                  <View style={styles.tabIconWrap}>
                    <MaterialCommunityIcons
                      name={tab.icon}
                      size={22}
                      color={active ? theme.tabActive : theme.tabInactive}
                    />
                    {tab.key === 'chats' && totalUnread > 0 && (
                      <View style={styles.tabBadge}>
                        <Text style={styles.tabBadgeText}>{totalUnread}</Text>
                      </View>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.tabLabel,
                      { color: active ? theme.tabActive : theme.tabInactive },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Active Tab Content */}
          <View style={{ flex: 1 }}>
            {activeTab === 'chats' && (
              <ChatsScreen
                searchQuery={searchQuery}
                onOpenConversation={openConversation}
                onOpenBroadcast={() => setRoute({ name: 'broadcast' })}
              />
            )}
            {activeTab === 'contacts' && (
              <ContactsScreen
                searchQuery={searchQuery}
                onStartChat={(cid, isPriv) => void handleStartChat(cid, isPriv)}
                onOpenInvites={() => setRoute({ name: 'invites' })}
              />
            )}
            {activeTab === 'groups' && (
              <GroupsScreen onOpenGroupChat={openConversation} />
            )}
            {activeTab === 'feeds' && <FeedsScreen />}
          </View>

          <DrawerMenu
            visible={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            onNavigate={(dest) => setRoute({ name: dest })}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <BbmProvider>
        <BbmAppShell />
      </BbmProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    height: 54,
    elevation: 3,
  },
  toolbarBtn: {
    padding: 8,
  },
  toolbarTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  searchInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 16,
    marginLeft: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.6)',
    paddingVertical: 4,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabIconWrap: {
    position: 'relative',
  },
  tabBadge: {
    position: 'absolute',
    right: -10,
    top: -4,
    backgroundColor: BBM_PALETTE.callHangupRed,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeText: {
    color: '#ffffff',
    fontSize: 9.5,
    fontWeight: '800',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
});
