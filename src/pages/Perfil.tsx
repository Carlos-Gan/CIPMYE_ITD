// src/pages/Perfil.tsx
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { account, databases } from '../appwrite';
import { Query } from 'appwrite';

// Tipos
interface Usuario {
  $id: string;
  userId: string;
  nombre: string;
  carrera: string;
  nivel: number;
  puntos: number;
  insignias: number;
  avatarUrl?: string;
  creditos: CreditoInfo;
}

interface CreditoInfo {
  obtenidos: number;
  total: number;
}

interface Materia {
  $id: string;
  userId: string;
  nombre: string;
  profesor: string;
  horario: string;
  aula?: string;
  creditos?: number;
}

interface Evento {
  $id: string;
  userId: string;
  titulo: string;
  fecha: string; // ISO string
}

export default function Perfil() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<Usuario | null>(null);
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [eventos, setEventos] = useState<Evento[]>([]);

  // Fecha estable para useMemo
  const todayKey = new Date().toISOString().split('T')[0];

  const weekDays = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const dayName = d.toLocaleDateString('es-MX', { weekday: 'short' });
      const dayNumber = d.getDate();
      const dayOfWeek = d.getDay();
      return { date: d, dayName, dayNumber, dayOfWeek, index: i };
    });
  }, [todayKey]);

  // Formatear fecha
  const formatDate = (isoString: string): string => {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date).replace('.', '');
  };

  // Cargar datos
  useEffect(() => {
    const loadData = async () => {
      try {
        // 1. Verificar sesión PRIMERO
        const session = await account.get();
        const userId = session.$id;

        // 2. Cargar datos de la BD
        const [usuariosRes, materiasRes, eventosRes] = await Promise.all([
          databases.listDocuments('68d7487500315dc47f4e', 'usuarios', [Query.equal('userId', userId)]),
          databases.listDocuments('68d7487500315dc47f4e', 'materias', [Query.equal('userId', userId)]),
          databases.listDocuments('68d7487500315dc47f4e', 'agendas', [
            Query.equal('userId', userId),
            Query.equal('estado', 'pendiente')
          ])
        ]);

        // 3. Si no hay perfil, ¡no es error de sesión!
        if (usuariosRes.documents.length === 0) {
          console.warn('Usuario autenticado pero sin perfil en BD');
          // Opcional: redirigir a un "completar perfil" o mostrar mensaje
          // Pero NO al login
        }

        setUser(usuariosRes.documents[0] as unknown as Usuario || null);
        setMaterias(materiasRes.documents as unknown as Materia[]);
        setEventos(eventosRes.documents as unknown as Evento[]);
      } catch (error: any) {
        console.error('Error en Perfil:', error);

        // Solo redirigir a login si el error es de autenticación
        if (error.code === 401 || error.type === 'general_unauthorized') {
          navigate('/login');
        } else {
          // Otro error (BD, red, etc.): mostrar mensaje, pero no cerrar sesión
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await account.deleteSession('current');
      navigate('/login');
    } catch (e) {
      console.warn('No active session');
    }
  };

  if (loading) {
    return <div className="perfil-container">Cargando perfil...</div>;
  }

  if (!user) {
    return <div className="perfil-container">Perfil no encontrado.</div>;
  }

  const creditosObtenidos = user.creditos?.obtenidos || 0;
  const creditosTotal = user.creditos?.total || 160;
  const porcentajeCreditos = (creditosObtenidos / creditosTotal) * 100;

  return (
    <div className="perfil-container">
      {/* Header */}
      <header className="perfil-header">
        <button className="perfil-back" onClick={() => navigate(-1)}>←</button>
        <h1>Mi espacio</h1>
        <div className="perfil-header-right">
          <span>Nivel {user.nivel}</span>
          <button className="btn ajustes">Ajustes</button>
        </div>
      </header>

      <main className="perfil-main">
        {/* Columna izquierda */}
        <aside className="perfil-aside">
          <div className="avatar">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="avatar" />
            ) : (
              <span>👤</span>
            )}
          </div>
          <h2>{user.nombre}</h2>
          <p>{user.carrera}</p>

          <div className="perfil-insignias">
            <span>Insignias: {user.insignias} ★</span>
            <span>Puntos: {user.puntos}</span>
          </div>

          <button className="btn perfil-btn">Ver perfil completo</button>

          <div className="creditos">
            <strong>Créditos</strong>
            <div className="barra">
              <div
                className="progreso"
                style={{ width: `${porcentajeCreditos}%` }}
              ></div>
            </div>
            <span>
              {creditosObtenidos}/{creditosTotal}
            </span>
          </div>
        </aside>

        {/* Columna central */}
        <section className="perfil-content">
          <div className="card">
            <h3>Mi horario</h3>
            <div className="horario">
              {weekDays.map((w) => {
                const isWeekend = w.dayOfWeek === 0 || w.dayOfWeek === 6;
                const isToday = w.index === 0;
                const className = isWeekend
                  ? 'dia finsemana'
                  : isToday
                    ? 'dia hoy'
                    : 'dia normal';
                return (
                  <div key={w.index} className={className}>
                    <span>{w.dayName}</span>
                    <strong>{w.dayNumber}</strong>
                  </div>
                );
              })}
            </div>
            <div className="eventos">
              <h4>Próximos eventos</h4>
              {eventos.length === 0 ? (
                <p>No hay eventos pendientes.</p>
              ) : (
                <ul>
                  {eventos.map((ev) => (
                    <li key={ev.$id}>
                      {ev.titulo} • {formatDate(ev.fecha)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="card">
            <h3>Mis materias</h3>
            {materias.length === 0 ? (
              <p>No estás inscrito en ninguna materia.</p>
            ) : (
              <div className="materias">
                {materias.map((m) => (
                  <div key={m.$id} className="materia">
                    <div className="nombre">{m.nombre}</div>
                    <div className="profesor">{m.profesor}</div>
                    <div className="horario">{m.horario}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3>Calificaciones recientes</h3>
            <div className="calificaciones">
              <div className="nota">Algoritmos <strong>9.2</strong></div>
              <div className="nota">BD I <strong>8.7</strong></div>
            </div>
          </div>
        </section>

        {/* Columna derecha */}
        <aside className="perfil-aside-right">
          <div className="card">
            <h4>Insignias</h4>
            <div className="insignias-grid">
              {Array.from({ length: user.insignias }).map((_, i) => (
                <div key={i} className="insignia">🏅</div>
              ))}
            </div>
            <div>Total: {user.insignias}</div>
          </div>

          <div className="card">
            <h4>Estadísticas</h4>
            <ul>
              <li>Proyectos: 12</li>
              <li>Créditos: {creditosObtenidos}</li>
              <li>Actividades: 5</li>
            </ul>
          </div>

          <div className="card">
            <h4>Nivel {user.nivel}</h4>
            <div className="barra">
              <div className="progreso" style={{ width: "45%" }}></div>
            </div>
          </div>

          <button className="btn actividades">Mis actividades</button>
        </aside>
      </main>
    </div>
  );
}