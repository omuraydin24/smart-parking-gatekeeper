import { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  api,
  clearSession,
  type Apartment,
  type AuthUser,
  type Denial,
  type Violation,
} from '../api';
import { colors, styles } from '../theme';

type Props = {
  user: AuthUser;
  onSignOut: () => void;
  onUserUpdate: (user: AuthUser) => void;
};

export function ResidentHome({ user, onSignOut, onUserUpdate }: Props) {
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apartment, setApartment] = useState<Apartment | null>(null);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [denials, setDenials] = useState<Denial[]>([]);
  const [remoteMessage, setRemoteMessage] = useState<string | null>(null);

  const loadHome = useCallback(async () => {
    const [apt, viol, deny] = await Promise.all([
      api.apartment(),
      api.myViolations(),
      api.denials(),
    ]);
    setApartment(apt);
    setViolations(viol);
    setDenials(deny);
  }, []);

  useEffect(() => {
    loadHome().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : 'Failed to load');
    });
  }, [loadHome]);

  async function onRefresh() {
    setRefreshing(true);
    setError(null);
    setRemoteMessage(null);
    try {
      const profile = await api.me();
      onUserUpdate(profile);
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

  const inside = apartment?.vehicles.filter((v) => v.isInside) ?? [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        alwaysBounceVertical
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
            progressBackgroundColor={colors.panel}
          />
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
              onSignOut();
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
            Requires management permission (`canRemoteOpen`).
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
    </SafeAreaView>
  );
}
