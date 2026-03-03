import React, { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { Auth } from './components/Auth';
import { Activity } from './components/Activity';
import { Monitor } from './components/Monitor';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMonitor, setIsMonitor] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      // Solo el docente puede ver el monitor
      if (u?.email === 'ricardomd2000@gmail.com') {
        // No forzamos setIsMonitor aquí para permitir que el docente empiece donde prefiera
      } else {
        setIsMonitor(false);
      }
    });
    return () => unsub();
  }, []);

  if (loading) return <div className="container">Cargando...</div>;

  if (!user) return <Auth />;

  return (
    <>
      {user?.email === 'ricardomd2000@gmail.com' && (
        <div style={{ position: 'fixed', bottom: '1rem', right: '1rem', zIndex: 1000 }}>
          <button
            onClick={() => setIsMonitor(!isMonitor)}
            style={{
              width: 'auto',
              borderRadius: '2rem',
              padding: '0.5rem 1rem',
              fontSize: '0.8rem',
              opacity: 0.8,
              background: 'var(--primary)',
              color: 'white',
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
              cursor: 'pointer'
            }}
          >
            {isMonitor ? 'Ver como Estudiante' : 'Ver como Monitor'}
          </button>
        </div>
      )}
      {isMonitor ? <Monitor /> : <Activity />}
    </>
  );
}

export default App;
