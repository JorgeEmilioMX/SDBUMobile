import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import LoanRequestModal from '../components/LoanRequestModal';
import { getBookById } from '../services/booksService';
import { COLORS, commonStyles } from '../theme/styles';

/** Pantalla A2: Vista de detalle del libro y solicitud directa de préstamo. */
export default function DetailScreen({ route, navigation }) {
  const initialBook = route?.params?.book || null;
  const bookId = route?.params?.bookId || initialBook?.id;

  const [book, setBook] = useState(initialBook);
  const [loading, setLoading] = useState(!initialBook);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  /** Consulta los datos actualizados del libro mediante GET /api/books/{id}. */
  const loadBookDetail = useCallback(async () => {
    if (!bookId) return;
    setError('');
    try {
      const data = await getBookById(bookId);
      if (data) {
        setBook(data);
      }
    } catch (err) {
      setError(err.message || 'No se pudo cargar el detalle del libro.');
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    loadBookDetail();
  }, [loadBookDetail]);

  /** Cierra el modal y actualiza el stock disponible tras confirmar el préstamo. */
  const handleLoanSuccess = () => {
    setModalVisible(false);
    setSuccessMsg('Préstamo solicitado correctamente.');
    loadBookDetail();
  };

  if (loading) {
    return (
      <View style={commonStyles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={commonStyles.loadingText}>Cargando detalle...</Text>
      </View>
    );
  }

  if (!book) {
    return (
      <View style={commonStyles.centerContainer}>
        <View style={[commonStyles.card, styles.emptyCard]}>
          <Text style={commonStyles.emptyText}>
            {error || 'No se encontró la información del libro.'}
          </Text>
          <TouchableOpacity
            style={[commonStyles.btn, commonStyles.btnSecondary, styles.backMargin]}
            onPress={() => navigation.goBack()}
          >
            <Text style={commonStyles.btnTextSecondary}>Volver al Catálogo</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const isAvailable = Number(book.stockDisponible) > 0;

  return (
    <ScrollView
      style={commonStyles.screenContainer}
      contentContainerStyle={commonStyles.contentPadding}
    >
      {Boolean(error) && (
        <View style={commonStyles.alertError}>
          <Text style={commonStyles.alertErrorText}>{error}</Text>
        </View>
      )}
      {Boolean(successMsg) && (
        <View style={commonStyles.alertSuccess}>
          <Text style={commonStyles.alertSuccessText}>{successMsg}</Text>
        </View>
      )}

      <View style={commonStyles.card}>
        <View style={styles.badgeRow}>
          <View style={[commonStyles.badge, commonStyles.badgeCategory]}>
            <Text style={[commonStyles.badgeText, commonStyles.badgeCategoryText]}>
              {book.categoria}
            </Text>
          </View>
          <View
            style={[
              commonStyles.badge,
              isAvailable ? commonStyles.badgeSuccess : commonStyles.badgeDanger,
            ]}
          >
            <Text
              style={[
                commonStyles.badgeText,
                isAvailable ? commonStyles.badgeSuccessText : commonStyles.badgeDangerText,
              ]}
            >
              Disponible: {book.stockDisponible} / {book.stockTotal}
            </Text>
          </View>
        </View>

        <Text style={styles.title}>{book.titulo}</Text>
        <View style={styles.divider} />

        <Text style={styles.fieldLabel}>Autor</Text>
        <Text style={styles.fieldValue}>{book.autor}</Text>

        <Text style={styles.fieldLabel}>ISBN</Text>
        <Text style={styles.fieldValue}>{book.isbn}</Text>

        <Text style={styles.fieldLabel}>Categoría</Text>
        <Text style={styles.fieldValue}>{book.categoria}</Text>

        <Text style={styles.fieldLabel}>Existencias en Biblioteca</Text>
        <Text style={styles.fieldValue}>
          {book.stockDisponible} disponibles de {book.stockTotal} totales
        </Text>
      </View>

      <TouchableOpacity
        style={[
          commonStyles.btn,
          commonStyles.btnPrimary,
          styles.primaryAction,
          !isAvailable && commonStyles.btnDisabled,
        ]}
        disabled={!isAvailable}
        onPress={() => {
          setSuccessMsg('');
          setModalVisible(true);
        }}
      >
        <Text style={commonStyles.btnTextPrimary}>
          {isAvailable ? 'Solicitar Préstamo' : 'Sin stock disponible'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[commonStyles.btn, commonStyles.btnSecondary]}
        onPress={() => navigation.goBack()}
      >
        <Text style={commonStyles.btnTextSecondary}>Volver al Catálogo</Text>
      </TouchableOpacity>

      <LoanRequestModal
        visible={modalVisible}
        book={book}
        onClose={() => setModalVisible(false)}
        onSuccess={handleLoanSuccess}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    width: '100%',
  },
  backMargin: {
    marginTop: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textTitle,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 10,
    textTransform: 'uppercase',
  },
  fieldValue: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  primaryAction: {
    marginBottom: 10,
  },
});
