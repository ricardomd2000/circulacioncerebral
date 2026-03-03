import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { LogOut, Monitor as MonitorIcon, User } from 'lucide-react';

export const Monitor = () => {
    const [submissions, setSubmissions] = useState([]);

    useEffect(() => {
        const q = query(collection(db, 'submissions'), orderBy('lastUpdate', 'desc'));
        const unsub = onSnapshot(q, (snapshot) => {
            setSubmissions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        return () => unsub();
    }, []);

    return (
        <div className="container" style={{ maxWidth: '1200px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2><MonitorIcon style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} /> Monitor en Tiempo Real</h2>
                <button onClick={() => auth.signOut()} style={{ width: 'auto', padding: '0.5rem 1rem', background: 'var(--glass)', border: '1px solid var(--glass-border)' }}>
                    <LogOut size={16} /> Salir
                </button>
            </div>

            <div className="status-grid">
                {submissions.map((sub) => (
                    <div key={sub.id} className="student-card">
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem', gap: '0.75rem' }}>
                            <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '50%' }}>
                                <User size={16} />
                            </div>
                            <div>
                                <strong style={{ display: 'block' }}>{sub.email}</strong>
                                <small style={{ color: 'var(--text-muted)' }}>{sub.lastUpdate ? new Date(sub.lastUpdate).toLocaleTimeString() : '---'}</small>
                            </div>
                        </div>

                        <div style={{ fontSize: '0.85rem' }}>
                            <div style={{ marginBottom: '1rem' }}>
                                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Momento 1:</span>
                                {sub.moment1Url ? <img src={sub.moment1Url} alt="Moment 1" style={{ width: '100%', borderRadius: '0.5rem', marginTop: '0.5rem', border: '1px solid var(--glass-border)' }} /> : <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Pendiente</p>}
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Momento 2:</span>
                                <p style={{ marginTop: '0.5rem', background: 'var(--glass)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                                    {sub.moment2Text || 'Pendiente'}
                                </p>
                            </div>

                            <div>
                                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Momento 3:</span>
                                {sub.moment3Url ? <img src={sub.moment3Url} alt="Moment 3" style={{ width: '100%', borderRadius: '0.5rem', marginTop: '0.5rem', border: '1px solid var(--glass-border)' }} /> : <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Pendiente</p>}
                            </div>
                        </div>
                    </div>
                ))}
                {submissions.length === 0 && (
                    <p style={{ textAlign: 'center', gridColumn: '1/-1', color: 'var(--text-muted)', padding: '4rem' }}>
                        Esperando envíos de estudiantes...
                    </p>
                )}
            </div>
        </div>
    );
};
