import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BBM_DEFAULT_AVATARS } from '../assets/bbmAssets';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';
import { AvailabilityStatus } from '../types/bbm';
import { Avatar } from '../components/Avatar';

interface ProfileScreenProps {
  onBack: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ onBack }) => {
  const { snapshot, theme, updateProfile } = useBbm();
  const [name, setName] = useState(snapshot.user.displayName);
  const [status, setStatus] = useState(snapshot.user.statusMessage);
  const [listeningTo, setListeningTo] = useState(snapshot.user.listeningTo ?? '');
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    snapshot.user.availability
  );
  const [avatarIndex, setAvatarIndex] = useState<number>(
    snapshot.user.avatarIndex ?? 0
  );

  const handleSave = () => {
    updateProfile({
      displayName: name.trim() || snapshot.user.displayName,
      statusMessage: status.trim(),
      listeningTo: listeningTo.trim() || undefined,
      availability,
      avatarIndex,
    });
    Alert.alert('Profile Updated', 'Perubahan profil BBM berhasil disimpan.');
    onBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.feedsBg }]}>
      <View style={[styles.toolbar, { backgroundColor: theme.toolbarBg }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>My Profile</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, gap: 14 }}>
        <View style={[styles.hero, { backgroundColor: BBM_PALETTE.primaryAccent }]}>
          <Avatar
            name={name}
            color={BBM_PALETTE.primaryColor}
            avatarIndex={avatarIndex}
            size={68}
            status={availability}
            square
          />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.heroName}>{name}</Text>
            <Text style={styles.heroPin}>PIN: {snapshot.user.bbmPin}</Text>
            <Text style={styles.heroEmail}>{snapshot.user.email}</Text>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          <Text style={[styles.label, { color: theme.timestamp }]}>
            Choose BBM Default Avatar
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
          >
            {BBM_DEFAULT_AVATARS.map((src, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => setAvatarIndex(idx)}
                style={{
                  borderWidth: 2.5,
                  borderColor:
                    avatarIndex === idx ? BBM_PALETTE.primaryColor : 'transparent',
                  borderRadius: 8,
                  padding: 2,
                }}
              >
                <Image
                  source={src}
                  style={{ width: 46, height: 46, borderRadius: 6 }}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={[styles.label, { color: theme.timestamp }]}>Display Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            style={[styles.input, { color: theme.textPrimary, borderColor: theme.divider }]}
          />

          <Text style={[styles.label, { color: theme.timestamp }]}>Personal Message</Text>
          <TextInput
            value={status}
            onChangeText={setStatus}
            style={[styles.input, { color: theme.textPrimary, borderColor: theme.divider }]}
          />

          <Text style={[styles.label, { color: theme.timestamp }]}>Listening To (Music Status)</Text>
          <TextInput
            value={listeningTo}
            onChangeText={setListeningTo}
            placeholder="e.g. Sheila on 7 - Dan"
            placeholderTextColor={theme.inputHint}
            style={[styles.input, { color: theme.textPrimary, borderColor: theme.divider }]}
          />

          <Text style={[styles.label, { color: theme.timestamp }]}>Availability</Text>
          <View style={styles.chipRow}>
            {(['available', 'busy', 'away'] as AvailabilityStatus[]).map((st) => (
              <TouchableOpacity
                key={st}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      availability === st ? BBM_PALETTE.primaryColor : theme.divider,
                  },
                ]}
                onPress={() => setAvailability(st)}
              >
                <Text
                  style={{
                    color: availability === st ? '#ffffff' : theme.textPrimary,
                    fontWeight: '600',
                    textTransform: 'capitalize',
                  }}
                >
                  {st}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Profile</Text>
          </TouchableOpacity>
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
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 6,
  },
  heroName: { color: '#ffffff', fontSize: 19, fontWeight: '700' },
  heroPin: { color: '#d4effc', fontSize: 13, fontWeight: '700', marginTop: 3 },
  heroEmail: { color: '#a3cde6', fontSize: 12, marginTop: 2 },
  card: {
    borderRadius: 6,
    padding: 14,
    gap: 10,
    elevation: 1,
  },
  label: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14.5,
  },
  chipRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 4,
  },
  saveBtn: {
    backgroundColor: BBM_PALETTE.primaryColor,
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
});
