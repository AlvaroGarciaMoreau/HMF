import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  getDocs,
} from 'firebase/firestore';
import { db } from './config';
import { validateActividadPayload, validateRegistroPayload } from '../utils/validation';

function assertDb() {
  if (!db) {
    throw new Error('Firebase no está configurado. Revisa el archivo .env.local.');
  }
}

/**
 * Crea el documento base de perfil users/{uid} si aún no existe.
 * Solo se invoca con sesión activa y correo verificado.
 */
export async function ensureUserProfile(uid, email) {
  assertDb();
  if (!uid || !email) return;

  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) {
    await setDoc(userRef, {
      email,
      createdAt: serverTimestamp(),
    });
  }
}

/**
 * Suscripción en tiempo real a users/{uid}/actividades ("Qué se hizo") ordenadas alfabéticamente.
 */
export function subscribeActividades(uid, onData, onError) {
  assertDb();
  const actividadesRef = collection(db, 'users', uid, 'actividades');
  const q = query(actividadesRef, orderBy('nombre', 'asc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function createActividad(uid, payload) {
  assertDb();
  const result = validateActividadPayload(payload);
  if (!result.valid) {
    throw new Error(result.error);
  }

  const actividadesRef = collection(db, 'users', uid, 'actividades');
  const docRef = await addDoc(actividadesRef, {
    ...result.data,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...result.data,
  };
}

export async function updateActividad(uid, actividadId, payload) {
  assertDb();
  const result = validateActividadPayload(payload);
  if (!result.valid) {
    throw new Error(result.error);
  }

  const actividadRef = doc(db, 'users', uid, 'actividades', actividadId);
  await updateDoc(actividadRef, {
    ...result.data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteActividad(uid, actividadId) {
  assertDb();
  const actividadRef = doc(db, 'users', uid, 'actividades', actividadId);
  await deleteDoc(actividadRef);
}

function sortVecesDesc(items) {
  return [...items].sort((a, b) => {
    const dateCmp = (b.fecha || '').localeCompare(a.fecha || '');
    if (dateCmp !== 0) return dateCmp;
    const timeCmp = (b.hora || '').localeCompare(a.hora || '');
    if (timeCmp !== 0) return timeCmp;
    const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

/**
 * Suscripción en tiempo real a users/{uid}/veces ordenadas por fecha descendente.
 */
export function subscribeVeces(uid, onData, onError) {
  assertDb();
  const vecesRef = collection(db, 'users', uid, 'veces');
  const q = query(vecesRef, orderBy('fecha', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      onData(sortVecesDesc(items));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

/**
 * Consulta directa a Firestore filtrada por rango de fechas ISO [startIso, endIso].
 */
export async function queryVecesByDateRange(uid, startIso, endIso) {
  assertDb();
  const vecesRef = collection(db, 'users', uid, 'veces');
  const q = query(
    vecesRef,
    where('fecha', '>=', startIso),
    where('fecha', '<=', endIso),
    orderBy('fecha', 'desc')
  );
  const snapshot = await getDocs(q);
  return sortVecesDesc(
    snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }))
  );
}

export async function createVez(uid, payload) {
  assertDb();
  const result = validateRegistroPayload(payload);
  if (!result.valid) {
    throw new Error(result.error);
  }

  const vecesRef = collection(db, 'users', uid, 'veces');
  const docRef = await addDoc(vecesRef, {
    ...result.data,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...result.data,
  };
}

export async function updateVez(uid, vezId, payload) {
  assertDb();
  const result = validateRegistroPayload(payload);
  if (!result.valid) {
    throw new Error(result.error);
  }

  const vezRef = doc(db, 'users', uid, 'veces', vezId);
  await updateDoc(vezRef, {
    ...result.data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteVez(uid, vezId) {
  assertDb();
  const vezRef = doc(db, 'users', uid, 'veces', vezId);
  await deleteDoc(vezRef);
}
