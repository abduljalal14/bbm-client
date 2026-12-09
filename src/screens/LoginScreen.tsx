import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { BBM_ICONS } from '../assets/bbmAssets';
import { useBbm } from '../context/BbmContext';
import { BBM_PALETTE } from '../theme/colors';

type AuthMode = 'login' | 'register';

export const LoginScreen: React.FC = () => {
  const { signIn, register, apiBaseUrl } = useBbm();

  const [mode, setMode] = useState<AuthMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [serverUrl, setServerUrl] = useState(apiBaseUrl);
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async () => {
    setErrorMsg(null);
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Email dan password wajib diisi.');
      return;
    }
    if (mode === 'register' && displayName.trim().length < 2) {
      setErrorMsg('Display Name minimal 2 karakter.');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);
    const res =
      mode === 'register'
        ? await register(displayName.trim(), email.trim(), password, serverUrl)
        : await signIn(email.trim(), password, serverUrl);
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Gagal terhubung ke server NestJS.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.center}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoBox}>
          <Image
            source={BBM_ICONS.splashLogo}
            style={{ width: 64, height: 64 }}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.brand}>BBM</Text>
        <Text style={styles.subtitle}>
          Connected to NestJS Backend • HTTP Sync
        </Text>

        {/* Sign In / Register Switcher */}
        <View style={styles.modeSwitch}>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'login' && styles.modeBtnActive]}
            onPress={() => {
              setMode('login');
              setErrorMsg(null);
            }}
          >
            <Text
              style={[
                styles.modeBtnText,
                mode === 'login' && styles.modeBtnTextActive,
              ]}
            >
              Sign In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'register' && styles.modeBtnActive]}
            onPress={() => {
              setMode('register');
              setErrorMsg(null);
            }}
          >
            <Text
              style={[
                styles.modeBtnText,
                mode === 'register' && styles.modeBtnTextActive,
              ]}
            >
              Register BBID
            </Text>
          </TouchableOpacity>
        </View>

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <View style={styles.form}>
          {mode === 'register' && (
            <>
              <Text style={styles.label}>Display Name</Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Nama tampilan BBM kamu"
                placeholderTextColor="#808080"
                style={styles.input}
              />
            </>
          )}

          <Text style={styles.label}>BBID Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="budi@bbm.local"
            placeholderTextColor="#808080"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Minimal 6 karakter"
            placeholderTextColor="#808080"
            secureTextEntry
            style={styles.input}
          />

          <TouchableOpacity
            style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
            disabled={loading}
            onPress={handleSubmit}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.primaryBtnText}>
                {mode === 'register'
                  ? 'Create Account & Generate BBM PIN'
                  : 'Sign In with BBID'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.serverToggle}
            onPress={() => setShowServerConfig((v) => !v)}
          >
            <Text style={styles.serverToggleText}>
              {showServerConfig ? '▾ Sembunyikan Server URL' : '▸ Ubah NestJS Server URL'}
            </Text>
          </TouchableOpacity>

          {showServerConfig && (
            <View style={styles.serverBox}>
              <Text style={styles.label}>NestJS API Base URL</Text>
              <TextInput
                value={serverUrl}
                onChangeText={setServerUrl}
                autoCapitalize="none"
                placeholder="https://chat.smputra.com/api/v1"
                placeholderTextColor="#808080"
                style={styles.input}
              />
              <Text style={styles.serverHint}>
                Production: https://chat.smputra.com/api/v1 • Lokal Web: http://localhost:3000/api/v1 • Emulator: http://10.0.2.2:3000/api/v1
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Text style={styles.bottomNote} numberOfLines={1}>
          Server: {serverUrl}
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
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 26,
    paddingVertical: 24,
  },
  logoBox: {
    width: 82,
    height: 82,
    borderRadius: 18,
    backgroundColor: BBM_PALETTE.setup2BottomBar,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },
  brand: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 13,
    color: '#e6f6fd',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 4,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: 'rgba(14, 97, 174, 0.45)',
    borderRadius: 8,
    padding: 4,
    marginBottom: 14,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 6,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: '#ffffff',
  },
  modeBtnText: {
    color: '#e6f6fd',
    fontWeight: '700',
    fontSize: 14,
  },
  modeBtnTextActive: {
    color: BBM_PALETTE.setup2BottomBar,
  },
  errorBox: {
    backgroundColor: BBM_PALETTE.callHangupRed,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 12,
  },
  errorText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  form: {
    gap: 8,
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
    fontSize: 15.5,
    fontWeight: '700',
  },
  serverToggle: {
    alignItems: 'center',
    marginTop: 10,
    paddingVertical: 4,
  },
  serverToggleText: {
    color: '#e0f4ff',
    fontSize: 12.5,
    fontWeight: '600',
  },
  serverBox: {
    marginTop: 4,
    gap: 6,
  },
  serverHint: {
    color: '#d7eefc',
    fontSize: 11,
    lineHeight: 15,
  },
  bottomBar: {
    backgroundColor: BBM_PALETTE.setup2BottomBar,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  bottomNote: {
    color: '#d7eefc',
    fontSize: 11.5,
    textAlign: 'center',
  },
});
