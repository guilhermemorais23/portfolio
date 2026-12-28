// Login de mentira da demo: já abre dentro do app, e quem sair entra por qualquer botão.
export class FirebaseError extends Error {
  code: string;
  constructor(code: string, message = code) {
    super(message);
    this.code = code;
  }
}

const pessoa = {
  uid: "voce",
  email: "voce@exemplo.com",
  displayName: "Rafael",
  providerData: [{ providerId: "google.com" }],
  getIdToken: async () => "demo",
};

type Pessoa = typeof pessoa;
type Ouvinte = (user: Pessoa | null) => void;

const CHAVE = "par-demo:saiu";
const ouvintes = new Set<Ouvinte>();
const auth: { currentUser: Pessoa | null } = { currentUser: sessionStorage.getItem(CHAVE) ? null : pessoa };

async function trocar(user: Pessoa | null) {
  auth.currentUser = user;
  if (user) sessionStorage.removeItem(CHAVE);
  else sessionStorage.setItem(CHAVE, "1");
  ouvintes.forEach((avisar) => avisar(user));
  return { user: pessoa };
}

const entrar = () => trocar(pessoa);
const nada = async () => undefined;

export const initializeApp = () => ({});
export const getAuth = () => auth;
export const connectAuthEmulator = () => undefined;
export function onIdTokenChanged(_auth: unknown, ouvinte: Ouvinte) {
  ouvintes.add(ouvinte);
  queueMicrotask(() => ouvinte(auth.currentUser));
  return () => ouvintes.delete(ouvinte);
}
export const signInWithEmailAndPassword = entrar;
export const signInWithPopup = entrar;
export const signInWithRedirect = entrar;
export const createUserWithEmailAndPassword = entrar;
export const signOut = () => trocar(null);
export const sendPasswordResetEmail = nada;
export const updateProfile = nada;
export const reauthenticateWithCredential = nada;
export const verifyBeforeUpdateEmail = nada;
export const EmailAuthProvider = { credential: () => ({}) };
export class GoogleAuthProvider {}
export class OAuthProvider {
  addScope() {}
  setCustomParameters() {}
}
export type User = Pessoa;
