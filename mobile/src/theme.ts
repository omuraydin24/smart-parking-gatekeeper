import { StyleSheet } from 'react-native';

export const colors = {
  bg: '#0f1419',
  panel: '#171d25',
  border: '#2a3441',
  text: '#e7ecf1',
  muted: '#8b98a8',
  accent: '#e8a54b',
  ok: '#3ecf8e',
  danger: '#e85d5d',
};

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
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
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  kicker: {
    color: colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontSize: 12,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    marginTop: 4,
  },
  hint: {
    color: colors.muted,
    marginTop: 4,
    fontSize: 13,
  },
  link: {
    color: colors.accent,
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  section: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  sectionSpaced: {
    marginTop: 12,
  },
  plate: {
    color: colors.ok,
    fontFamily: 'Courier',
    fontSize: 16,
  },
  row: {
    fontSize: 14,
    color: colors.text,
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
  },
  ok: {
    color: colors.ok,
    fontSize: 14,
  },
  alert: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    color: colors.text,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonSecondary: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: colors.bg,
    fontWeight: '700',
  },
  buttonTextSecondary: {
    color: colors.accent,
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  buttonFlex: {
    flex: 1,
  },
  error: {
    color: colors.danger,
    marginTop: 8,
  },
  resolveBtn: {
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.ok,
  },
  resolveText: {
    color: colors.ok,
    fontSize: 12,
    fontWeight: '600',
  },
});
