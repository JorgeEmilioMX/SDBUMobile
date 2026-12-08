import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'biblioteca_token';
const USER_KEY = 'biblioteca_user';

/** Guarda de forma encriptada el token JWT y los datos del usuario en SecureStore. */
export async function saveSession(token, user) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
}

/** Obtiene el token JWT almacenado en SecureStore. */
export async function getToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

/** Obtiene y deserializa los datos del usuario almacenados en SecureStore. */
export async function getStoredUser() {
  const raw = await SecureStore.getItemAsync(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Elimina el token JWT y los datos del usuario de SecureStore. */
export async function clearSession() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}
