import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  createActividad,
  createVez,
  deleteActividad,
  deleteVez,
  subscribeActividades,
  subscribeVeces,
  updateActividad,
  updateVez,
} from '../firebase/firestoreService';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const uid = isAuthenticated && user?.uid ? user.uid : null;

  const [actividadesState, setActividadesState] = useState({ ownerUid: null, items: [] });
  const [vecesState, setVecesState] = useState({ ownerUid: null, items: [] });
  const [errorState, setErrorState] = useState({ ownerUid: null, message: '' });

  useEffect(() => {
    if (!uid) {
      return undefined;
    }

    const unsubActividades = subscribeActividades(
      uid,
      (items) => {
        setActividadesState({ ownerUid: uid, items });
        setErrorState((prev) =>
          prev.ownerUid === uid && prev.message ? { ownerUid: uid, message: '' } : prev
        );
      },
      (err) => {
        console.error('Error al escuchar actividades:', err);
        setActividadesState({ ownerUid: uid, items: [] });
        setErrorState({
          ownerUid: uid,
          message: 'No se pudieron cargar tus opciones de «Qué se hizo». Comprueba tu conexión o permisos.',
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
      unsubActividades();
      unsubVeces();
    };
  }, [uid]);

  const actividades = useMemo(
    () => (uid && actividadesState.ownerUid === uid ? actividadesState.items : []),
    [uid, actividadesState]
  );

  const veces = useMemo(
    () => (uid && vecesState.ownerUid === uid ? vecesState.items : []),
    [uid, vecesState]
  );

  const loading =
    Boolean(uid) && (actividadesState.ownerUid !== uid || vecesState.ownerUid !== uid);
  const error = uid && errorState.ownerUid === uid ? errorState.message : '';

  const actividadesById = useMemo(() => {
    const map = new Map();
    for (const item of actividades) {
      map.set(item.id, item);
    }
    return map;
  }, [actividades]);

  const addActividad = useCallback(
    async (payload) => {
      if (!uid) throw new Error('Sesión no autenticada.');
      return createActividad(uid, payload);
    },
    [uid]
  );

  const editActividad = useCallback(
    async (actividadId, payload) => {
      if (!uid) throw new Error('Sesión no autenticada.');
      return updateActividad(uid, actividadId, payload);
    },
    [uid]
  );

  const removeActividad = useCallback(
    async (actividadId) => {
      if (!uid) throw new Error('Sesión no autenticada.');
      return deleteActividad(uid, actividadId);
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
      actividades,
      actividadesById,
      veces,
      loading,
      error,
      addActividad,
      editActividad,
      removeActividad,
      addVez,
      editVez,
      removeVez,
    }),
    [
      actividades,
      actividadesById,
      veces,
      loading,
      error,
      addActividad,
      editActividad,
      removeActividad,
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
