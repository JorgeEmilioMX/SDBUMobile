import { StyleSheet } from 'react-native';

/** Paleta de colores unificada entre Web (React + Vite) y Móvil (React Native + Expo). */
export const COLORS = {
  primary: '#2563EB',
  primaryLight: '#DBEAFE',
  primaryText: '#1E40AF',
  dark: '#0F172A',
  darkHeader: '#1E293B',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  inputBorder: '#CBD5E1',
  textPrimary: '#1E293B',
  textTitle: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  secondaryBg: '#E2E8F0',
  categoryBg: '#F1F5F9',
  categoryText: '#334155',
  successBg: '#DCFCE7',
  successText: '#166534',
  warningBg: '#FEF3C7',
  warningText: '#92400E',
  dangerBg: '#FEE2E2',
  dangerText: '#991B1B',
  dangerBtn: '#EF4444',
  white: '#FFFFFF',
};

/** Estilos compartidos para mantener coherencia visual entre pantallas móviles y web. */
export const commonStyles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentPadding: {
    padding: 16,
    paddingBottom: 28,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: COLORS.background,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textTitle,
  },
  pageSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    shadowColor: COLORS.dark,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  inputError: {
    borderColor: COLORS.dangerText,
  },
  fieldError: {
    color: COLORS.dangerText,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  formGroup: {
    marginBottom: 14,
  },
  btn: {
    borderRadius: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  btnSm: {
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  btnPrimary: {
    backgroundColor: COLORS.primary,
  },
  btnSecondary: {
    backgroundColor: COLORS.secondaryBg,
  },
  btnDanger: {
    backgroundColor: COLORS.dangerBtn,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnTextPrimary: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
  },
  btnTextSecondary: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  alertError: {
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
  },
  alertErrorText: {
    color: COLORS.dangerText,
    fontSize: 14,
    fontWeight: '500',
  },
  alertSuccess: {
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
  },
  alertSuccessText: {
    color: COLORS.successText,
    fontSize: 14,
    fontWeight: '500',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  badgeRole: {
    backgroundColor: COLORS.primaryLight,
  },
  badgeRoleText: {
    color: COLORS.primaryText,
  },
  badgeCategory: {
    backgroundColor: COLORS.categoryBg,
  },
  badgeCategoryText: {
    color: COLORS.categoryText,
  },
  badgeSuccess: {
    backgroundColor: COLORS.successBg,
  },
  badgeSuccessText: {
    color: COLORS.successText,
  },
  badgeWarning: {
    backgroundColor: COLORS.warningBg,
  },
  badgeWarningText: {
    color: COLORS.warningText,
  },
  badgeDanger: {
    backgroundColor: COLORS.dangerBg,
  },
  badgeDangerText: {
    color: COLORS.dangerText,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
    textAlign: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
});
