import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { createBook, getBooks, updateBook } from '../services/booksService';
import { getLoans, returnLoan } from '../services/loansService';
import { getUsers, updateUserRole, updateUserStatus } from '../services/usersService';
import { COLORS, commonStyles } from '../theme/styles';

const INITIAL_BOOK_FORM = {
  isbn: '',
  titulo: '',
  autor: '',
  categoria: '',
  stockTotal: '',
};

/** Pantalla A4 + Pantalla 3: Panel de Administrador con pestañas de Libros, Préstamos y Usuarios. */
export default function AdminPanelScreen({ navigation }) {
  const { user: currentUser, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('books');

  const [books, setBooks] = useState([]);
  const [bookForm, setBookForm] = useState(INITIAL_BOOK_FORM);
  const [editingBookId, setEditingBookId] = useState(null);
  const [bookFieldErrors, setBookFieldErrors] = useState({});
  const [booksLoading, setBooksLoading] = useState(false);
  const [bookSubmitting, setBookSubmitting] = useState(false);

  const [loans, setLoans] = useState([]);
  const [loanFilter, setLoanFilter] = useState('');
  const [observationsById, setObservationsById] = useState({});
  const [loansLoading, setLoansLoading] = useState(false);
  const [returningId, setReturningId] = useState(null);

  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [userActiveFilter, setUserActiveFilter] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  /** Carga todos los libros para la pestaña de gestión del catálogo. */
  const loadBooks = useCallback(async () => {
    setBooksLoading(true);
    setError('');
    try {
      const data = await getBooks();
      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los libros.');
    } finally {
      setBooksLoading(false);
    }
  }, []);

  /** Carga todos los préstamos para el control administrativo y devoluciones. */
  const loadLoans = useCallback(async () => {
    setLoansLoading(true);
    setError('');
    try {
      const data = await getLoans({ estatus: loanFilter });
      setLoans(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los préstamos.');
    } finally {
      setLoansLoading(false);
    }
  }, [loanFilter]);

  /** Carga los usuarios del equipo aplicando búsqueda y filtros de rol y estatus. */
  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    setError('');
    try {
      const data = await getUsers({
        search: userSearch.trim(),
        rol: userRoleFilter,
        activo: userActiveFilter,
      });
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los usuarios.');
    } finally {
      setUsersLoading(false);
    }
  }, [userSearch, userRoleFilter, userActiveFilter]);

  useEffect(() => {
    if (!isAdmin) return;
    if (activeTab === 'books') loadBooks();
    if (activeTab === 'loans') loadLoans();
    if (activeTab === 'users') loadUsers();
  }, [isAdmin, activeTab, loadBooks, loadLoans, loadUsers]);

  /** Actualiza los inputs controlados del formulario de alta/edición de libros. */
  const handleChange = (name, value) => {
    setBookForm((prev) => ({ ...prev, [name]: value }));
    setBookFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  /** Carga los datos de un libro seleccionado para editarlo. */
  const handleSelect = (book) => {
    setError('');
    setSuccess('');
    setBookFieldErrors({});
    setEditingBookId(book.id);
    setBookForm({
      isbn: book.isbn || '',
      titulo: book.titulo || '',
      autor: book.autor || '',
      categoria: book.categoria || '',
      stockTotal: String(book.stockTotal ?? book.stockDisponible ?? ''),
    });
  };

  /** Cancela la edición de un libro y limpia el formulario. */
  const handleCancelEdit = () => {
    setEditingBookId(null);
    setBookFieldErrors({});
    setBookForm(INITIAL_BOOK_FORM);
  };

  /** Valida y guarda un libro nuevo o actualizado en la API. */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');
    setBookFieldErrors({});

    if (!bookForm.titulo.trim() || !bookForm.autor.trim() || !bookForm.stockTotal.trim()) {
      setError('Título, autor y stock total son obligatorios.');
      return;
    }

    if (!editingBookId && (!bookForm.isbn.trim() || !bookForm.categoria.trim())) {
      setError('ISBN y categoría son obligatorios al registrar un libro.');
      return;
    }

    const parsedStock = Number(bookForm.stockTotal);
    if (!Number.isInteger(parsedStock) || parsedStock < 1) {
      const msg = 'El stock total debe ser un número entero mayor o igual a 1.';
      setBookFieldErrors({ stockTotal: msg });
      setError(msg);
      return;
    }

    setBookSubmitting(true);
    try {
      if (editingBookId) {
        await updateBook(editingBookId, {
          titulo: bookForm.titulo.trim(),
          autor: bookForm.autor.trim(),
          categoria: bookForm.categoria.trim(),
          stockTotal: Number(bookForm.stockTotal),
        });
        setSuccess('Libro actualizado correctamente.');
      } else {
        await createBook({
          isbn: bookForm.isbn.trim(),
          titulo: bookForm.titulo.trim(),
          autor: bookForm.autor.trim(),
          categoria: bookForm.categoria.trim(),
          stockTotal: Number(bookForm.stockTotal),
        });
        setSuccess('Libro registrado correctamente.');
      }
      setEditingBookId(null);
      setBookForm(INITIAL_BOOK_FORM);
      await loadBooks();
    } catch (err) {
      setBookFieldErrors(err.fieldErrors || {});
      setError(err.message || 'No se pudo guardar el libro.');
    } finally {
      setBookSubmitting(false);
    }
  };

  /** Actualiza las observaciones escritas para la devolución de un préstamo. */
  const handleObservationChange = (loanId, value) => {
    setObservationsById((prev) => ({ ...prev, [loanId]: value }));
  };

  /** Registra la devolución de un préstamo activo (PATCH /api/loans/books/{id}/return). */
  const handleReturn = async (loanId) => {
    setError('');
    setSuccess('');
    setReturningId(loanId);
    try {
      await returnLoan(loanId, {
        observaciones: observationsById[loanId]?.trim() || 'Entregado en buen estado',
      });
      setSuccess(`Devolución registrada para el préstamo #${loanId}.`);
      await loadLoans();
    } catch (err) {
      setError(err.message || 'Error al registrar la devolución.');
    } finally {
      setReturningId(null);
    }
  };

  /** Alterna el rol de un usuario entre USER y ADMIN. */
  const handleRoleChange = async (targetUser, newRole) => {
    setError('');
    setSuccess('');
    setUpdatingUserId(targetUser.id);
    try {
      await updateUserRole(targetUser.id, newRole);
      setSuccess(`Rol de ${targetUser.nombre} actualizado a ${newRole}.`);
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, rol: newRole } : u))
      );
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el rol.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  /** Activa o desactiva la cuenta de un usuario registrado. */
  const handleToggleStatus = async (targetUser) => {
    setError('');
    setSuccess('');
    setUpdatingUserId(targetUser.id);
    const nextActive = !targetUser.activo;
    try {
      await updateUserStatus(targetUser.id, nextActive);
      setSuccess(
        nextActive
          ? `Usuario ${targetUser.nombre} activado.`
          : `Usuario ${targetUser.nombre} desactivado.`
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, activo: nextActive } : u))
      );
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el estatus del usuario.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  if (!isAdmin) {
    return (
      <View style={commonStyles.centerContainer}>
        <View style={[commonStyles.card, styles.restrictedCard]}>
          <Text style={commonStyles.pageTitle}>403 — Acceso Restringido</Text>
          <Text style={styles.restrictedText}>
            No tienes permisos de administrador para acceder a esta sección.
          </Text>
          <TouchableOpacity
            style={[commonStyles.btn, commonStyles.btnPrimary]}
            onPress={() => navigation.navigate('Catálogo')}
          >
            <Text style={commonStyles.btnTextPrimary}>Volver al Catálogo</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={commonStyles.screenContainer}
      contentContainerStyle={commonStyles.contentPadding}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={commonStyles.pageTitle}>Panel de Administrador</Text>
      <Text style={commonStyles.pageSubtitle}>
        Gestión de catálogo, devoluciones y usuarios
      </Text>

      <View style={styles.tabsRow}>
        {[
          { key: 'books', label: 'Libros' },
          { key: 'loans', label: 'Préstamos' },
          { key: 'users', label: 'Usuarios' },
        ].map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabBtn, active && styles.tabBtnActive]}
              onPress={() => {
                setError('');
                setSuccess('');
                setActiveTab(tab.key);
              }}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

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

      {activeTab === 'books' && (
        <View>
          <View style={commonStyles.card}>
            <Text style={styles.sectionTitle}>
              {editingBookId ? 'Editar Libro' : 'Registrar Nuevo Libro'}
            </Text>

            <View style={commonStyles.formGroup}>
              <Text style={commonStyles.label}>ISBN</Text>
              <TextInput
                style={[
                  commonStyles.input,
                  editingBookId && styles.disabledInput,
                  bookFieldErrors.isbn && commonStyles.inputError,
                ]}
                value={bookForm.isbn}
                onChangeText={(value) => handleChange('isbn', value)}
                placeholder="978-0132350884"
                editable={!editingBookId && !bookSubmitting}
              />
              {Boolean(bookFieldErrors.isbn) && (
                <Text style={commonStyles.fieldError}>{bookFieldErrors.isbn}</Text>
              )}
            </View>

            <View style={commonStyles.formGroup}>
              <Text style={commonStyles.label}>Título</Text>
              <TextInput
                style={[commonStyles.input, bookFieldErrors.titulo && commonStyles.inputError]}
                value={bookForm.titulo}
                onChangeText={(value) => handleChange('titulo', value)}
                placeholder="Clean Code"
                editable={!bookSubmitting}
              />
              {Boolean(bookFieldErrors.titulo) && (
                <Text style={commonStyles.fieldError}>{bookFieldErrors.titulo}</Text>
              )}
            </View>

            <View style={commonStyles.formGroup}>
              <Text style={commonStyles.label}>Autor</Text>
              <TextInput
                style={[commonStyles.input, bookFieldErrors.autor && commonStyles.inputError]}
                value={bookForm.autor}
                onChangeText={(value) => handleChange('autor', value)}
                placeholder="Robert C. Martin"
                editable={!bookSubmitting}
              />
              {Boolean(bookFieldErrors.autor) && (
                <Text style={commonStyles.fieldError}>{bookFieldErrors.autor}</Text>
              )}
            </View>

            <View style={commonStyles.formGroup}>
              <Text style={commonStyles.label}>Categoría</Text>
              <TextInput
                style={[commonStyles.input, bookFieldErrors.categoria && commonStyles.inputError]}
                value={bookForm.categoria}
                onChangeText={(value) => handleChange('categoria', value)}
                placeholder="Software"
                editable={!bookSubmitting}
              />
              {Boolean(bookFieldErrors.categoria) && (
                <Text style={commonStyles.fieldError}>{bookFieldErrors.categoria}</Text>
              )}
            </View>

            <View style={commonStyles.formGroup}>
              <Text style={commonStyles.label}>Stock Total</Text>
              <TextInput
                style={[
                  commonStyles.input,
                  bookFieldErrors.stockTotal && commonStyles.inputError,
                ]}
                value={bookForm.stockTotal}
                onChangeText={(value) => handleChange('stockTotal', value)}
                placeholder="5"
                keyboardType="numeric"
                editable={!bookSubmitting}
              />
              {Boolean(bookFieldErrors.stockTotal) && (
                <Text style={commonStyles.fieldError}>{bookFieldErrors.stockTotal}</Text>
              )}
            </View>

            <View style={styles.formButtonsRow}>
              {Boolean(editingBookId) && (
                <TouchableOpacity
                  style={[
                    commonStyles.btn,
                    commonStyles.btnSecondary,
                    styles.flexBtn,
                    bookSubmitting && commonStyles.btnDisabled,
                  ]}
                  onPress={handleCancelEdit}
                  disabled={bookSubmitting}
                >
                  <Text style={commonStyles.btnTextSecondary}>Cancelar</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[
                  commonStyles.btn,
                  commonStyles.btnPrimary,
                  styles.flexBtn,
                  bookSubmitting && commonStyles.btnDisabled,
                ]}
                onPress={handleSubmit}
                disabled={bookSubmitting}
              >
                {bookSubmitting ? (
                  <ActivityIndicator color={COLORS.white} size="small" />
                ) : (
                  <Text style={commonStyles.btnTextPrimary}>
                    {editingBookId ? 'Actualizar Libro' : 'Registrar Libro'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.listHeading}>Libros Registrados</Text>
          {booksLoading ? (
            <View style={styles.loadingBlock}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={commonStyles.loadingText}>Cargando libros...</Text>
            </View>
          ) : books.length === 0 ? (
            <View style={commonStyles.card}>
              <Text style={commonStyles.emptyText}>No hay libros registrados.</Text>
            </View>
          ) : (
            books.map((book) => (
              <View key={book.id} style={commonStyles.card}>
                <View style={styles.rowBetween}>
                  <View style={[commonStyles.badge, commonStyles.badgeCategory]}>
                    <Text style={[commonStyles.badgeText, commonStyles.badgeCategoryText]}>
                      {book.categoria}
                    </Text>
                  </View>
                  <View
                    style={[
                      commonStyles.badge,
                      Number(book.stockDisponible) > 0
                        ? commonStyles.badgeSuccess
                        : commonStyles.badgeDanger,
                    ]}
                  >
                    <Text
                      style={[
                        commonStyles.badgeText,
                        Number(book.stockDisponible) > 0
                          ? commonStyles.badgeSuccessText
                          : commonStyles.badgeDangerText,
                      ]}
                    >
                      {book.stockDisponible} / {book.stockTotal}
                    </Text>
                  </View>
                </View>
                <Text style={styles.itemTitle}>{book.titulo}</Text>
                <Text style={styles.itemSub}>
                  {book.autor} · ISBN: {book.isbn}
                </Text>
                <TouchableOpacity
                  style={[commonStyles.btn, commonStyles.btnSecondary, commonStyles.btnSm]}
                  onPress={() => handleSelect(book)}
                >
                  <Text style={commonStyles.btnTextSecondary}>Editar</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      )}

      {activeTab === 'loans' && (
        <View>
          <View style={styles.filterPillsRow}>
            {[
              { label: 'Todos', value: '' },
              { label: 'PRESTADO', value: 'PRESTADO' },
              { label: 'DEVUELTO', value: 'DEVUELTO' },
            ].map((opt) => {
              const active = loanFilter === opt.value;
              return (
                <TouchableOpacity
                  key={opt.label}
                  style={[styles.pillBtn, active && styles.pillBtnActive]}
                  onPress={() => setLoanFilter(opt.value)}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {loansLoading ? (
            <View style={styles.loadingBlock}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={commonStyles.loadingText}>Cargando préstamos...</Text>
            </View>
          ) : loans.length === 0 ? (
            <View style={commonStyles.card}>
              <Text style={commonStyles.emptyText}>No hay préstamos registrados.</Text>
            </View>
          ) : (
            loans.map((loan) => {
              const id = loan.loanId ?? loan.id;
              const isReturned = loan.estatus === 'DEVUELTO';
              const isOverdue = Boolean(loan.vencido) && !isReturned;
              const processing = returningId === id;

              return (
                <View key={id} style={commonStyles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.itemTitle}>{loan.libro}</Text>
                    <View style={styles.inlineBadges}>
                      <View
                        style={[
                          commonStyles.badge,
                          isReturned ? commonStyles.badgeSuccess : commonStyles.badgeWarning,
                        ]}
                      >
                        <Text
                          style={[
                            commonStyles.badgeText,
                            isReturned
                              ? commonStyles.badgeSuccessText
                              : commonStyles.badgeWarningText,
                          ]}
                        >
                          {loan.estatus}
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

                  <Text style={styles.itemSub}>
                    Usuario: {loan.usuario} ({loan.matricula})
                  </Text>
                  <Text style={styles.itemSub}>
                    Préstamo: {loan.fechaPrestamo || '-'} · Límite:{' '}
                    {loan.fechaDevolucionEstimada || '-'}
                  </Text>

                  {isReturned ? (
                    <Text style={styles.returnedObs}>
                      Observaciones: {loan.observaciones || 'Devuelto'}
                    </Text>
                  ) : (
                    <View style={styles.returnBox}>
                      <TextInput
                        style={commonStyles.input}
                        placeholder="Observaciones de devolución..."
                        value={observationsById[id] || ''}
                        onChangeText={(value) => handleObservationChange(id, value)}
                        editable={!processing}
                      />
                      <TouchableOpacity
                        style={[
                          commonStyles.btn,
                          commonStyles.btnPrimary,
                          styles.returnBtn,
                          processing && commonStyles.btnDisabled,
                        ]}
                        disabled={processing}
                        onPress={() => handleReturn(id)}
                      >
                        {processing ? (
                          <ActivityIndicator color={COLORS.white} size="small" />
                        ) : (
                          <Text style={commonStyles.btnTextPrimary}>Registrar Devolución</Text>
                        )}
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
      )}

      {activeTab === 'users' && (
        <View>
          <View style={commonStyles.card}>
            <Text style={styles.sectionTitle}>Gestión de Usuarios</Text>
            <TextInput
              style={commonStyles.input}
              placeholder="Buscar por nombre, matrícula o correo..."
              value={userSearch}
              onChangeText={setUserSearch}
              autoCapitalize="none"
            />

            <View style={[styles.filterPillsRow, styles.filterSpacing]}>
              {[
                { label: 'Todos roles', value: '' },
                { label: 'USER', value: 'USER' },
                { label: 'ADMIN', value: 'ADMIN' },
              ].map((opt) => {
                const active = userRoleFilter === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.label}
                    style={[styles.pillBtn, active && styles.pillBtnActive]}
                    onPress={() => setUserRoleFilter(opt.value)}
                  >
                    <Text style={[styles.pillText, active && styles.pillTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.filterPillsRow}>
              {[
                { label: 'Todos', value: '' },
                { label: 'Activos', value: 'true' },
                { label: 'Inactivos', value: 'false' },
              ].map((opt) => {
                const active = userActiveFilter === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.label}
                    style={[styles.pillBtn, active && styles.pillBtnActive]}
                    onPress={() => setUserActiveFilter(opt.value)}
                  >
                    <Text style={[styles.pillText, active && styles.pillTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {usersLoading ? (
            <View style={styles.loadingBlock}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={commonStyles.loadingText}>Cargando usuarios...</Text>
            </View>
          ) : users.length === 0 ? (
            <View style={commonStyles.card}>
              <Text style={commonStyles.emptyText}>
                No hay usuarios que coincidan con los filtros.
              </Text>
            </View>
          ) : (
            users.map((u) => {
              const isSelf = u.id === currentUser?.id;
              const updating = updatingUserId === u.id;
              const nextRole = u.rol === 'ADMIN' ? 'USER' : 'ADMIN';

              return (
                <View key={u.id} style={commonStyles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.itemTitle}>{u.nombre}</Text>
                    <View style={styles.inlineBadges}>
                      <View style={[commonStyles.badge, commonStyles.badgeRole]}>
                        <Text style={[commonStyles.badgeText, commonStyles.badgeRoleText]}>
                          {u.rol}
                        </Text>
                      </View>
                      <View
                        style={[
                          commonStyles.badge,
                          u.activo ? commonStyles.badgeSuccess : commonStyles.badgeDanger,
                        ]}
                      >
                        <Text
                          style={[
                            commonStyles.badgeText,
                            u.activo ? commonStyles.badgeSuccessText : commonStyles.badgeDangerText,
                          ]}
                        >
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <Text style={styles.itemSub}>Matrícula: {u.matricula}</Text>
                  <Text style={styles.itemSub}>{u.email}</Text>

                  <View style={styles.userActionsRow}>
                    <TouchableOpacity
                      style={[
                        commonStyles.btn,
                        commonStyles.btnSecondary,
                        commonStyles.btnSm,
                        styles.flexBtn,
                        (updating || isSelf) && commonStyles.btnDisabled,
                      ]}
                      disabled={updating || isSelf}
                      onPress={() => handleRoleChange(u, nextRole)}
                    >
                      <Text style={commonStyles.btnTextSecondary}>
                        {isSelf ? 'Tu cuenta' : `Cambiar a ${nextRole}`}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        commonStyles.btn,
                        u.activo ? commonStyles.btnDanger : commonStyles.btnPrimary,
                        commonStyles.btnSm,
                        styles.flexBtn,
                        (updating || isSelf) && commonStyles.btnDisabled,
                      ]}
                      disabled={updating || isSelf}
                      onPress={() => handleToggleStatus(u)}
                    >
                      <Text style={commonStyles.btnTextPrimary}>
                        {u.activo ? 'Desactivar' : 'Activar'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  restrictedCard: {
    width: '100%',
    gap: 12,
  },
  restrictedText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textTitle,
    marginBottom: 12,
  },
  disabledInput: {
    backgroundColor: COLORS.categoryBg,
    color: COLORS.textMuted,
  },
  formButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  flexBtn: {
    flex: 1,
  },
  listHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textTitle,
    marginTop: 6,
    marginBottom: 10,
  },
  loadingBlock: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  inlineBadges: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  itemTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textTitle,
    marginBottom: 4,
  },
  itemSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  filterSpacing: {
    marginTop: 10,
  },
  pillBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  pillBtnActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  pillTextActive: {
    color: COLORS.primaryText,
  },
  returnBox: {
    marginTop: 8,
    gap: 8,
  },
  returnBtn: {
    marginTop: 2,
  },
  returnedObs: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    marginTop: 4,
  },
  userActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
});
