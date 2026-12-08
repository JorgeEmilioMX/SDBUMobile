import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import AdminPanelScreen from '../screens/AdminPanelScreen';
import CatalogScreen from '../screens/CatalogScreen';
import DetailScreen from '../screens/DetailScreen';
import LoginScreen from '../screens/LoginScreen';
import MyLoansScreen from '../screens/MyLoansScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RegisterScreen from '../screens/RegisterScreen';
import { COLORS } from '../theme/styles';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const sharedHeaderOptions = {
  headerStyle: { backgroundColor: COLORS.dark },
  headerTintColor: COLORS.white,
  headerTitleStyle: { fontWeight: '700' },
};

/** Stack de navegación interno para el Catálogo de Libros y su vista de Detalle. */
function CatalogStack() {
  return (
    <Stack.Navigator screenOptions={sharedHeaderOptions}>
      <Stack.Screen
        name="CatalogList"
        component={CatalogScreen}
        options={{ title: 'Biblioteca UTR' }}
      />
      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={{ title: 'Detalle del Libro' }}
      />
    </Stack.Navigator>
  );
}

/** Navegador de pestañas inferiores condicionado por rol (USER vs ADMIN). */
function MainTabs() {
  const { isAdmin } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...sharedHeaderOptions,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'book-outline';
          if (route.name === 'Catálogo') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'Mis Préstamos') {
            iconName = focused ? 'time' : 'time-outline';
          } else if (route.name === 'Admin') {
            iconName = focused ? 'shield-checkmark' : 'shield-checkmark-outline';
          } else if (route.name === 'Perfil') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Catálogo"
        component={CatalogStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Mis Préstamos"
        component={MyLoansScreen}
        options={{ title: 'Mis Préstamos' }}
      />
      {isAdmin && (
        <Tab.Screen
          name="Admin"
          component={AdminPanelScreen}
          options={{ title: 'Panel Admin' }}
        />
      )}
      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{ title: 'Mi Perfil' }}
      />
    </Tab.Navigator>
  );
}

/** Navegador raíz de la aplicación móvil que conmuta entre flujo público y autenticado. */
export default function AppNavigator() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.splashContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.splashText}>Cargando sesión...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={sharedHeaderOptions}>
      {!isAuthenticated ? (
        <>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: 'Registro de Estudiante' }}
          />
        </>
      ) : (
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  splashText: {
    marginTop: 10,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
});
