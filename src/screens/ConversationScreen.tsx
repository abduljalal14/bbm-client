import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BBM_ICONS } from '../assets/bbmAssets';
import { BBM_EMOTICONS } from '../assets/emoticons';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';
import { Message } from '../types/bbm';
import { Avatar } from '../components/Avatar';
import { RichMessageText } from '../components/RichMessageText';

interface ConversationScreenProps {
  conversationId: string;
  onBack: () => void;
}

function hashColorIndex(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % BBM_PALETTE.groupBubbleColors.length;
  }
  return Math.abs(hash);
}

export const ConversationScreen: React.FC<ConversationScreenProps> = ({
  conversationId,
  onBack,
}) => {
  const {
    snapshot,
    theme,
    chatFontSizePx,
    sendMessage,
    sendPing,
    retractMessage,
  } = useBbm();

  const [input, setInput] = useState('');
  const [showEmoticons, setShowEmoticons] = useState(false);
  const [timedSeconds, setTimedSeconds] = useState<number | null>(null);
  const listRef = useRef<FlatList<Message>>(null);

  const conversation = snapshot.conversations.find((c) => c.id === conversationId);
  const messages = snapshot.messagesByConversation[conversationId] ?? [];

  const isPrivate = conversation?.type === 'private';
  const isGroup = conversation?.type === 'group';

  const toolbarColor = isPrivate ? BBM_PALETTE.privateChatToolbar : theme.toolbarBg;

  const participantStatus = useMemo(() => {
    if (!conversation) return '';
    if (isGroup) return `${conversation.participantIds.length + 1} participants`;
    const contact = snapshot.contacts.find((c) =>
      conversation.participantIds.includes(c.id)
    );
    return contact ? `${contact.lastSeen} • PIN ${contact.bbmPin}` : '';
  }, [conversation, isGroup, snapshot.contacts]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const textToSend = input;
    setInput('');
    if (timedSeconds) {
      const secs = timedSeconds;
      setTimedSeconds(null);
      await sendMessage(conversationId, textToSend, 'timed', { timedSeconds: secs });
    } else {
      await sendMessage(conversationId, textToSend, 'text');
    }
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
  };

  const cycleTimer = () => {
    setTimedSeconds((prev) => {
      if (prev === null) return 5;
      if (prev === 5) return 10;
      if (prev === 10) return 30;
      return null;
    });
  };

  const handleLongPress = (msg: Message) => {
    if (!msg.isOutgoing || msg.retracted || msg.kind === 'system') return;
    Alert.alert('Message Options', 'Retract this message from the conversation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Retract Message',
        style: 'destructive',
        onPress: () => retractMessage(conversationId, msg.id),
      },
    ]);
  };

  const renderMessage = ({ item }: { item: Message }) => {
    if (item.kind === 'system') {
      return (
        <View style={styles.systemWrap}>
          <Text style={styles.systemText}>{item.text}</Text>
        </View>
      );
    }

    const isOutgoing = item.isOutgoing;
    const isPing = item.kind === 'ping';
    const isTimed = item.kind === 'timed';
    const isRetracted = item.retracted;

    const groupIdx = hashColorIndex(item.senderId);
    const bubbleBg = isOutgoing
      ? BBM_PALETTE.chatBubbleOutgoing
      : isGroup
        ? BBM_PALETTE.groupBubbleColors[groupIdx]
        : BBM_PALETTE.chatBubbleIncoming;

    const statusIcon =
      item.status === 'read'
        ? BBM_ICONS.msgRead
        : item.status === 'delivered'
          ? BBM_ICONS.msgDelivered
          : item.status === 'sent'
            ? BBM_ICONS.msgSent
            : BBM_ICONS.msgSending;

    return (
      <View
        style={[
          styles.msgRow,
          { justifyContent: isOutgoing ? 'flex-end' : 'flex-start' },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onLongPress={() => handleLongPress(item)}
          style={[
            styles.bubble,
            {
              backgroundColor: isRetracted ? theme.cardBg : bubbleBg,
              borderColor: isRetracted ? BBM_PALETTE.recallText : 'transparent',
              borderWidth: isRetracted ? 1 : 0,
            },
          ]}
        >
          {isGroup && !isOutgoing && (
            <Text
              style={[
                styles.groupSender,
                { color: BBM_PALETTE.groupHeaderColors[groupIdx] },
              ]}
            >
              {item.senderName}
            </Text>
          )}

          {isTimed && !item.expired && !isRetracted && (
            <View style={styles.timedTag}>
              <MaterialCommunityIcons
                name="timer-outline"
                size={13}
                color={
                  isOutgoing
                    ? BBM_PALETTE.ephemeralHintOutgoing
                    : BBM_PALETTE.ephemeralHintIncoming
                }
              />
              <Text
                style={[
                  styles.timedTagText,
                  {
                    color: isOutgoing
                      ? BBM_PALETTE.ephemeralHintOutgoing
                      : BBM_PALETTE.ephemeralHintIncoming,
                  },
                ]}
              >
                Timed ({item.timedSeconds ?? 10}s)
              </Text>
            </View>
          )}

          <RichMessageText
            text={item.text}
            emoticonSize={chatFontSizePx + 6}
            style={[
              styles.msgText,
              {
                fontSize: chatFontSizePx,
                color: isRetracted
                  ? BBM_PALETTE.recallText
                  : isPing
                    ? isOutgoing
                      ? '#fff0f0'
                      : BBM_PALETTE.chatBubbleAlertIncoming
                    : isOutgoing
                      ? BBM_PALETTE.chatBubbleTextOutgoing
                      : BBM_PALETTE.chatBubbleTextIncoming,
                fontWeight: isPing ? '800' : '400',
                fontStyle: isRetracted || item.expired ? 'italic' : 'normal',
              },
            ]}
          />

          <View style={styles.metaRow}>
            <Text
              style={[
                styles.msgTime,
                {
                  color: isOutgoing
                    ? 'rgba(255,255,255,0.82)'
                    : BBM_PALETTE.chatBubbleStatusIncoming,
                },
              ]}
            >
              {item.createdAt}
            </Text>
            {isOutgoing && !isRetracted && (
              <Image
                source={statusIcon}
                style={{ width: 15, height: 15 }}
                resizeMode="contain"
              />
            )}
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.conversationBg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Classic BBM Conversation Toolbar */}
      <View style={[styles.toolbar, { backgroundColor: toolbarColor }]}>
        <TouchableOpacity onPress={onBack} style={styles.toolbarBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Avatar
          name={conversation?.title.replace('Private Chat • ', '') ?? 'Chat'}
          color={conversation?.avatarColor ?? BBM_PALETTE.primaryAccent}
          avatarIndex={conversation?.avatarIndex}
          size={38}
          square
        />
        <View style={styles.toolbarInfo}>
          <Text style={styles.toolbarTitle} numberOfLines={1}>
            {conversation?.title ?? 'Conversation'}
          </Text>
          {participantStatus ? (
            <Text style={styles.toolbarSub} numberOfLines={1}>
              {participantStatus}
            </Text>
          ) : null}
        </View>
        <TouchableOpacity
          style={styles.pingHeaderBtn}
          onPress={() => {
            sendPing(conversationId);
            setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
          }}
        >
          <Text style={styles.pingHeaderText}>PING!!!</Text>
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
      />

      {/* Timed Message Active Banner */}
      {timedSeconds !== null && (
        <View style={styles.timedBanner}>
          <MaterialCommunityIcons name="timer-sand" size={16} color="#ffffff" />
          <Text style={styles.timedBannerText}>
            Timed Message aktif: pesan berikutnya hilang setelah {timedSeconds} detik
          </Text>
          <TouchableOpacity onPress={() => setTimedSeconds(null)}>
            <MaterialCommunityIcons name="close" size={18} color="#ffffff" />
          </TouchableOpacity>
        </View>
      )}

      {/* Classic BBM 200-Emoticon Picker Panel */}
      {showEmoticons && (
        <View
          style={[
            styles.emoticonPanelWrap,
            { backgroundColor: theme.surface, borderTopColor: theme.divider },
          ]}
        >
          <ScrollView contentContainerStyle={styles.emoticonPanel}>
            {BBM_EMOTICONS.map((em) => (
              <TouchableOpacity
                key={em.id}
                style={styles.emoticonBtn}
                onPress={() =>
                  setInput((prev) =>
                    prev && !prev.endsWith(' ')
                      ? `${prev} ${em.primaryText} `
                      : `${prev}${em.primaryText} `
                  )
                }
              >
                <Image
                  source={em.source}
                  style={{ width: 28, height: 28 }}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* BBM EmoticonInputPanel */}
      <View
        style={[
          styles.inputBar,
          { backgroundColor: theme.inputBg, borderTopColor: theme.divider },
        ]}
      >
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => setShowEmoticons((v) => !v)}
        >
          {showEmoticons ? (
            <MaterialCommunityIcons
              name="keyboard"
              size={24}
              color={BBM_PALETTE.primaryColor}
            />
          ) : (
            <Image
              source={BBM_ICONS.qsEmoticons}
              style={{ width: 24, height: 24 }}
              resizeMode="contain"
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconBtn} onPress={cycleTimer}>
          <Image
            source={BBM_ICONS.timer}
            style={{ width: 22, height: 22, opacity: timedSeconds ? 1 : 0.6 }}
            resizeMode="contain"
          />
        </TouchableOpacity>

        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Enter a message"
          placeholderTextColor={theme.inputHint}
          style={[styles.textInput, { color: theme.textPrimary }]}
          multiline
        />

        {input.trim() ? (
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
            <MaterialCommunityIcons name="send" size={20} color="#ffffff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() =>
              sendMessage(conversationId, '🎤 Voice Note (0:06)', 'voice_note', {
                voiceDurationSec: 6,
              })
            }
          >
            <MaterialCommunityIcons
              name="microphone"
              size={24}
              color={BBM_PALETTE.primaryColor}
            />
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 10,
    elevation: 3,
  },
  toolbarBtn: {
    padding: 6,
    marginRight: 4,
  },
  toolbarInfo: {
    flex: 1,
    marginLeft: 10,
  },
  toolbarTitle: {
    color: '#ffffff',
    fontSize: 16.5,
    fontWeight: '700',
  },
  toolbarSub: {
    color: '#dff2fc',
    fontSize: 11.5,
    marginTop: 1,
  },
  pingHeaderBtn: {
    backgroundColor: BBM_PALETTE.callHangupRed,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    marginLeft: 8,
  },
  pingHeaderText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  listContent: {
    padding: 12,
    gap: 8,
  },
  systemWrap: {
    alignSelf: 'center',
    backgroundColor: '#edf3fb',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    marginVertical: 4,
  },
  systemText: {
    color: '#4a607a',
    fontSize: 12,
    textAlign: 'center',
  },
  msgRow: {
    flexDirection: 'row',
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  groupSender: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  timedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },
  timedTagText: {
    fontSize: 11,
    fontWeight: '700',
  },
  msgText: {
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    gap: 5,
  },
  msgTime: {
    fontSize: 10.5,
  },
  receiptBox: {
    minWidth: 16,
    height: 16,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  receiptText: {
    color: '#ffffff',
    fontSize: 9.5,
    fontWeight: '800',
  },
  timedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BBM_PALETTE.primaryAccent,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 8,
  },
  timedBannerText: {
    color: '#ffffff',
    fontSize: 12,
    flex: 1,
  },
  emoticonPanelWrap: {
    height: 190,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  emoticonPanel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
  },
  emoticonBtn: {
    width: '12.5%',
    alignItems: 'center',
    paddingVertical: 8,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  iconBtn: {
    padding: 8,
  },
  textInput: {
    flex: 1,
    maxHeight: 100,
    fontSize: 15,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  sendBtn: {
    backgroundColor: BBM_PALETTE.primaryColor,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
