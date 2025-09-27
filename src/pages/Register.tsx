// src/pages/Register.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { account, databases } from '../appwrite';

const CARRERAS = [
  { value: '', label: 'Selecciona tu carrera' },
  { value: 'Ingeniería en Sistemas Computacionales', label: 'Ingeniería en Sistemas Computacionales' },
  { value: 'Tecnologías de la Información y Comunicación (TICs)', label: 'Tecnologías de la Información y Comunicación (TICs)' },
  { value: 'Ingeniería en Informática', label: 'Ingeniería en Informática' },
  { value: 'Ingeniería en Software', label: 'Ingeniería en Software' },
  { value: 'Otra', label: 'Otra' },
];

export default function Register() {
  const [usuario, setUsuario] = useState(''); // ← Nuevo campo: nombre de usuario
  const [nombre, setNombre] = useState('');   // ← Nombre completo
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [carrera, setCarrera] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const cleanUsuario = usuario.trim();
    const cleanNombre = nombre.trim();
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();
    const cleanCarrera = carrera.trim();

    if (!cleanUsuario || !cleanNombre || !cleanEmail || !cleanPassword) {
      setError('Todos los campos son obligatorios.');
      setLoading(false);
      return;
    }

    if (!cleanCarrera) {
      setError('Por favor selecciona tu carrera.');
      setLoading(false);
      return;
    }

    if (cleanUsuario.length < 3) {
      setError('El nombre de usuario debe tener al menos 3 caracteres.');
      setLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError('Por favor ingresa un correo electrónico válido.');
      setLoading(false);
      return;
    }

    if (cleanPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      setLoading(false);
      return;
    }

    try {
      // ✅ 1. Crear en Appwrite Auth → se guarda NOMBRE COMPLETO como "name"
      const newUser = await account.create(
        'unique()',
        cleanEmail,
        cleanPassword,
        cleanNombre // ← Esto se guarda en Auth como "name"
      );

      // ✅ 2. Iniciar sesión
      await account.createEmailPasswordSession(cleanEmail, cleanPassword);

      // ✅ 3. Guardar en tu colección "Usuarios"
      await databases.createDocument(
        '68d7487500315dc47f4e',
        'usuarios',
        'unique()',
        {
          $id: newUser.$id,
          usuario: cleanUsuario,   // ← Nombre de usuario (único)
          nombre: cleanNombre,     // ← Nombre completo (redundante, pero útil)
          carrera: cleanCarrera,
          nivel: 1,
          puntos: 0,
          insignias: 0,
          creditos: 0,
        }
      );

      navigate('/');
    } catch (err: any) {
      console.error('Error de Appwrite:', err);
      setError(err.message || 'No se pudo crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '420px', margin: '2rem auto', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Crear Cuenta</h2>
      {error && <p style={{ color: 'red', marginBottom: '1rem' }}>{error}</p>}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label>Nombre de usuario *</label>
          <input
            type="text"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            placeholder="ej: juanperez23"
            required
            style={{ width: '100%', padding: '0.5rem' }}
          />
        </div>

        <div>
          <label>Nombre completo *</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
            style={{ width: '100%', padding: '0.5rem' }}
          />
        </div>

        <div>
          <label>Carrera *</label>
          <select
            value={carrera}
            onChange={(e) => setCarrera(e.target.value)}
            required
            style={{ width: '100%', padding: '0.5rem' }}
          >
            {CARRERAS.map(opt => (
              <option key={opt.value} value={opt.value} disabled={opt.value === ''}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Email institucional *</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '0.5rem' }}
          />
        </div>

        <div>
          <label>Contraseña *</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            style={{ width: '100%', padding: '0.5rem' }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ padding: '0.75rem', backgroundColor: '#5d2a4c', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          {loading ? 'Creando cuenta...' : 'Registrarse'}
        </button>
      </form>

      <p style={{ marginTop: '1.5rem', textAlign: 'center' }}>
        ¿Ya tienes cuenta? <a href="/login">Inicia sesión</a>
      </p>
    </div>
  );
}