import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import LoanRequestModal from '../components/LoanRequestModal';
import { getBookCategories, getBooks } from '../services/booksService';
import { COLORS, commonStyles } from '../theme/styles';

/** Pantalla A1: Catálogo de Libros con búsqueda en tiempo real y filtros por categoría y disponibilidad. */
export default function CatalogScreen({ navigation }) {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoria, setCategoria] = useState('');
  const [disponible, setDisponible] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);

  /** Obtiene las categorías registradas desde /api/books/categories. */
  const loadCategories = useCallback(async () => {
    try {
      const data = await getBookCategories();
      if (Array.isArray(data)) {
        setCategories(data);
      }
    } catch {
      setCategories([]);
    }
  }, []);

  /** Consulta la lista de libros aplicando búsqueda, categoría y disponibilidad. */
  const loadBooks = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const data = await getBooks({
          search: search.trim(),
          categoria,
          disponible,
        });
        setBooks(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'Error al cargar el catálogo de libros.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, categoria, disponible]
  );

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  /** Selecciona un libro para abrir el modal de solicitud de préstamo. */
  const handleSelect = (book) => {
    setSuccessMsg('');
    setSelectedBook(book);
  };

  /** Cierra el modal y recarga el catálogo tras registrar un préstamo exitoso. */
  const handleLoanSuccess = () => {
    setSelectedBook(null);
    setSuccessMsg('Préstamo solicitado correctamente.');
    loadBooks(true);
  };

  /** Renderiza la tarjeta individual de un libro del catálogo. */
  const renderBookItem = ({ item }) => {
    const isAvailable = Number(item.stockDisponible) > 0;
    return (
      <TouchableOpacity
        style={commonStyles.card}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Detail', { book: item })}
      >
        <View style={styles.cardHeader}>
          <View style={[commonStyles.badge, commonStyles.badgeCategory]}>
            <Text style={[commonStyles.badgeText, commonStyles.badgeCategoryText]}>
              {item.categoria}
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
              Stock: {item.stockDisponible} / {item.stockTotal}
            </Text>
          </View>
        </View>

        <Text style={styles.bookTitle}>{item.titulo}</Text>
        <Text style={styles.bookAuthor}>{item.autor}</Text>
        <Text style={styles.bookIsbn}>ISBN: {item.isbn}</Text>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[commonStyles.btn, commonStyles.btnSecondary, styles.detailBtn]}
            onPress={() => navigation.navigate('Detail', { book: item })}
          >
            <Text style={commonStyles.btnTextSecondary}>Ver Detalle</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              commonStyles.btn,
              commonStyles.btnPrimary,
              styles.loanBtn,
              !isAvailable && commonStyles.btnDisabled,
            ]}
            disabled={!isAvailable}
            onPress={() => handleSelect(item)}
          >
            <Text style={commonStyles.btnTextPrimary}>
              {isAvailable ? 'Solicitar Préstamo' : 'Sin stock'}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={commonStyles.screenContainer}>
      <View style={styles.filtersContainer}>
        <Text style={commonStyles.pageTitle}>Catálogo de Libros</Text>
        <Text style={commonStyles.pageSubtitle}>
          Explora los títulos disponibles y solicita tu préstamo
        </Text>

        <TextInput
          style={commonStyles.input}
          placeholder="Buscar por título, autor o ISBN..."
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
        >
          <TouchableOpacity
            style={[styles.chip, categoria === '' && styles.chipActive]}
            onPress={() => setCategoria('')}
          >
            <Text style={[styles.chipText, categoria === '' && styles.chipTextActive]}>
              Todas
            </Text>
          </TouchableOpacity>
          {categories.map((cat) => {
            const active = categoria === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setCategoria(cat)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.availabilityRow}>
          {[
            { label: 'Todos', value: '' },
            { label: 'Disponibles', value: 'true' },
            { label: 'Sin stock', value: 'false' },
          ].map((opt) => {
            const active = disponible === opt.value;
            return (
              <TouchableOpacity
                key={opt.label}
                style={[styles.filterTab, active && styles.filterTabActive]}
                onPress={() => setDisponible(opt.value)}
              >
                <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>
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
        {Boolean(successMsg) && (
          <View style={commonStyles.alertSuccess}>
            <Text style={commonStyles.alertSuccessText}>{successMsg}</Text>
          </View>
        )}
      </View>

      {loading ? (
        <View style={commonStyles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={commonStyles.loadingText}>Cargando catálogo...</Text>
        </View>
      ) : (
        <FlatList
          data={books}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderBookItem}
          contentContainerStyle={commonStyles.contentPadding}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadBooks(true)}
              colors={[COLORS.primary]}
            />
          }
          ListEmptyComponent={
            <View style={commonStyles.card}>
              <Text style={commonStyles.emptyText}>
                No se encontraron libros con los filtros actuales.
              </Text>
            </View>
          }
        />
      )}

      <LoanRequestModal
        visible={Boolean(selectedBook)}
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onSuccess={handleLoanSuccess}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  filtersContainer: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
    backgroundColor: COLORS.background,
  },
  chipsScroll: {
    marginTop: 10,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.surface,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  availabilityRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTabTextActive: {
    color: COLORS.primaryText,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  bookTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textTitle,
    marginBottom: 3,
  },
  bookAuthor: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  bookIsbn: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 12,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  detailBtn: {
    flex: 1,
  },
  loanBtn: {
    flex: 1.5,
  },
});
