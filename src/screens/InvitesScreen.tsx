import React, { useState } from 'react';
import {
  Alert,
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
import { Avatar } from '../components/Avatar';

interface InvitesScreenProps {
  onBack: () => void;
}

export const InvitesScreen: React.FC<InvitesScreenProps> = ({ onBack }) => {
  const { snapshot, theme, addInviteByPin, acceptInvite, declineInvite } = useBbm();
  const [pinInput, setPinInput] = useState('');
  const [inviteMsg, setInviteMsg] = useState('Hi, please add my BBM PIN!');

  const received = snapshot.invites.filter((i) => i.direction === 'received');
  const sent = snapshot.invites.filter((i) => i.direction === 'sent');

  const handleSendInvite = async () => {
    const res = await addInviteByPin(pinInput, inviteMsg);
    if (!res.ok) {
      Alert.alert('PIN Tidak Valid', res.error ?? 'Cek kembali PIN BBM.');
      return;
    }
    setPinInput('');
    Alert.alert('Invite Sent', 'Permintaan pertemanan BBM PIN berhasil dikirim.');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.feedsBg }]}>
      <View style={[styles.toolbar, { backgroundColor: theme.toolbarBg }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>Invites & BBM PIN</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }}>
        {/* My BBM PIN Card */}
        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          <View style={styles.pinHeader}>
            <MaterialCommunityIcons
              name="qrcode"
              size={44}
              color={BBM_PALETTE.customPinColor}
            />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={{ fontSize: 12, color: theme.timestamp }}>MY BBM PIN</Text>
              <Text style={styles.myPin}>{snapshot.user.bbmPin}</Text>
              <Text style={{ fontSize: 12, color: theme.textSecondary }}>
                Bagikan PIN ini agar teman bisa menambahkan Anda di BBM.
              </Text>
            </View>
          </View>
        </View>

        {/* Add by PIN */}
        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Invite by PIN
          </Text>
          <TextInput
            value={pinInput}
            onChangeText={setPinInput}
            placeholder="Masukkan 8-digit BBM PIN (cth: 7A3F91C0)"
            placeholderTextColor={theme.inputHint}
            autoCapitalize="characters"
            maxLength={8}
            style={[
              styles.input,
              { color: theme.textPrimary, borderColor: theme.divider },
            ]}
          />
          <TextInput
            value={inviteMsg}
            onChangeText={setInviteMsg}
            placeholder="Pesan undangan"
            placeholderTextColor={theme.inputHint}
            style={[
              styles.input,
              { color: theme.textPrimary, borderColor: theme.divider },
            ]}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSendInvite}>
            <Text style={styles.sendBtnText}>Send BBM Invite</Text>
          </TouchableOpacity>
        </View>

        {/* Received Invites */}
        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Received Invites ({received.length})
          </Text>
          {received.length === 0 ? (
            <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
              Tidak ada undangan masuk.
            </Text>
          ) : (
            received.map((inv) => (
              <View
                key={inv.id}
                style={[styles.invRow, { borderTopColor: theme.divider }]}
              >
                <Avatar name={inv.displayName} color={inv.avatarColor} size={42} square />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={[styles.invName, { color: theme.textPrimary }]}>
                    {inv.displayName} ({inv.bbmPin})
                  </Text>
                  <Text style={{ color: theme.textSecondary, fontSize: 12.5 }}>
                    {inv.message}
                  </Text>
                  <View style={styles.invActions}>
                    <TouchableOpacity
                      style={[
                        styles.smallBtn,
                        { backgroundColor: BBM_PALETTE.callAcceptGreen },
                      ]}
                      onPress={() => acceptInvite(inv.id)}
                    >
                      <Text style={styles.smallBtnText}>Accept</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.smallBtn,
                        { backgroundColor: BBM_PALETTE.callHangupRed },
                      ]}
                      onPress={() => declineInvite(inv.id)}
                    >
                      <Text style={styles.smallBtnText}>Decline</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Sent Invites */}
        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Sent Pending ({sent.length})
          </Text>
          {sent.length === 0 ? (
            <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
              Tidak ada undangan terkirim.
            </Text>
          ) : (
            sent.map((inv) => (
              <View
                key={inv.id}
                style={[styles.invRow, { borderTopColor: theme.divider }]}
              >
                <Avatar name={inv.displayName} color={inv.avatarColor} size={40} square />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={[styles.invName, { color: theme.textPrimary }]}>
                    {inv.displayName}
                  </Text>
                  <Text style={{ color: theme.timestamp, fontSize: 12 }}>
                    PIN {inv.bbmPin} • {inv.createdAt}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => declineInvite(inv.id)}>
                  <Text style={{ color: BBM_PALETTE.callHangupRed, fontWeight: '600' }}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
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
  pinHeader: { flexDirection: 'row', alignItems: 'center' },
  myPin: {
    fontSize: 22,
    fontWeight: '800',
    color: BBM_PALETTE.customPinColor,
    letterSpacing: 1.5,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  sendBtn: {
    backgroundColor: BBM_PALETTE.primaryColor,
    paddingVertical: 11,
    borderRadius: 5,
    alignItems: 'center',
  },
  sendBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  invRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  invName: { fontSize: 14.5, fontWeight: '600' },
  invActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  smallBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 4 },
  smallBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 12.5 },
});
