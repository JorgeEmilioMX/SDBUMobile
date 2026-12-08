import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { requestLoan } from '../services/loansService';
import { getUsers } from '../services/usersService';
import { COLORS, commonStyles } from '../theme/styles';

/** Calcula una fecha futura en formato YYYY-MM-DD sumando días a hoy. */
function getFutureDateString(daysToAdd) {
  const target = new Date();
  target.setDate(target.getDate() + daysToAdd);
  return target.toISOString().split('T')[0];
}

/** Pantalla A2: Modal para solicitar el préstamo de un libro seleccionado. */
export default function LoanRequestModal({ visible, book, onClose, onSuccess }) {
  const { user, isAdmin } = useAuth();
  const [formData, setFormData] = useState({
    fechaDevolucionEstimada: getFutureDateString(7),
    userId: String(user?.id || ''),
  });
  const [users, setUsers] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible && book) {
      setFormData({
        fechaDevolucionEstimada: getFutureDateString(7),
        userId: String(user?.id || ''),
      });
      setFieldErrors({});
      setError('');
    }
  }, [visible, book, user?.id]);

  useEffect(() => {
    /** Carga la lista de usuarios activos cuando el administrador registra préstamos. */
    const loadUsersForAdmin = async () => {
      if (!visible || !isAdmin) return;
      try {
        const data = await getUsers({ activo: 'true' });
        setUsers(Array.isArray(data) ? data : []);
      } catch {
        setUsers([]);
      }
    };

    loadUsersForAdmin();
  }, [visible, isAdmin]);

  /** Actualiza los campos del formulario de solicitud de préstamo. */
  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  /** Valida el formato de fecha y envía la solicitud a POST /api/loans/books. */
  const handleSubmit = async () => {
    if (!book) return;
    setError('');
    setFieldErrors({});

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!formData.fechaDevolucionEstimada.trim()) {
      const msg = 'Ingresa una fecha estimada de devolución.';
      setFieldErrors({ fechaDevolucionEstimada: msg });
      setError(msg);
      return;
    }

    if (!datePattern.test(formData.fechaDevolucionEstimada.trim())) {
      const msg = 'La fecha debe tener el formato YYYY-MM-DD.';
      setFieldErrors({ fechaDevolucionEstimada: msg });
      setError(msg);
      return;
    }

    setSubmitting(true);
    try {
      await requestLoan({
        bookId: book.id,
        userId: isAdmin ? Number(formData.userId || user.id) : user.id,
        fechaDevolucionEstimada: formData.fechaDevolucionEstimada.trim(),
      });
      onSuccess();
    } catch (err) {
      setFieldErrors(err.fieldErrors || {});
      setError(err.message || 'No se pudo registrar el préstamo.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!book) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.modalCard} onPress={() => {}}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle}>Solicitar Préstamo</Text>

            <View style={styles.bookSummary}>
              <Text style={styles.infoLine}>
                <Text style={styles.infoBold}>Título: </Text>
                {book.titulo}
              </Text>
              <Text style={styles.infoLine}>
                <Text style={styles.infoBold}>Autor: </Text>
                {book.autor}
              </Text>
              <Text style={styles.infoLine}>
                <Text style={styles.infoBold}>ISBN: </Text>
                {book.isbn}
              </Text>
              <Text style={styles.infoLine}>
                <Text style={styles.infoBold}>Stock disponible: </Text>
                {book.stockDisponible} de {book.stockTotal}
              </Text>
            </View>

            {Boolean(error) && (
              <View style={commonStyles.alertError}>
                <Text style={commonStyles.alertErrorText}>{error}</Text>
              </View>
            )}

            {isAdmin && users.length > 0 && (
              <View style={commonStyles.formGroup}>
                <Text style={commonStyles.label}>Usuario solicitante</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {users.map((u) => {
                    const selected = String(u.id) === String(formData.userId);
                    return (
                      <TouchableOpacity
                        key={u.id}
                        style={[styles.userChip, selected && styles.userChipActive]}
                        onPress={() => handleChange('userId', String(u.id))}
                        disabled={submitting}
                      >
                        <Text style={[styles.userChipText, selected && styles.userChipTextActive]}>
                          {u.nombre} ({u.matricula})
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            <View style={commonStyles.formGroup}>
              <Text style={commonStyles.label}>Fecha de devolución estimada (YYYY-MM-DD)</Text>
              <TextInput
                style={[
                  commonStyles.input,
                  fieldErrors.fechaDevolucionEstimada && commonStyles.inputError,
                ]}
                value={formData.fechaDevolucionEstimada}
                onChangeText={(value) => handleChange('fechaDevolucionEstimada', value)}
                placeholder="2026-12-01"
                autoCapitalize="none"
                editable={!submitting}
              />
              {Boolean(fieldErrors.fechaDevolucionEstimada) && (
                <Text style={commonStyles.fieldError}>{fieldErrors.fechaDevolucionEstimada}</Text>
              )}

              <View style={styles.quickDatesRow}>
                {[7, 14, 30].map((days) => {
                  const dateVal = getFutureDateString(days);
                  const active = formData.fechaDevolucionEstimada === dateVal;
                  return (
                    <TouchableOpacity
                      key={days}
                      style={[styles.quickDateBtn, active && styles.quickDateBtnActive]}
                      onPress={() => handleChange('fechaDevolucionEstimada', dateVal)}
                      disabled={submitting}
                    >
                      <Text style={[styles.quickDateText, active && styles.quickDateTextActive]}>
                        +{days} días
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[
                  commonStyles.btn,
                  commonStyles.btnSecondary,
                  styles.actionBtn,
                  submitting && commonStyles.btnDisabled,
                ]}
                onPress={onClose}
                disabled={submitting}
              >
                <Text style={commonStyles.btnTextSecondary}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  commonStyles.btn,
                  commonStyles.btnPrimary,
                  styles.actionBtn,
                  submitting && commonStyles.btnDisabled,
                ]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color={COLORS.white} size="small" />
                ) : (
                  <Text style={commonStyles.btnTextPrimary}>Confirmar Préstamo</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textTitle,
    marginBottom: 10,
  },
  bookSummary: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  infoLine: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  infoBold: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  quickDatesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  quickDateBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.background,
  },
  quickDateBtnActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  quickDateText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  quickDateTextActive: {
    color: COLORS.primaryText,
  },
  userChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.background,
    marginRight: 8,
  },
  userChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  userChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  userChipTextActive: {
    color: COLORS.white,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  actionBtn: {
    flex: 1,
  },
});
