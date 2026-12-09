import React, { useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';
import { BbmGroup } from '../types/bbm';
import { Avatar } from '../components/Avatar';

interface GroupsScreenProps {
  onOpenGroupChat: (conversationId: string) => void;
}

export const GroupsScreen: React.FC<GroupsScreenProps> = ({ onOpenGroupChat }) => {
  const {
    snapshot,
    theme,
    toggleGroupListItem,
    addGroupListItem,
    addGroupEvent,
  } = useBbm();
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [newTask, setNewTask] = useState('');
  const [newEventTitle, setNewEventTitle] = useState('');

  const selectedGroup: BbmGroup | undefined = snapshot.groups.find(
    (g) => g.id === selectedGroupId
  );

  if (selectedGroup) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: theme.feedsBg }]}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Group Lobby Header */}
        <View style={[styles.lobbyHeader, { backgroundColor: theme.surface }]}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setSelectedGroupId(null)}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={22}
              color={BBM_PALETTE.primaryColor}
            />
            <Text style={styles.backText}>All Groups</Text>
          </TouchableOpacity>
          <View style={styles.lobbyTitleRow}>
            <Avatar
              name={selectedGroup.name}
              color={selectedGroup.avatarColor}
              size={52}
              square
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.lobbyTitle, { color: theme.textPrimary }]}>
                {selectedGroup.name}
              </Text>
              <Text style={[styles.lobbyDesc, { color: theme.textSecondary }]}>
                {selectedGroup.memberCount} members • {selectedGroup.description}
              </Text>
            </View>
          </View>
        </View>

        {/* Classic BBM Group Lobby 2x2 Quick Tiles */}
        <View style={styles.tileGrid}>
          <TouchableOpacity
            style={[styles.tile, { backgroundColor: BBM_PALETTE.primaryColor }]}
            onPress={() => onOpenGroupChat(selectedGroup.conversationId)}
          >
            <MaterialCommunityIcons name="forum-outline" size={26} color="#ffffff" />
            <Text style={styles.tileTitle}>Group Chat</Text>
            <Text style={styles.tileSub}>Open discussion</Text>
          </TouchableOpacity>

          <View style={[styles.tile, { backgroundColor: BBM_PALETTE.primaryAccent }]}>
            <MaterialCommunityIcons name="image-multiple" size={26} color="#ffffff" />
            <Text style={styles.tileTitle}>Pictures</Text>
            <Text style={styles.tileSub}>{selectedGroup.pictureCount} shared</Text>
          </View>
        </View>

        {/* Shared Group Lists Card (group_lobby_lists_header: #0092cc) */}
        <View style={[styles.sectionCard, { backgroundColor: theme.cardBg }]}>
          <View
            style={[
              styles.sectionHeader,
              { backgroundColor: BBM_PALETTE.groupLobbyListsHeader },
            ]}
          >
            <MaterialCommunityIcons name="format-list-checks" size={18} color="#ffffff" />
            <Text style={styles.sectionHeaderText}>Group Lists</Text>
          </View>

          {selectedGroup.lists.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.listRow, { borderBottomColor: theme.divider }]}
              onPress={() => toggleGroupListItem(selectedGroup.id, item.id)}
            >
              <MaterialCommunityIcons
                name={item.completed ? 'checkbox-marked' : 'checkbox-blank-outline'}
                size={21}
                color={
                  item.completed ? BBM_PALETTE.callAcceptGreen : theme.textSecondary
                }
              />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text
                  style={[
                    styles.listItemTitle,
                    {
                      color: theme.textPrimary,
                      textDecorationLine: item.completed ? 'line-through' : 'none',
                    },
                  ]}
                >
                  {item.title}
                </Text>
                <Text style={{ fontSize: 11.5, color: theme.timestamp }}>
                  Assigned to {item.assignedTo}
                </Text>
              </View>
            </TouchableOpacity>
          ))}

          <View style={styles.inlineAdd}>
            <TextInput
              value={newTask}
              onChangeText={setNewTask}
              placeholder="Add list item..."
              placeholderTextColor={theme.inputHint}
              style={[styles.inlineInput, { color: theme.textPrimary }]}
            />
            <TouchableOpacity
              style={styles.inlineAddBtn}
              onPress={() => {
                if (newTask.trim()) {
                  addGroupListItem(selectedGroup.id, newTask);
                  setNewTask('');
                }
              }}
            >
              <Text style={styles.inlineAddBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Shared Group Events Card (group_lobby_events_header: #779933) */}
        <View style={[styles.sectionCard, { backgroundColor: theme.cardBg }]}>
          <View
            style={[
              styles.sectionHeader,
              { backgroundColor: BBM_PALETTE.groupLobbyEventsHeader },
            ]}
          >
            <MaterialCommunityIcons name="calendar-month" size={18} color="#ffffff" />
            <Text style={styles.sectionHeaderText}>Group Events</Text>
          </View>

          {selectedGroup.events.map((ev) => (
            <View
              key={ev.id}
              style={[styles.eventRow, { borderBottomColor: theme.divider }]}
            >
              <Text style={[styles.eventTitle, { color: theme.textPrimary }]}>
                {ev.title}
              </Text>
              <Text style={{ fontSize: 12.5, color: theme.textSecondary, marginTop: 2 }}>
                {ev.dateLabel} • {ev.location}
              </Text>
            </View>
          ))}

          <View style={styles.inlineAdd}>
            <TextInput
              value={newEventTitle}
              onChangeText={setNewEventTitle}
              placeholder="New event title..."
              placeholderTextColor={theme.inputHint}
              style={[styles.inlineInput, { color: theme.textPrimary }]}
            />
            <TouchableOpacity
              style={[
                styles.inlineAddBtn,
                { backgroundColor: BBM_PALETTE.groupLobbyEventsHeader },
              ]}
              onPress={() => {
                if (newEventTitle.trim()) {
                  addGroupEvent(selectedGroup.id, newEventTitle, 'This Weekend', 'TBA');
                  setNewEventTitle('');
                }
              }}
            >
              <Text style={styles.inlineAddBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={snapshot.groups}
        keyExtractor={(g) => g.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.groupRow,
              { backgroundColor: theme.surface, borderBottomColor: theme.divider },
            ]}
            onPress={() => setSelectedGroupId(item.id)}
          >
            <Avatar name={item.name} color={item.avatarColor} size={50} square />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.groupName, { color: theme.textPrimary }]}>
                {item.name}
              </Text>
              <Text
                style={[styles.groupDesc, { color: theme.textSecondary }]}
                numberOfLines={1}
              >
                {item.description}
              </Text>
              <Text style={[styles.groupMeta, { color: theme.timestamp }]}>
                {item.memberCount} members • {item.lists.length} lists •{' '}
                {item.events.length} events
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={theme.timestamp}
            />
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  groupName: { fontSize: 16, fontWeight: '600' },
  groupDesc: { fontSize: 13, marginTop: 2 },
  groupMeta: { fontSize: 11.5, marginTop: 4 },
  lobbyHeader: {
    padding: 14,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  backText: {
    color: BBM_PALETTE.primaryColor,
    fontWeight: '600',
    fontSize: 14,
  },
  lobbyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lobbyTitle: { fontSize: 18, fontWeight: '700' },
  lobbyDesc: { fontSize: 12.5, marginTop: 3 },
  tileGrid: {
    flexDirection: 'row',
    padding: 12,
    gap: 10,
  },
  tile: {
    flex: 1,
    borderRadius: 6,
    padding: 14,
    gap: 4,
  },
  tileTitle: { color: '#ffffff', fontSize: 15, fontWeight: '700', marginTop: 4 },
  tileSub: { color: '#e2f4fc', fontSize: 12 },
  sectionCard: {
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 6,
    overflow: 'hidden',
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  sectionHeaderText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  listItemTitle: { fontSize: 14 },
  eventRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  eventTitle: { fontSize: 14.5, fontWeight: '600' },
  inlineAdd: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 8,
  },
  inlineInput: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 14,
  },
  inlineAddBtn: {
    backgroundColor: BBM_PALETTE.primaryColor,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 4,
  },
  inlineAddBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
});
