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
      // Simpke logic: if email is rericardomd2000, it's the teacher
      if (u?.email === 'ricardomd2000@gmail.com') setIsMonitor(true);
      else setIsMonitor(false);
    });
    return () => unsub();
  }, []);

  if (loading) return <div className="container">Cargando...</div>;

  if (!user) return <Auth />;

  return (
    <>
      <div style={{ position: 'fixed', bottom: '1rem', right: '1rem', zIndex: 1000 }}>
        <button
          onClick={() => setIsMonitor(!isMonitor)}
          style={{ width: 'auto', borderRadius: '2rem', padding: '0.5rem 1rem', fontSize: '0.8rem', opacity: 0.6 }}
        >
          {isMonitor ? 'Ver como Estudiante' : 'Ver como Monitor'}
        </button>
      </div>
      {isMonitor ? <Monitor /> : <Activity />}
    </>
  );
}

export default App;
