import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, commonStyles } from '../theme/styles';

/** Pantalla de perfil del usuario autenticado con rol, estatus y cierre de sesión. */
export default function ProfileScreen() {
  const { user, logout } = useAuth();

  /** Solicita confirmación y cierra la sesión eliminando credenciales en SecureStore. */
  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que deseas salir de la aplicación?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salir',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={commonStyles.screenContainer}
      contentContainerStyle={styles.container}
    >
      <View style={commonStyles.card}>
        <View style={styles.header}>
          <Ionicons name="person-circle" size={88} color={COLORS.primary} />
          <Text style={styles.name}>{user?.nombre || 'Usuario'}</Text>
          <View style={styles.badgesRow}>
            <View style={[commonStyles.badge, commonStyles.badgeRole]}>
              <Text style={[commonStyles.badgeText, commonStyles.badgeRoleText]}>
                {user?.rol || 'USER'}
              </Text>
            </View>
            <View
              style={[
                commonStyles.badge,
                user?.activo !== false ? commonStyles.badgeSuccess : commonStyles.badgeDanger,
              ]}
            >
              <Text
                style={[
                  commonStyles.badgeText,
                  user?.activo !== false
                    ? commonStyles.badgeSuccessText
                    : commonStyles.badgeDangerText,
                ]}
              >
                {user?.activo !== false ? 'Activo' : 'Inactivo'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailsList}>
          <Text style={styles.detailRow}>
            <Text style={styles.detailLabel}>Matrícula: </Text>
            {user?.matricula || 'No disponible'}
          </Text>
          <Text style={styles.detailRow}>
            <Text style={styles.detailLabel}>Correo: </Text>
            {user?.email || 'No disponible'}
          </Text>
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Seguridad Doble JWT</Text>
        <Text style={styles.infoText}>
          Tu token de sesión está resguardado de forma encriptada mediante Expo SecureStore y se
          valida automáticamente en cada petición.
        </Text>
      </View>

      <TouchableOpacity
        style={[commonStyles.btn, commonStyles.btnDanger]}
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={20} color={COLORS.white} style={styles.iconGap} />
        <Text style={commonStyles.btnTextPrimary}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textTitle,
    marginTop: 10,
    marginBottom: 8,
    textAlign: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },
  detailsList: {
    gap: 8,
  },
  detailRow: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  detailLabel: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  infoBox: {
    backgroundColor: COLORS.primaryLight,
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginVertical: 16,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.primaryText,
    lineHeight: 19,
  },
  iconGap: {
    marginRight: 8,
  },
});
