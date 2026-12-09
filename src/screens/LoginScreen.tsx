import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { BBM_ICONS } from '../assets/bbmAssets';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';

export const LoginScreen: React.FC = () => {
  const { signIn, snapshot } = useBbm();
  const [displayName, setDisplayName] = useState(snapshot.user.displayName);
  const [email, setEmail] = useState(snapshot.user.email);
  const [password, setPassword] = useState('••••••••');

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.center}>
        <View style={styles.logoBox}>
          <Image
            source={BBM_ICONS.splashLogo}
            style={{ width: 64, height: 64 }}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.brand}>BBM</Text>
        <Text style={styles.subtitle}>
          Classic Messenger Client • React Native
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Display Name</Text>
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your BBM Name"
            placeholderTextColor="#808080"
            style={styles.input}
          />

          <Text style={styles.label}>BBID Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="email@example.com"
            placeholderTextColor="#808080"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor="#808080"
            secureTextEntry
            style={styles.input}
          />

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => signIn(email, displayName)}
          >
            <Text style={styles.primaryBtnText}>Sign In with BBID</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.bottomBar}>
        <Text style={styles.bottomNote}>
          Mode Offline / Mock Repository aktif — siap dihubungkan ke Laravel, NestJS, atau Supabase.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BBM_PALETTE.setup2Background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  logoBox: {
    width: 84,
    height: 84,
    borderRadius: 18,
    backgroundColor: BBM_PALETTE.setup2BottomBar,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 14,
  },
  brand: {
    fontSize: 34,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 14,
    color: '#e6f6fd',
    textAlign: 'center',
    marginBottom: 28,
    marginTop: 4,
  },
  form: {
    gap: 10,
  },
  label: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  input: {
    backgroundColor: '#ffffff',
    color: '#111111',
    borderRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  primaryBtn: {
    backgroundColor: BBM_PALETTE.setup2BottomBar,
    borderRadius: 6,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  primaryBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  bottomBar: {
    backgroundColor: BBM_PALETTE.setup2BottomBar,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  bottomNote: {
    color: '#d7eefc',
    fontSize: 12,
    textAlign: 'center',
  },
});
