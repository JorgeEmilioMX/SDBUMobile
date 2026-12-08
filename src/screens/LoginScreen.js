import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { loginRequest } from '../services/authService';
import { COLORS, commonStyles } from '../theme/styles';

/** Pantalla 1: Inicio de Sesión (Login) con email y contraseña contra la API REST. */
export default function LoginScreen({ navigation }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();

  /** Actualiza los campos controlados del formulario y limpia sus errores previos. */
  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  /** Valida los campos obligatorios y ejecuta POST /api/auth/login. */
  const handleSubmit = async () => {
    setError('');
    setFieldErrors({});

    if (!form.email.trim() || !form.password.trim()) {
      setError('Por favor ingresa tu correo y contraseña.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await loginRequest({
        email: form.email.trim(),
        password: form.password,
      });
      await login(data.token, data.user);
    } catch (err) {
      setFieldErrors(err.fieldErrors || {});
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={commonStyles.screenContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[commonStyles.card, styles.authCard]}>
          <Text style={commonStyles.pageTitle}>Iniciar Sesión</Text>
          <Text style={commonStyles.pageSubtitle}>
            Sistema de Control de Biblioteca Universitaria
          </Text>

          {Boolean(error) && (
            <View style={commonStyles.alertError}>
              <Text style={commonStyles.alertErrorText}>{error}</Text>
            </View>
          )}

          <View style={commonStyles.formGroup}>
            <Text style={commonStyles.label}>Correo electrónico</Text>
            <TextInput
              style={[commonStyles.input, fieldErrors.email && commonStyles.inputError]}
              placeholder="alumno@equipo-a2.utr"
              value={form.email}
              onChangeText={(value) => handleChange('email', value)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!submitting}
            />
            {Boolean(fieldErrors.email) && (
              <Text style={commonStyles.fieldError}>{fieldErrors.email}</Text>
            )}
          </View>

          <View style={commonStyles.formGroup}>
            <Text style={commonStyles.label}>Contraseña</Text>
            <TextInput
              style={[commonStyles.input, fieldErrors.password && commonStyles.inputError]}
              placeholder="••••••••"
              value={form.password}
              onChangeText={(value) => handleChange('password', value)}
              secureTextEntry
              editable={!submitting}
            />
            {Boolean(fieldErrors.password) && (
              <Text style={commonStyles.fieldError}>{fieldErrors.password}</Text>
            )}
          </View>

          <TouchableOpacity
            style={[
              commonStyles.btn,
              commonStyles.btnPrimary,
              styles.submitBtn,
              submitting && commonStyles.btnDisabled,
            ]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={commonStyles.btnTextPrimary}>Ingresar</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>¿No tienes cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')} disabled={submitting}>
              <Text style={styles.footerLink}>Regístrate aquí</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  authCard: {
    padding: 22,
  },
  submitBtn: {
    marginTop: 6,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  footerLink: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});
