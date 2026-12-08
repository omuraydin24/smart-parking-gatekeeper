import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  api,
  clearSession,
  getStoredUser,
  saveSession,
  type Apartment,
  type AuthUser,
  type Denial,
  type Violation,
} from './src/api';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [email, setEmail] = useState('ayse@gatekeeper.local');
  const [password, setPassword] = useState('resident123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [apartment, setApartment] = useState<Apartment | null>(null);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [denials, setDenials] = useState<Denial[]>([]);
  const [remoteMessage, setRemoteMessage] = useState<string | null>(null);

  const loadHome = useCallback(async () => {
    const [apt, viol, deny] = await Promise.all([
      api.apartment(),
      api.violations(),
      api.denials(),
    ]);
    setApartment(apt);
    setViolations(viol);
    setDenials(deny);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const stored = await getStoredUser();
        if (!stored || stored.role !== 'RESIDENT') {
          await clearSession();
          return;
        }
        const profile = await api.me();
        setUser(profile);
        await loadHome();
      } catch {
        await clearSession();
        setUser(null);
      } finally {
        setBooting(false);
      }
    })();
  }, [loadHome]);

  async function onLogin() {
    setLoading(true);
    setError(null);
    try {
      const result = await api.login(email.trim(), password);
      if (result.user.role !== 'RESIDENT') {
        throw new Error('This app is for RESIDENT accounts');
      }
      await saveSession(result.accessToken, result.user);
      setUser(result.user);
      await loadHome();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    setError(null);
    try {
      await loadHome();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Refresh failed');
    } finally {
      setRefreshing(false);
    }
  }

  async function onRemoteOpen() {
    setRemoteMessage(null);
    setError(null);
    try {
      const result = await api.remoteOpen();
      setRemoteMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Remote open failed');
    }
  }

  if (booting) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#e8a54b" />
        <StatusBar style="light" />
      </View>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loginCard}>
          <Text style={styles.kicker}>Gatekeeper</Text>
          <Text style={styles.title}>Resident login</Text>
          <Text style={styles.hint}>
            Seed: ayse@gatekeeper.local / resident123
          </Text>
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor="#8b98a8"
          />
          <TextInput
            style={styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor="#8b98a8"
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

  const inside = apartment?.vehicles.filter((v) => v.isInside) ?? [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.kicker}>Resident</Text>
            <Text style={styles.title}>{user.displayName}</Text>
            <Text style={styles.hint}>
              {apartment
                ? `Flat ${apartment.block}${apartment.flatNumber}`
                : 'Loading flat…'}
            </Text>
          </View>
          <Pressable
            onPress={async () => {
              await clearSession();
              setUser(null);
              setApartment(null);
            }}
          >
            <Text style={styles.link}>Sign out</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Cars inside now</Text>
          {inside.length === 0 ? (
            <Text style={styles.muted}>No registered car is marked inside.</Text>
          ) : (
            inside.map((car) => (
              <Text key={car.id} style={styles.plate}>
                {car.plateNumber} · {car.brandModel}
              </Text>
            ))
          )}
          <Text style={[styles.section, styles.sectionSpaced]}>All vehicles</Text>
          {(apartment?.vehicles ?? []).map((car) => (
            <Text
              key={car.id}
              style={[styles.row, car.isInside ? styles.ok : styles.muted]}
            >
              {car.plateNumber} — {car.isInside ? 'INSIDE' : 'outside'}
            </Text>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Denials / alerts</Text>
          {denials.length === 0 ? (
            <Text style={styles.muted}>No recent denials for your plates.</Text>
          ) : (
            denials.slice(0, 8).map((item) => (
              <Text key={item.id} style={styles.alert}>
                {item.decision}: {item.plateNumber} ({item.direction})
              </Text>
            ))
          )}
          <Text style={[styles.section, styles.sectionSpaced]}>Violations</Text>
          {violations.length === 0 ? (
            <Text style={styles.muted}>No violations.</Text>
          ) : (
            violations.slice(0, 8).map((item) => (
              <Text key={item.id} style={styles.alert}>
                {item.vehicle.plateNumber}: {item.description}
              </Text>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Remote gate</Text>
          <Text style={styles.muted}>
            Requires management permission (`canRemoteOpen`). Seeded resident has
            it enabled.
          </Text>
          <Pressable
            style={[
              styles.button,
              !user.canRemoteOpen && styles.buttonDisabled,
            ]}
            onPress={onRemoteOpen}
            disabled={!user.canRemoteOpen}
          >
            <Text style={styles.buttonText}>Open entry gate</Text>
          </Pressable>
          {remoteMessage ? (
            <Text style={styles.ok}>{remoteMessage}</Text>
          ) : null}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>
      <StatusBar style="light" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0f1419',
  },
  center: {
    flex: 1,
    backgroundColor: '#0f1419',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
    gap: 16,
  },
  loginCard: {
    margin: 20,
    marginTop: 80,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#171d25',
    borderColor: '#2a3441',
    borderWidth: 1,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  kicker: {
    color: '#e8a54b',
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontSize: 12,
  },
  title: {
    color: '#e7ecf1',
    fontSize: 28,
    fontWeight: '700',
    marginTop: 4,
  },
  hint: {
    color: '#8b98a8',
    marginTop: 4,
    fontSize: 13,
  },
  link: {
    color: '#e8a54b',
    fontSize: 14,
  },
  card: {
    backgroundColor: '#171d25',
    borderColor: '#2a3441',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  section: {
    color: '#e7ecf1',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionSpaced: {
    marginTop: 12,
  },
  plate: {
    color: '#3ecf8e',
    fontFamily: 'Courier',
    fontSize: 16,
  },
  row: {
    fontSize: 14,
  },
  muted: {
    color: '#8b98a8',
    fontSize: 14,
  },
  ok: {
    color: '#3ecf8e',
    fontSize: 14,
  },
  alert: {
    color: '#e85d5d',
    fontSize: 13,
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#2a3441',
    backgroundColor: '#0f1419',
    color: '#e7ecf1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  button: {
    backgroundColor: '#e8a54b',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#0f1419',
    fontWeight: '700',
  },
  error: {
    color: '#e85d5d',
    marginTop: 8,
  },
});
