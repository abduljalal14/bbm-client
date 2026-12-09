import React, { useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { BBM_ICONS } from '../assets/bbmAssets';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';
import { Avatar } from '../components/Avatar';

export const FeedsScreen: React.FC = () => {
  const { snapshot, theme, postFeedStatus, toggleFeedLike } = useBbm();
  const [statusInput, setStatusInput] = useState('');

  const handlePost = () => {
    if (!statusInput.trim()) return;
    postFeedStatus(statusInput);
    setStatusInput('');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.feedsBg }]}>
      {/* Classic "What's on your mind?" composer */}
      <View
        style={[
          styles.composer,
          { backgroundColor: theme.cardBg, borderBottomColor: theme.divider },
        ]}
      >
        <Avatar
          name={snapshot.user.displayName}
          color={snapshot.user.avatarColor}
          avatarIndex={snapshot.user.avatarIndex}
          size={40}
          square
        />
        <TextInput
          value={statusInput}
          onChangeText={setStatusInput}
          placeholder="What's on your mind?"
          placeholderTextColor={theme.inputHint}
          style={[styles.input, { color: theme.textPrimary }]}
        />
        <TouchableOpacity
          style={[
            styles.postBtn,
            { opacity: statusInput.trim() ? 1 : 0.45 },
          ]}
          disabled={!statusInput.trim()}
          onPress={handlePost}
        >
          <Text style={styles.postBtnText}>Post</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={snapshot.feeds}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 10, gap: 10 }}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
            <View style={styles.cardHeader}>
              <Avatar
                name={item.authorName}
                color={item.authorAvatarColor}
                avatarIndex={item.authorAvatarIndex}
                size={42}
                square
              />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.author, { color: theme.textPrimary }]}>
                  {item.authorName}
                </Text>
                <Text style={[styles.time, { color: theme.timestamp }]}>
                  {item.createdAt}
                </Text>
              </View>
              {item.type === 'music' && (
                <Image
                  source={BBM_ICONS.msgMusic}
                  style={{ width: 20, height: 20 }}
                  resizeMode="contain"
                />
              )}
            </View>

            <Text style={[styles.content, { color: theme.textPrimary }]}>
              {item.content}
            </Text>

            <View style={[styles.actions, { borderTopColor: theme.divider }]}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => toggleFeedLike(item.id)}
              >
                <Image
                  source={item.likedByMe ? BBM_ICONS.feedsLikeSelected : BBM_ICONS.feedsLike}
                  style={{ width: 18, height: 18 }}
                  resizeMode="contain"
                />
                <Text
                  style={[
                    styles.actionText,
                    {
                      color: item.likedByMe
                        ? BBM_PALETTE.primaryColor
                        : theme.textSecondary,
                    },
                  ]}
                >
                  Like {item.likes > 0 ? `(${item.likes})` : ''}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 6,
  },
  postBtn: {
    backgroundColor: BBM_PALETTE.primaryColor,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 4,
  },
  postBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  card: {
    borderRadius: 6,
    padding: 12,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  author: {
    fontSize: 15,
    fontWeight: '700',
  },
  time: {
    fontSize: 12,
    marginTop: 1,
  },
  content: {
    fontSize: 14.5,
    marginTop: 10,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
