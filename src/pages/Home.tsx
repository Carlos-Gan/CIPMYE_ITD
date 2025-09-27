// src/pages/Home.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { account, databases } from '../appwrite';
import { Query, type Models } from 'appwrite';

// Definimos la estructura del evento
interface Evento {
  $id: string;
  Nombre_Evento: string;
  Carrera: string;
  Fecha_Inicio: string;
  Fecha_Fin: string;
  Logo?: string; // si lo usas
}

interface Alertas {
  $id: string;
  Nombre_Alerta: string;
  Causa: string;
  Carrera: string;
  Fecha_Inicio: string;
  Fecha_Fin: string;
}

export default function Home() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [alertas, setAlertas] = useState<Alertas[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);

  const handleLogout = async () => {
    try {
      await account.deleteSession('current');
    } catch (e) {
      console.warn('No active session');
    }
    navigate('/login');
  };

  // Cargar eventos al montar el componente
  useEffect(() => {
    //Carga y muestra los datos del usuario
    const init = async () => {
      try {
        //Obtener usuario actual
        const loggedInUser = await account.get();
        setUser(loggedInUser);

        //Si obtiene los datos, busca los eventos
        const response = await databases.listDocuments(
          '68d6e25f000817163ca6',        // ← Reemplaza con tu Database ID
          'eventos_proximos',       // Nombre de tu colección
          [
            Query.orderAsc('Fecha_Inicio')
          ]
        );
        console.log('Eventos recibidos:', response.documents);
        setEventos(response.documents as unknown as Evento[]);

        //Si obtiene los datos, busca las alertas
        const alerts = await databases.listDocuments(
          '68d6e25f000817163ca6',
          'alertas_proximas',
          [
            Query.orderAsc('Fecha_Inicio')
          ]
        );
        console.log('Alertas recibidas:', alerts.documents);
        setAlertas(alerts.documents as unknown as Alertas[]);

      } catch (error) {
        console.error('No hay sesion activao ha fallado: ', error);
        //Si falla (no hay sesion), que redirija al login
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [navigate]);

  //Formatea la fecha para que aparezca mas simple
  const formatDate = (isoString: string): string => {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date)
      .replace('.', ''); // Elimina el punto que pone "sep." → "sep"
  };

  return (
    <div style={{
      display: 'flex',
      width: '100vw',
      height: '100vh',
      fontFamily: 'Arial, sans-serif',
      overflow: 'hidden'
    }}>
      {/* Main Content */}
      <div style={{
        flex: 1,
        padding: '20px',
        backgroundColor: '#fff',
        overflowY: 'auto'
      }}>
        {/* Header */}
        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          paddingBottom: '10px',
          borderBottom: '1px solid #ddd'
        }}>
          <div style={{
            width: '50px',
            height: '50px',
            backgroundColor: '#5d2a4c', // Color de fondo por si la imagen tarda en cargar o tiene transparencias
            borderRadius: '25px',
            overflow: 'hidden' // Esconde cualquier parte de la imagen que se salga del borde redondeado
          }}>
            <img
              src='/logo.png'
              alt='Logotipo'
              style={{
                width: '100%',     // La imagen ocupa todo el ancho del div
                height: '100%',    // La imagen ocupa toda la altura del div
                objectFit: 'scale-down', // Se asegura que la imagen cubra el espacio sin estirarse
                padding: '2px'
              }}
            />
          </div>

          <h2>Bienvenido, {user?.name}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={handleLogout}
              style={{
                padding: '8px 16px',
                backgroundColor: '#5d2a4c',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                cursor: 'pointer'
              }}
            >
              Cerrar Sesión
            </button>
            <button
              onClick={() => navigate('/perfil')} //Navegas a la página de perfil
              style={{
                padding: '8px 16px',
                backgroundColor: '#5d2a4c',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                cursor: 'pointer'
              }}
            >
              Perfil
            </button>
          </div>
        </header>
        {/* Search Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#ddd',
          borderRadius: '20px',
          padding: '8px 16px',
          marginBottom: '20px'
        }}>
          <span>🔍</span>
          <input
            type="text"
            placeholder="Buscar..."
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '16px',
              marginLeft: '10px',
              marginRight: '10px'
            }}
          />
          <span>🎤</span>
        </div>

        {/* Weekly Schedule */}
        <section style={{ marginBottom: '20px' }}>
          <h3>Itinerario Semanal</h3>
          <div style={{
            display: 'flex',
            gap: '10px',
            backgroundColor: '#ddd',
            padding: '10px',
            borderRadius: '20px',
            width: '100%'
          }}>
            {Array.from({ length: 7 }).map((_, i) => {
              const date = new Date();
              date.setDate(date.getDate() + i); // hoy + i días

              const dayName = date.toLocaleDateString('es-MX', { weekday: 'long' });
              const dayNumber = date.getDate();
              const dayOfWeek = date.getDay(); // 0 = Domingo, 6 = Sábado

              // Colores base
              let bgColor = '#000'; // entre semana
              if (i === 0) bgColor = '#5d2a4c'; // hoy resaltado
              if (dayOfWeek === 0 || dayOfWeek === 6) bgColor = '#7c7b7bff'; // sábado/domingo gris

              return (
                <div key={i} style={{
                  flex: 1,
                  minWidth: 0,
                  height: '100px',
                  backgroundColor: bgColor,
                  borderRadius: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: 'white',
                  fontSize: '14px',
                  textTransform: 'capitalize'
                }}>
                  <span>{dayName}</span>
                  <span style={{ fontWeight: 'bold', fontSize: '20px' }}>{dayNumber}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Access & My Spaces */}
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px', backgroundColor: '#ddd', padding: '20px', borderRadius: '10px' }}>
            <h3>Accesos Rápidos</h3>
            {/* ... tus accesos ... */}
          </div>
          <div style={{ flex: 1, minWidth: '300px', backgroundColor: '#ddd', padding: '20px', borderRadius: '10px' }}>
            <h3>Mis espacios</h3>
            {/* ... tus espacios ... */}
          </div>
        </div>

        <div style={{
          marginTop: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          backgroundColor: '#5d2a4c',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '20px',
          width: 'fit-content'
        }}>
          <div style={{
            width: '30px',
            height: '30px',
            backgroundColor: 'white',
            borderRadius: '50%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: '#5d2a4c',
            fontWeight: 'bold'
          }}>
            ?
          </div>
          <span>Dudas? Pregúntale a PolaIA!</span>
        </div>
      </div >

      {/* Right Sidebar - Eventos dinámicos */}
      < div style={{
        width: '300px',
        backgroundColor: '#eee',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        overflowY: 'auto'
      }
      }>
        {/* Eventos Próximos */}
        < div >
          <h3>Eventos Próximos</h3>
          {
            loading ? (
              <p>Cargando...</p>
            ) : eventos.length === 0 ? (
              <p>No hay eventos próximos.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {eventos.map(evento => (
                  <div key={evento.$id} style={{
                    backgroundColor: '#000',
                    color: 'white',
                    padding: '10px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    {evento.Logo ? (
                      <img
                        src={evento.Logo}
                        alt="Evento"
                        style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{
                        width: '50px',
                        height: '50px',
                        backgroundColor: 'white',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        color: '#000',
                        fontWeight: 'bold'
                      }}>
                        ?
                      </div>
                    )}
                    <div>
                      <div style={{ fontWeight: 'bold' }}>{evento.Nombre_Evento}</div>
                      <div style={{ fontSize: '12px' }}>{evento.Carrera}</div>
                      <div style={{ fontSize: '12px' }}>{formatDate(evento.Fecha_Inicio)} a {formatDate(evento.Fecha_Fin)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </div >

        {/* Alertas */}
        < div >
          <h3>Alertas 🚨</h3>
          {
            loading ? (
              <p>Cargando...</p>
            ) : alertas.length === 0 ? (
              <p>No hay eventos proximos.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {alertas.map(alerta => (
                  <div key={alerta.$id} style={{
                    backgroundColor: '#be7200ff',
                    color: 'white',
                    padding: '10px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <div>
                      <div style={{ fontWeight: 'bold' }}>{alerta.Nombre_Alerta}</div>
                      <div style={{ fontSize: '12px' }}>{alerta.Causa}</div>
                      <div style={{ fontSize: '12px' }}>{alerta.Carrera}</div>
                      <div style={{ fontSize: '12px' }}>{formatDate(alerta.Fecha_Inicio)} a {formatDate(alerta.Fecha_Fin)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </div >
      </div >
    </div >
  );
}