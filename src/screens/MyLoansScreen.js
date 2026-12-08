import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getLoans } from '../services/loansService';
import { COLORS, commonStyles } from '../theme/styles';

/** Pantalla A3: Mis Préstamos con filtro por estatus e indicador de vencimiento. */
export default function MyLoansScreen() {
  const [loans, setLoans] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  /** Obtiene los préstamos del usuario autenticado aplicando el filtro de estatus. */
  const loadLoans = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const data = await getLoans({ estatus: statusFilter });
        setLoans(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'No se pudieron cargar tus préstamos.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter]
  );

  useEffect(() => {
    loadLoans();
  }, [loadLoans]);

  /** Renderiza la tarjeta de un préstamo con sus fechas, estatus y vencimiento. */
  const renderLoanItem = ({ item }) => {
    const isReturned = item.estatus === 'DEVUELTO';
    const isOverdue = Boolean(item.vencido) && !isReturned;

    return (
      <View style={commonStyles.card}>
        <View style={styles.cardTop}>
          <Text style={styles.bookTitle}>{item.libro}</Text>
          <View style={styles.badgesRow}>
            <View
              style={[
                commonStyles.badge,
                isReturned ? commonStyles.badgeSuccess : commonStyles.badgeWarning,
              ]}
            >
              <Text
                style={[
                  commonStyles.badgeText,
                  isReturned ? commonStyles.badgeSuccessText : commonStyles.badgeWarningText,
                ]}
              >
                {item.estatus}
              </Text>
            </View>
            {isOverdue && (
              <View style={[commonStyles.badge, commonStyles.badgeDanger]}>
                <Text style={[commonStyles.badgeText, commonStyles.badgeDangerText]}>
                  VENCIDO
                </Text>
              </View>
            )}
          </View>
        </View>

        {Boolean(item.autor) && <Text style={styles.metaText}>Autor: {item.autor}</Text>}
        {Boolean(item.isbn) && <Text style={styles.metaText}>ISBN: {item.isbn}</Text>}

        <View style={styles.datesBox}>
          <Text style={styles.dateText}>Préstamo: {item.fechaPrestamo || '-'}</Text>
          <Text style={styles.dateText}>
            Fecha límite: {item.fechaDevolucionEstimada || '-'}
          </Text>
          {Boolean(item.fechaDevolucionReal) && (
            <Text style={styles.dateText}>Devuelto el: {item.fechaDevolucionReal}</Text>
          )}
        </View>

        {Boolean(item.observaciones) && (
          <Text style={styles.obsText}>Observaciones: {item.observaciones}</Text>
        )}
      </View>
    );
  };

  return (
    <View style={commonStyles.screenContainer}>
      <View style={styles.headerBox}>
        <Text style={commonStyles.pageTitle}>Mis Préstamos</Text>
        <Text style={commonStyles.pageSubtitle}>
          Consulta el estado, vencimientos y fechas límite de tus libros
        </Text>

        <View style={styles.filterRow}>
          {[
            { label: 'Todos', value: '' },
            { label: 'PRESTADO', value: 'PRESTADO' },
            { label: 'DEVUELTO', value: 'DEVUELTO' },
          ].map((opt) => {
            const active = statusFilter === opt.value;
            return (
              <TouchableOpacity
                key={opt.label}
                style={[styles.filterBtn, active && styles.filterBtnActive]}
                onPress={() => setStatusFilter(opt.value)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {Boolean(error) && (
          <View style={commonStyles.alertError}>
            <Text style={commonStyles.alertErrorText}>{error}</Text>
          </View>
        )}
      </View>

      {loading ? (
        <View style={commonStyles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={commonStyles.loadingText}>Cargando préstamos...</Text>
        </View>
      ) : (
        <FlatList
          data={loans}
          keyExtractor={(item) => String(item.loanId ?? item.id)}
          renderItem={renderLoanItem}
          contentContainerStyle={commonStyles.contentPadding}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadLoans(true)}
              colors={[COLORS.primary]}
            />
          }
          ListEmptyComponent={
            <View style={commonStyles.card}>
              <Text style={commonStyles.emptyText}>
                Aún no tienes préstamos registrados con este filtro.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerBox: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  filterBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  bookTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textTitle,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  metaText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  datesBox: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 3,
  },
  dateText: {
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  obsText: {
    marginTop: 8,
    fontSize: 13,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
});
