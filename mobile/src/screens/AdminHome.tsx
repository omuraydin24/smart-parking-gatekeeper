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
  type GateEvent,
  type Violation,
} from '../api';
import { colors, styles } from '../theme';

type Props = {
  user: AuthUser;
  onSignOut: () => void;
};

export function AdminHome({ user, onSignOut }: Props) {
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [events, setEvents] = useState<GateEvent[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [opening, setOpening] = useState<'ENTRY' | 'EXIT' | null>(null);

  const loadHome = useCallback(async () => {
    const [gateEvents, allViolations, flats] = await Promise.all([
      api.gateEvents(30),
      api.violations(),
      api.apartments(),
    ]);
    setEvents(gateEvents);
    setViolations(allViolations);
    setApartments(flats);
  }, []);

  useEffect(() => {
    loadHome().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : 'Failed to load');
    });
  }, [loadHome]);

  async function onRefresh() {
    setRefreshing(true);
    setError(null);
    setMessage(null);
    try {
      await loadHome();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Refresh failed');
    } finally {
      setRefreshing(false);
    }
  }

  async function onManualOpen(gate: 'ENTRY' | 'EXIT') {
    setOpening(gate);
    setError(null);
    setMessage(null);
    try {
      const result = await api.manualOpen(gate);
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Manual open failed');
    } finally {
      setOpening(null);
    }
  }

  async function onResolve(id: string) {
    setError(null);
    try {
      await api.resolveViolation(id);
      setViolations((prev) =>
        prev.map((v) => (v.id === id ? { ...v, isResolved: true } : v)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resolve failed');
    }
  }

  const openViolations = violations.filter((v) => !v.isResolved);
  const carsInside = apartments.flatMap((apt) =>
    apt.vehicles
      .filter((v) => v.isInside)
      .map((v) => ({
        ...v,
        flat: `${apt.block}${apt.flatNumber}`,
        resident: apt.residentName,
      })),
  );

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
            <Text style={styles.kicker}>Admin</Text>
            <Text style={styles.title}>{user.displayName}</Text>
            <Text style={styles.hint}>Site control · pull to refresh</Text>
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
          <Text style={styles.section}>Manual gate override</Text>
          <Text style={styles.muted}>
            ADMIN can always trigger the relay (no canRemoteOpen check).
          </Text>
          <View style={styles.buttonRow}>
            <Pressable
              style={[
                styles.button,
                styles.buttonFlex,
                opening !== null && styles.buttonDisabled,
              ]}
              onPress={() => onManualOpen('ENTRY')}
              disabled={opening !== null}
            >
              <Text style={styles.buttonText}>
                {opening === 'ENTRY' ? 'Opening…' : 'Open ENTRY'}
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.button,
                styles.buttonSecondary,
                styles.buttonFlex,
                opening !== null && styles.buttonDisabled,
              ]}
              onPress={() => onManualOpen('EXIT')}
              disabled={opening !== null}
            >
              <Text style={styles.buttonTextSecondary}>
                {opening === 'EXIT' ? 'Opening…' : 'Open EXIT'}
              </Text>
            </Pressable>
          </View>
          {message ? <Text style={styles.ok}>{message}</Text> : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>
            Cars inside ({carsInside.length})
          </Text>
          {carsInside.length === 0 ? (
            <Text style={styles.muted}>Lot looks empty in the DB.</Text>
          ) : (
            carsInside.map((car) => (
              <Text key={car.id} style={styles.plate}>
                {car.plateNumber} · flat {car.flat} · {car.resident}
              </Text>
            ))
          )}
          <Text style={[styles.section, styles.sectionSpaced]}>
            Flats ({apartments.length})
          </Text>
          {apartments.map((apt) => {
            const insideCount = apt.vehicles.filter((v) => v.isInside).length;
            return (
              <Text key={apt.id} style={styles.row}>
                {apt.block}
                {apt.flatNumber} — {apt.residentName} · {apt.vehicles.length}{' '}
                cars
                {insideCount > 0 ? ` · ${insideCount} inside` : ''}
              </Text>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>
            Open violations ({openViolations.length})
          </Text>
          {openViolations.length === 0 ? (
            <Text style={styles.muted}>Nothing unresolved.</Text>
          ) : (
            openViolations.slice(0, 12).map((item) => (
              <View key={item.id}>
                <Text style={styles.alert}>
                  {item.vehicle.plateNumber}: {item.description}
                  {item.apartment
                    ? ` · ${item.apartment.block}${item.apartment.flatNumber}`
                    : ''}
                </Text>
                <Pressable
                  style={styles.resolveBtn}
                  onPress={() => onResolve(item.id)}
                >
                  <Text style={styles.resolveText}>Mark resolved</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Recent gate events</Text>
          {events.length === 0 ? (
            <Text style={styles.muted}>No events yet — run the simulator.</Text>
          ) : (
            events.slice(0, 20).map((event) => (
              <Text
                key={event.id}
                style={[
                  styles.row,
                  event.decision.includes('DENIED') ||
                  event.decision.includes('VIOLATION')
                    ? styles.alert
                    : event.decision === 'ALLOWED'
                      ? styles.ok
                      : styles.muted,
                ]}
              >
                {new Date(event.createdAt).toLocaleTimeString()} ·{' '}
                {event.plateNumber} · {event.direction} · {event.decision}
              </Text>
            ))
          )}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}
