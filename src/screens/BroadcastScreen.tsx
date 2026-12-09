import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';
import { Avatar } from '../components/Avatar';

interface BroadcastScreenProps {
  onBack: () => void;
}

export const BroadcastScreen: React.FC<BroadcastScreenProps> = ({ onBack }) => {
  const { snapshot, theme, sendBroadcast } = useBbm();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSend = async () => {
    if (selectedIds.length === 0 || !message.trim()) {
      Alert.alert('Lengkapi Broadcast', 'Pilih minimal 1 kontak dan tulis pesan.');
      return;
    }
    await sendBroadcast(selectedIds, message);
    Alert.alert(
      'Broadcast Sent',
      `Pesan broadcast dikirim ke ${selectedIds.length} kontak.`
    );
    onBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.toolbar, { backgroundColor: theme.toolbarBg }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>
          New Broadcast ({selectedIds.length})
        </Text>
      </View>

      <View
        style={[
          styles.composer,
          { backgroundColor: theme.surface, borderBottomColor: theme.divider },
        ]}
      >
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Tulis pesan broadcast ke kontak terpilih..."
          placeholderTextColor={theme.inputHint}
          multiline
          style={[
            styles.input,
            { color: theme.broadcastText, borderColor: theme.divider },
          ]}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <MaterialCommunityIcons name="broadcast" size={18} color="#ffffff" />
          <Text style={styles.sendBtnText}>Send Broadcast</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={snapshot.contacts}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => {
          const checked = selectedIds.includes(item.id);
          return (
            <TouchableOpacity
              style={[
                styles.row,
                { borderBottomColor: theme.divider, backgroundColor: theme.surface },
              ]}
              onPress={() => toggleSelect(item.id)}
            >
              <MaterialCommunityIcons
                name={checked ? 'checkbox-marked' : 'checkbox-blank-outline'}
                size={22}
                color={checked ? BBM_PALETTE.primaryColor : theme.textSecondary}
              />
              <View style={{ marginLeft: 12 }}>
                <Avatar
                  name={item.displayName}
                  color={item.avatarColor}
                  size={40}
                  square
                />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.name, { color: theme.textPrimary }]}>
                  {item.displayName}
                </Text>
                <Text style={{ fontSize: 12, color: theme.timestamp }}>
                  PIN {item.bbmPin}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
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
  composer: {
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    minHeight: 72,
    fontSize: 14.5,
    textAlignVertical: 'top',
  },
  sendBtn: {
    flexDirection: 'row',
    backgroundColor: BBM_PALETTE.primaryColor,
    paddingVertical: 11,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sendBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  name: { fontSize: 15, fontWeight: '600' },
});
