import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';
import { BackendTarget } from '../types/bbm';

interface SettingsScreenProps {
  onBack: () => void;
}

const BACKENDS: { id: BackendTarget; label: string; hint: string }[] = [
  { id: 'mock', label: 'Local Mock (Active)', hint: 'AsyncStorage in-device' },
  { id: 'laravel', label: 'Laravel + Reverb', hint: 'REST API + WebSockets' },
  { id: 'nestjs', label: 'NestJS + Socket.IO', hint: 'REST/GraphQL + Gateway' },
  { id: 'supabase', label: 'Supabase', hint: 'Postgres + Realtime' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack }) => {
  const { snapshot, theme, updateSettings, resetDemoData } = useBbm();
  const { settings } = snapshot;

  return (
    <View style={[styles.container, { backgroundColor: theme.feedsBg }]}>
      <View style={[styles.toolbar, { backgroundColor: theme.toolbarBg }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }}>
        {/* Appearance & Chat */}
        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          <Text style={[styles.sectionTitle, { color: BBM_PALETTE.primaryColor }]}>
            Appearance & Chat
          </Text>

          <View style={styles.toggleRow}>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>
              Dark Theme (BBM DarkStyle)
            </Text>
            <Switch
              value={settings.darkMode}
              onValueChange={(v) => updateSettings({ darkMode: v })}
              trackColor={{ true: BBM_PALETTE.primaryColor }}
            />
          </View>

          <View style={styles.toggleRow}>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>
              Vibrate on PING!!!
            </Text>
            <Switch
              value={settings.pingVibration}
              onValueChange={(v) => updateSettings({ pingVibration: v })}
              trackColor={{ true: BBM_PALETTE.primaryColor }}
            />
          </View>

          <View style={styles.toggleRow}>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>
              Send Read Receipts (R)
            </Text>
            <Switch
              value={settings.showReadReceipts}
              onValueChange={(v) => updateSettings({ showReadReceipts: v })}
              trackColor={{ true: BBM_PALETTE.primaryColor }}
            />
          </View>

          <Text style={[styles.subLabel, { color: theme.timestamp }]}>Chat Font Size</Text>
          <View style={styles.chipRow}>
            {(['small', 'medium', 'large'] as const).map((sz) => (
              <TouchableOpacity
                key={sz}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      settings.fontSize === sz
                        ? BBM_PALETTE.primaryColor
                        : theme.divider,
                  },
                ]}
                onPress={() => updateSettings({ fontSize: sz })}
              >
                <Text
                  style={{
                    color: settings.fontSize === sz ? '#ffffff' : theme.textPrimary,
                    fontWeight: '600',
                    textTransform: 'capitalize',
                  }}
                >
                  {sz}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Backend Adapter Configuration */}
        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          <Text style={[styles.sectionTitle, { color: BBM_PALETTE.primaryColor }]}>
            Backend Adapter (Future Integration)
          </Text>
          <Text style={{ fontSize: 12.5, color: theme.textSecondary }}>
            Pilih target backend yang akan dihubungkan ke IBbmRepository:
          </Text>

          {BACKENDS.map((b) => {
            const selected = settings.backendTarget === b.id;
            return (
              <TouchableOpacity
                key={b.id}
                style={[
                  styles.backendRow,
                  { borderColor: selected ? BBM_PALETTE.primaryColor : theme.divider },
                ]}
                onPress={() => updateSettings({ backendTarget: b.id })}
              >
                <MaterialCommunityIcons
                  name={selected ? 'radiobox-marked' : 'radiobox-blank'}
                  size={20}
                  color={selected ? BBM_PALETTE.primaryColor : theme.textSecondary}
                />
                <View style={{ marginLeft: 10 }}>
                  <Text style={{ color: theme.textPrimary, fontWeight: '600' }}>
                    {b.label}
                  </Text>
                  <Text style={{ color: theme.timestamp, fontSize: 11.5 }}>
                    {b.hint}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}

          <Text style={[styles.subLabel, { color: theme.timestamp }]}>API Base URL</Text>
          <TextInput
            value={settings.apiBaseUrl}
            onChangeText={(v) => updateSettings({ apiBaseUrl: v })}
            autoCapitalize="none"
            style={[
              styles.input,
              { color: theme.textPrimary, borderColor: theme.divider },
            ]}
          />
        </View>

        {/* Reset Demo Data */}
        <TouchableOpacity
          style={styles.resetBtn}
          onPress={() =>
            Alert.alert('Reset Demo Data', 'Kembalikan semua chat dan kontak ke data awal?', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Reset',
                style: 'destructive',
                onPress: () => {
                  void resetDemoData();
                },
              },
            ])
          }
        >
          <Text style={styles.resetBtnText}>Reset Local Demo Data</Text>
        </TouchableOpacity>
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
    gap: 10,
    elevation: 1,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', textTransform: 'uppercase' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  rowLabel: { fontSize: 14.5 },
  subLabel: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 4 },
  backendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderRadius: 5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13.5,
  },
  resetBtn: {
    backgroundColor: BBM_PALETTE.callHangupRed,
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  resetBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
});
