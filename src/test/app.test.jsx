import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Login } from '../pages/Login';
import { Register } from '../pages/Register';
import { Recovery } from '../pages/Recovery';
import { Home } from '../pages/Home';
import { Estadisticas } from '../pages/Estadisticas';
import { toIsoDate } from '../utils/dateUtils';

const mockAuth = {
  user: null,
  loading: false,
  isAuthenticated: false,
  isUnverified: false,
  isFirebaseConfigured: true,
  useEmulators: true,
  login: vi.fn(),
  loginWithGoogle: vi.fn(),
  register: vi.fn(),
  resendVerificationEmail: vi.fn(),
  refreshVerificationStatus: vi.fn(),
  resetPassword: vi.fn(),
  logout: vi.fn(),
};

const mockData = {
  actividades: [
    { id: 'a1', nombre: 'Romántico', colorEtiqueta: '#4f46e5' },
  ],
  actividadesById: new Map([
    ['a1', { id: 'a1', nombre: 'Romántico', colorEtiqueta: '#4f46e5' }],
  ]),
  veces: [
    {
      id: 'v1',
      fecha: toIsoDate(new Date()),
      hora: '22:30',
      actividadId: 'a1',
      actividadNombre: 'Romántico',
      porno: true,
      descripcion: 'Noche tranquila en casa',
    },
  ],
  loading: false,
  error: '',
  addActividad: vi.fn(async (data) => ({ id: 'a2', ...data })),
  editActividad: vi.fn(),
  removeActividad: vi.fn(),
  addVez: vi.fn(),
  editVez: vi.fn(),
  removeVez: vi.fn(),
};

vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockAuth,
}));

vi.mock('../context/DataContext', () => ({
  useData: () => mockData,
}));

vi.mock('../utils/pdfGenerator', () => ({
  generateStatsPdf: vi.fn(() => 'hmfk-informe-2026-12-01_2026-12-31.pdf'),
}));

beforeEach(() => {
  vi.clearAllMocks();
  HTMLDialogElement.prototype.showModal = vi.fn(function () {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function () {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  });
});

describe('HMFK UI Pages', () => {
  it('renderiza Login en español con autocomplete y botón Google', async () => {
    mockAuth.isAuthenticated = false;
    mockAuth.isUnverified = false;
    mockAuth.user = null;

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Iniciar sesión en HMFK/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Correo electrónico/i)).toHaveAttribute('autocomplete', 'username');
    expect(screen.getByLabelText(/^Contraseña$/i)).toHaveAttribute(
      'autocomplete',
      'current-password'
    );
    expect(screen.getByRole('link', { name: /Crear cuenta/i })).toHaveAttribute('href', '/register');
    expect(screen.getByRole('link', { name: /¿Olvidaste tu contraseña\?/i })).toHaveAttribute(
      'href',
      '/recovery'
    );

    const googleBtn = screen.getByRole('button', { name: /Continuar con Google/i });
    expect(googleBtn).toBeInTheDocument();
    fireEvent.click(googleBtn);
    await waitFor(() => {
      expect(mockAuth.loginWithGoogle).toHaveBeenCalledTimes(1);
    });
  });

  it('muestra aviso y botón de reenvío cuando el correo no está verificado', () => {
    mockAuth.user = { uid: 'u1', email: 'pendiente@hmfk.test', emailVerified: false };
    mockAuth.isUnverified = true;
    mockAuth.isAuthenticated = false;

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(screen.getByText(/Verificación de correo pendiente/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reenviar correo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Comprobar verificación/i })).toBeInTheDocument();
  });

  it('renderiza Register y Recovery en español', () => {
    mockAuth.user = null;
    mockAuth.isUnverified = false;
    mockAuth.isAuthenticated = false;

    const { unmount } = render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /Crear cuenta en HMFK/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Registrarse con Google/i })).toBeInTheDocument();
    expect(screen.getByText(/Mínimo 8 caracteres/i)).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter>
        <Recovery />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /Recuperar contraseña/i })).toBeInTheDocument();
  });

  it('renderiza Home con calendario en español, desplegable Qué se hizo sin Con quién y alta rápida inline', () => {
    mockAuth.user = { uid: 'u1', email: 'demo@hmfk.test', emailVerified: true };
    mockAuth.isAuthenticated = true;
    mockAuth.isUnverified = false;

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /^Calendario$/i })).toBeInTheDocument();
    expect(screen.getByText('Noche tranquila en casa')).toBeInTheDocument();
    expect(screen.getByText('22:30')).toBeInTheDocument();

    const fab = screen.getByRole('button', { name: /Nuevo registro/i });
    fireEvent.click(fab);
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
    expect(screen.getByRole('combobox', { name: /Qué se hizo/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /^Porno$/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/Con quién/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Añadir nueva opción en Qué se hizo/i })
    ).toBeInTheDocument();
  });

  it('renderiza Estadísticas con KPIs, filtros de periodo y exportación PDF', () => {
    mockAuth.user = { uid: 'u1', email: 'demo@hmfk.test', emailVerified: true };
    mockAuth.isAuthenticated = true;
    mockAuth.isUnverified = false;

    render(
      <MemoryRouter>
        <Estadisticas />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Estadísticas e Informes/i })).toBeInTheDocument();
    expect(screen.getByText(/^Con porno$/i)).toBeInTheDocument();
    expect(screen.getByText(/Distribución por qué se hizo/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Semanal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mensual' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anual' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Por fechas' })).toBeInTheDocument();

    const pdfBtn = screen.getByRole('button', { name: /Exportar PDF/i });
    fireEvent.click(pdfBtn);
    expect(screen.getByText(/Informe descargado: hmfk-informe-/i)).toBeInTheDocument();
  });
});
