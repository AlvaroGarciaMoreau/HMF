import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  createPersona,
  createVez,
  deletePersona,
  deleteVez,
  subscribePersonas,
  subscribeVeces,
  updatePersona,
  updateVez,
} from '../firebase/firestoreService';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const uid = isAuthenticated && user?.uid ? user.uid : null;

  const [personasState, setPersonasState] = useState({ ownerUid: null, items: [] });
  const [vecesState, setVecesState] = useState({ ownerUid: null, items: [] });
  const [errorState, setErrorState] = useState({ ownerUid: null, message: '' });

  useEffect(() => {
    if (!uid) {
      return undefined;
    }

    const unsubPersonas = subscribePersonas(
      uid,
      (items) => {
        setPersonasState({ ownerUid: uid, items });
        setErrorState((prev) =>
          prev.ownerUid === uid && prev.message ? { ownerUid: uid, message: '' } : prev
        );
      },
      (err) => {
        console.error('Error al escuchar personas:', err);
        setPersonasState({ ownerUid: uid, items: [] });
        setErrorState({
          ownerUid: uid,
          message: 'No se pudieron cargar tus personas. Comprueba tu conexión o permisos.',
        });
      }
    );

    const unsubVeces = subscribeVeces(
      uid,
      (items) => {
        setVecesState({ ownerUid: uid, items });
        setErrorState((prev) =>
          prev.ownerUid === uid && prev.message ? { ownerUid: uid, message: '' } : prev
        );
      },
      (err) => {
        console.error('Error al escuchar registros:', err);
        setVecesState({ ownerUid: uid, items: [] });
        setErrorState({
          ownerUid: uid,
          message: 'No se pudieron cargar tus registros. Comprueba tu conexión o permisos.',
        });
      }
    );

    return () => {
      unsubPersonas();
      unsubVeces();
    };
  }, [uid]);

  const personas = useMemo(
    () => (uid && personasState.ownerUid === uid ? personasState.items : []),
    [uid, personasState]
  );

  const veces = useMemo(
    () => (uid && vecesState.ownerUid === uid ? vecesState.items : []),
    [uid, vecesState]
  );

  const loading = Boolean(uid) && (personasState.ownerUid !== uid || vecesState.ownerUid !== uid);
  const error = uid && errorState.ownerUid === uid ? errorState.message : '';

  const personasById = useMemo(() => {
    const map = new Map();
    for (const p of personas) {
      map.set(p.id, p);
    }
    return map;
  }, [personas]);

  const addPersona = useCallback(
    async (payload) => {
      if (!uid) throw new Error('Sesión no autenticada.');
      return createPersona(uid, payload);
    },
    [uid]
  );

  const editPersona = useCallback(
    async (personaId, payload) => {
      if (!uid) throw new Error('Sesión no autenticada.');
      return updatePersona(uid, personaId, payload);
    },
    [uid]
  );

  const removePersona = useCallback(
    async (personaId) => {
      if (!uid) throw new Error('Sesión no autenticada.');
      return deletePersona(uid, personaId);
    },
    [uid]
  );

  const addVez = useCallback(
    async (payload) => {
      if (!uid) throw new Error('Sesión no autenticada.');
      return createVez(uid, payload);
    },
    [uid]
  );

  const editVez = useCallback(
    async (vezId, payload) => {
      if (!uid) throw new Error('Sesión no autenticada.');
      return updateVez(uid, vezId, payload);
    },
    [uid]
  );

  const removeVez = useCallback(
    async (vezId) => {
      if (!uid) throw new Error('Sesión no autenticada.');
      return deleteVez(uid, vezId);
    },
    [uid]
  );

  const value = useMemo(
    () => ({
      personas,
      personasById,
      veces,
      loading,
      error,
      addPersona,
      editPersona,
      removePersona,
      addVez,
      editVez,
      removeVez,
    }),
    [
      personas,
      personasById,
      veces,
      loading,
      error,
      addPersona,
      editPersona,
      removePersona,
      addVez,
      editVez,
      removeVez,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData debe utilizarse dentro de DataProvider.');
  }
  return ctx;
}
