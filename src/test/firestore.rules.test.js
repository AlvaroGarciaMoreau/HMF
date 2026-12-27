import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, getDocs, collection, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

const PROJECT_ID = 'demo-hmfk-rules-test';
let testEnv;

describe('Firestore Security Rules — HMFK', () => {
  beforeAll(async () => {
    const rules = readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8');
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules,
        host: '127.0.0.1',
        port: 8180,
      },
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  afterAll(async () => {
    if (testEnv) {
      await testEnv.cleanup();
    }
  });

  const verifiedContext = (uid, email = `${uid}@hmfk.test`) =>
    testEnv.authenticatedContext(uid, { email, email_verified: true });

  const unverifiedContext = (uid, email = `${uid}@hmfk.test`) =>
    testEnv.authenticatedContext(uid, { email, email_verified: false });

  it('deniega acceso sin autenticación o con correo no verificado', async () => {
    const unauthDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(unauthDb, 'users/alice')));

    const unverifiedDb = unverifiedContext('alice').firestore();
    await assertFails(
      setDoc(doc(unverifiedDb, 'users/alice'), {
        email: 'alice@hmfk.test',
        createdAt: serverTimestamp(),
      })
    );
  });

  it('permite crear/leer perfil propio verificado y bloquea acceso cruzado y listado de /users', async () => {
    const aliceDb = verifiedContext('alice', 'alice@hmfk.test').firestore();
    const bobDb = verifiedContext('bob', 'bob@hmfk.test').firestore();

    await assertSucceeds(
      setDoc(doc(aliceDb, 'users/alice'), {
        email: 'alice@hmfk.test',
        createdAt: serverTimestamp(),
      })
    );

    // Suplantación de correo bloqueada
    await assertFails(
      setDoc(doc(bobDb, 'users/bob'), {
        email: 'otro@hmfk.test',
        createdAt: serverTimestamp(),
      })
    );

    // Bob no puede leer perfil de Alice ni listar /users
    await assertFails(getDoc(doc(bobDb, 'users/alice')));
    await assertFails(getDocs(collection(bobDb, 'users')));
  });

  it('valida esquema, límites y reglas de personas y veces', async () => {
    const aliceDb = verifiedContext('alice', 'alice@hmfk.test').firestore();
    const bobDb = verifiedContext('bob', 'bob@hmfk.test').firestore();

    // Crear persona válida
    const personaRef = doc(aliceDb, 'users/alice/personas/p1');
    await assertSucceeds(
      setDoc(personaRef, {
        nombre: 'Alex',
        alias: 'A.',
        colorEtiqueta: '#4f46e5',
        createdAt: serverTimestamp(),
      })
    );

    // Color inválido rechazado
    await assertFails(
      setDoc(doc(aliceDb, 'users/alice/personas/p_bad'), {
        nombre: 'Mal',
        alias: '',
        colorEtiqueta: 'azul',
        createdAt: serverTimestamp(),
      })
    );

    // Crear vez válida referenciando persona existente
    const vezRef = doc(aliceDb, 'users/alice/veces/v1');
    await assertSucceeds(
      setDoc(vezRef, {
        fecha: '2026-12-27',
        hora: '22:30',
        personaId: 'p1',
        personaNombre: 'Alex',
        descripcion: 'Noche tranquila',
        createdAt: serverTimestamp(),
      })
    );

    // Vez con persona inexistente rechazada
    await assertFails(
      setDoc(doc(aliceDb, 'users/alice/veces/v_bad_persona'), {
        fecha: '2026-12-27',
        hora: '',
        personaId: 'no-existe',
        personaNombre: 'Fantasma',
        descripcion: '',
        createdAt: serverTimestamp(),
      })
    );

    // Storage abuse (> 2000 caracteres) rechazado
    await assertFails(
      setDoc(doc(aliceDb, 'users/alice/veces/v_dos'), {
        fecha: '2026-12-27',
        hora: '',
        personaId: 'p1',
        personaNombre: 'Alex',
        descripcion: 'x'.repeat(2001),
        createdAt: serverTimestamp(),
      })
    );

    // Update válido (sin tocar createdAt) permitido; modificar createdAt bloqueado
    await assertSucceeds(
      updateDoc(vezRef, {
        descripcion: 'Nota actualizada',
        updatedAt: serverTimestamp(),
      })
    );

    await assertFails(
      updateDoc(vezRef, {
        createdAt: serverTimestamp(),
      })
    );

    // Aislamiento entre usuarios
    await assertFails(getDoc(doc(bobDb, 'users/alice/veces/v1')));
    await assertFails(deleteDoc(doc(bobDb, 'users/alice/veces/v1')));
  });
});
