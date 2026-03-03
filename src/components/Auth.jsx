import React, { useState } from 'react';
import { auth } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';

export const Auth = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleAuth = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isRegister) {
                await createUserWithEmailAndPassword(auth, email, password);
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                <h1>{isRegister ? 'Registro' : 'Ingreso'}</h1>
                <form onSubmit={handleAuth}>
                    <div className="input-group">
                        <label>Correo Electrónico</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="input-group">
                        <label>Contraseña</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    {error && <p style={{ color: 'var(--error)', marginBottom: '1rem' }}>{error}</p>}
                    <button type="submit">{isRegister ? 'Crear Cuenta' : 'Entrar'}</button>
                </form>
                <p style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    {isRegister ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}
                    <span
                        style={{ color: 'var(--primary)', cursor: 'pointer', marginLeft: '0.5rem' }}
                        onClick={() => setIsRegister(!isRegister)}
                    >
                        {isRegister ? 'Ingresa aquí' : 'Regístrate aquí'}
                    </span>
                </p>
            </div>
        </div>
    );
};
