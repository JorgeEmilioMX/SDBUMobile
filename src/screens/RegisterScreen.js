import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { registerRequest } from '../services/authService';
import { COLORS, commonStyles } from '../theme/styles';

/** Pantalla 2: Registro de Nuevos Usuarios (rol asignado USER por defecto). */
export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({
    nombre: '',
    matricula: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  /** Actualiza los campos controlados del formulario de registro. */
  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  /** Valida los datos del estudiante y ejecuta POST /api/auth/register. */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');
    setFieldErrors({});

    if (
      !form.nombre.trim() ||
      !form.matricula.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      setError('Todos los campos son obligatorios.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setFieldErrors({ confirmPassword: 'Las contraseñas no coinciden.' });
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    try {
      await registerRequest({
        nombre: form.nombre.trim(),
        matricula: form.matricula.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      setSuccess('Usuario registrado correctamente. Ahora puedes iniciar sesión.');
      Alert.alert(
        'Registro exitoso',
        'Tu cuenta fue creada correctamente. Inicia sesión para continuar.',
        [{ text: 'Ir a Login', onPress: () => navigation.navigate('Login') }]
      );
    } catch (err) {
      setFieldErrors(err.fieldErrors || {});
      setError(err.message || 'No se pudo completar el registro.');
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
          <Text style={commonStyles.pageTitle}>Crear Cuenta</Text>
          <Text style={commonStyles.pageSubtitle}>Registro de estudiante en Biblioteca UTR</Text>

          {Boolean(error) && (
            <View style={commonStyles.alertError}>
              <Text style={commonStyles.alertErrorText}>{error}</Text>
            </View>
          )}
          {Boolean(success) && (
            <View style={commonStyles.alertSuccess}>
              <Text style={commonStyles.alertSuccessText}>{success}</Text>
            </View>
          )}

          <View style={commonStyles.formGroup}>
            <Text style={commonStyles.label}>Nombre completo</Text>
            <TextInput
              style={[commonStyles.input, fieldErrors.nombre && commonStyles.inputError]}
              placeholder="Ana Pérez"
              value={form.nombre}
              onChangeText={(value) => handleChange('nombre', value)}
              editable={!submitting}
            />
            {Boolean(fieldErrors.nombre) && (
              <Text style={commonStyles.fieldError}>{fieldErrors.nombre}</Text>
            )}
          </View>

          <View style={commonStyles.formGroup}>
            <Text style={commonStyles.label}>Matrícula</Text>
            <TextInput
              style={[commonStyles.input, fieldErrors.matricula && commonStyles.inputError]}
              placeholder="UTR22001"
              value={form.matricula}
              onChangeText={(value) => handleChange('matricula', value)}
              autoCapitalize="characters"
              editable={!submitting}
            />
            {Boolean(fieldErrors.matricula) && (
              <Text style={commonStyles.fieldError}>{fieldErrors.matricula}</Text>
            )}
          </View>

          <View style={commonStyles.formGroup}>
            <Text style={commonStyles.label}>Correo electrónico</Text>
            <TextInput
              style={[commonStyles.input, fieldErrors.email && commonStyles.inputError]}
              placeholder="correo@utr.edu.mx"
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

          <View style={commonStyles.formGroup}>
            <Text style={commonStyles.label}>Confirmar contraseña</Text>
            <TextInput
              style={[commonStyles.input, fieldErrors.confirmPassword && commonStyles.inputError]}
              placeholder="••••••••"
              value={form.confirmPassword}
              onChangeText={(value) => handleChange('confirmPassword', value)}
              secureTextEntry
              editable={!submitting}
            />
            {Boolean(fieldErrors.confirmPassword) && (
              <Text style={commonStyles.fieldError}>{fieldErrors.confirmPassword}</Text>
            )}
          </View>

          <TouchableOpacity
            style={[
              commonStyles.btn,
              commonStyles.btnPrimary,
              submitting && commonStyles.btnDisabled,
            ]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={commonStyles.btnTextPrimary}>Registrarse</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>¿Ya tienes cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={submitting}>
              <Text style={styles.footerLink}>Inicia sesión</Text>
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
