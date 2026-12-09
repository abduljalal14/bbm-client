import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';
import { Avatar } from '../components/Avatar';

interface ChannelsScreenProps {
  onBack: () => void;
}

export const ChannelsScreen: React.FC<ChannelsScreenProps> = ({ onBack }) => {
  const { snapshot, theme, toggleChannelSubscription, toggleChannelPostLike } = useBbm();

  return (
    <View style={[styles.container, { backgroundColor: theme.feedsBg }]}>
      <View style={[styles.toolbar, { backgroundColor: theme.toolbarBg }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>BBM Channels</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }}>
        {snapshot.channels.map((ch) => (
          <View key={ch.id} style={[styles.card, { backgroundColor: theme.cardBg }]}>
            <View style={styles.header}>
              <Avatar name={ch.name} color={ch.avatarColor} size={48} square />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.name, { color: theme.textPrimary }]}>
                  {ch.name}
                </Text>
                <Text style={{ fontSize: 12, color: BBM_PALETTE.customPinColor }}>
                  {ch.pin} • {ch.category} • {ch.subscribers.toLocaleString()} subscribers
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.subBtn,
                  {
                    backgroundColor: ch.subscribed
                      ? theme.divider
                      : BBM_PALETTE.primaryColor,
                  },
                ]}
                onPress={() => toggleChannelSubscription(ch.id)}
              >
                <Text
                  style={{
                    color: ch.subscribed ? theme.textPrimary : '#ffffff',
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  {ch.subscribed ? 'Joined' : 'Join'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
              {ch.description}
            </Text>

            {ch.posts.map((post) => (
              <View
                key={post.id}
                style={[styles.postBox, { borderTopColor: theme.divider }]}
              >
                <Text style={[styles.postTitle, { color: theme.textPrimary }]}>
                  {post.title}
                </Text>
                <Text style={[styles.postBody, { color: theme.textSecondary }]}>
                  {post.body}
                </Text>
                <View style={styles.postMeta}>
                  <Text style={{ fontSize: 11.5, color: theme.timestamp }}>
                    {post.createdAt}
                  </Text>
                  <TouchableOpacity
                    style={styles.likeBtn}
                    onPress={() => toggleChannelPostLike(ch.id, post.id)}
                  >
                    <MaterialCommunityIcons
                      name={post.likedByMe ? 'thumb-up' : 'thumb-up-outline'}
                      size={16}
                      color={
                        post.likedByMe
                          ? BBM_PALETTE.primaryColor
                          : theme.textSecondary
                      }
                    />
                    <Text style={{ fontSize: 12, color: theme.textSecondary }}>
                      {post.likes}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 13,
    gap: 10,
  },
  backBtn: { padding: 4 },
  toolbarTitle: { color: '#ffffff', fontSize: 18, fontWeight: '700' },
  card: {
    borderRadius: 6,
    padding: 14,
    elevation: 1,
    gap: 10,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '700' },
  subBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  postBox: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
    gap: 4,
  },
  postTitle: { fontSize: 14.5, fontWeight: '700' },
  postBody: { fontSize: 13.5, lineHeight: 19 },
  postMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  likeBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});
