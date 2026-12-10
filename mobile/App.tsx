import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  api,
  clearSession,
  getStoredUser,
  saveSession,
  type AuthUser,
} from './src/api';
import { AdminHome } from './src/screens/AdminHome';
import { ResidentHome } from './src/screens/ResidentHome';
import { colors, styles } from './src/theme';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [email, setEmail] = useState('admin@gatekeeper.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const stored = await getStoredUser();
        if (!stored) return;
        const profile = await api.me();
        setUser(profile);
      } catch {
        await clearSession();
        setUser(null);
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  async function onLogin() {
    setLoading(true);
    setError(null);
    try {
      const result = await api.login(email.trim(), password);
      await saveSession(result.accessToken, result.user);
      setUser(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  if (booting) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
        <StatusBar style="light" />
      </View>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loginCard}>
          <Text style={styles.kicker}>Gatekeeper</Text>
          <Text style={styles.title}>Sign in</Text>
          <Text style={styles.hint}>
            Admin: admin@gatekeeper.local / admin123{'\n'}
            Resident: ayse@gatekeeper.local / resident123
          </Text>
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.muted}
          />
          <TextInput
            style={styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={colors.muted}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={onLogin}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Signing in…' : 'Sign in'}
            </Text>
          </Pressable>
        </View>
        <StatusBar style="light" />
      </SafeAreaView>
    );
  }

  if (user.role === 'ADMIN') {
    return (
      <>
        <AdminHome user={user} onSignOut={() => setUser(null)} />
        <StatusBar style="light" />
      </>
    );
  }

  return (
    <>
      <ResidentHome
        user={user}
        onSignOut={() => setUser(null)}
        onUserUpdate={setUser}
      />
      <StatusBar style="light" />
    </>
  );
}
