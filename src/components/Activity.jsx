import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { LogOut, Upload, Send, CheckCircle, Image as ImageIcon, MessageSquare, Heart } from 'lucide-react';

export const Activity = () => {
    const [activeTab, setActiveTab] = useState(1);
    const [data, setData] = useState({
        moment1Url: '',
        moment2Text: '',
        moment3Url: '',
        moment3Feedback: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [uploadProgress, setUploadProgress] = useState(0);

    useEffect(() => {
        if (!auth.currentUser) return;
        const unsub = onSnapshot(doc(db, 'submissions', auth.currentUser.uid), (doc) => {
            if (doc.exists()) {
                setData(prev => ({ ...prev, ...doc.data() }));
            }
        });
        return () => unsub();
    }, [auth.currentUser]);

    const compressImage = (file) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 800;
                    const MAX_HEIGHT = 600;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }
                    } else {
                        if (height > MAX_HEIGHT) {
                            width *= MAX_HEIGHT / height;
                            height = MAX_HEIGHT;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
                    resolve(dataUrl);
                };
            };
        });
    };

    const handleUpload = async (moment, file) => {
        if (!file) return;
        setLoading(true);
        setError('');
        setUploadProgress(20);

        try {
            const base64Image = await compressImage(file);
            setUploadProgress(70);

            const field = moment === 1 ? 'moment1Url' : 'moment3Url';
            await setDoc(doc(db, 'submissions', auth.currentUser.uid), {
                ...data,
                [field]: base64Image,
                email: auth.currentUser.email,
                lastUpdate: new Date().toISOString()
            }, { merge: true });

            setUploadProgress(100);
            setTimeout(() => {
                setLoading(false);
                setUploadProgress(0);
            }, 500);
        } catch (err) {
            setError("Error al procesar la imagen.");
            setLoading(false);
        }
    };

    const handleSaveText = async () => {
        setLoading(true);
        try {
            await setDoc(doc(db, 'submissions', auth.currentUser.uid), {
                ...data,
                email: auth.currentUser.email,
                lastUpdate: new Date().toISOString()
            }, { merge: true });
            // Show a temporary success state if needed
        } catch (err) {
            setError("Error al guardar.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.5rem' }}>Circulación Cerebral</h1>
                <button onClick={() => auth.signOut()} style={{ width: 'auto', padding: '0.5rem 1rem', background: 'var(--glass)', border: '1px solid var(--glass-border)' }}>
                    <LogOut size={16} /> Salir
                </button>
            </div>

            {/* Tabs Navigation */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                {[1, 2, 3].map(num => (
                    <button
                        key={num}
                        onClick={() => setActiveTab(num)}
                        style={{
                            flex: 1,
                            padding: '0.75rem',
                            background: activeTab === num ? 'var(--primary)' : 'var(--glass)',
                            color: activeTab === num ? 'white' : 'var(--text)',
                            border: 'none',
                            borderRadius: '0.5rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            minWidth: '120px',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        {num === 1 && <ImageIcon size={18} />}
                        {num === 2 && <MessageSquare size={18} />}
                        {num === 3 && <Heart size={18} />}
                        Momento {num}
                    </button>
                ))}
            </div>

            <div className="card" style={{ position: 'relative' }}>
                {error && <div className="error-message" style={{ marginBottom: '1rem' }}>{error}</div>}

                {activeTab === 1 && (
                    <div className="fade-in">
                        <h2 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Momento 1: Registro Visual del Polígono</h2>
                        <p style={{ marginBottom: '1.5rem' }}>Sube una imagen de tu esquema inicial del Polígono de Willis.</p>

                        <div
                            className="upload-area"
                            onClick={() => !loading && document.getElementById('file1').click()}
                            style={{ borderStyle: data.moment1Url ? 'solid' : 'dashed', borderColor: data.moment1Url ? 'var(--primary)' : 'var(--glass-border)' }}
                        >
                            {data.moment1Url ? (
                                <img src={data.moment1Url} alt="Momento 1" style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '0.5rem' }} />
                            ) : (
                                <Upload size={48} color="var(--primary)" style={{ opacity: 0.5 }} />
                            )}
                            <p style={{ marginTop: '1rem' }}>{loading ? 'Procesando...' : data.moment1Url ? 'Haz clic para cambiar la imagen' : 'Haz clic para subir tu imagen'}</p>
                            <input id="file1" type="file" accept="image/*" hidden onChange={(e) => handleUpload(1, e.target.files[0])} disabled={loading} />
                        </div>
                    </div>
                )}

                {activeTab === 2 && (
                    <div className="fade-in">
                        <h2 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Momento 2: Análisis de Arterias Mayores</h2>
                        <p style={{ marginBottom: '1rem' }}>Busca un caso clínico o información sobre una de las arterias mayores y explica sus síntomas asociados.</p>
                        <textarea
                            value={data.moment2Text}
                            onChange={(e) => setData({ ...data, moment2Text: e.target.value })}
                            onBlur={handleSaveText}
                            placeholder="Escribe aquí tu explicación de los síntomas..."
                            style={{ minHeight: '200px', marginBottom: '1.5rem' }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button onClick={handleSaveText} disabled={loading} style={{ width: 'auto' }}>
                                <Send size={18} /> {loading ? 'Guardando...' : 'Guardar Progreso'}
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 3 && (
                    <div className="fade-in">
                        <h2 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Momento 3: Percepción y Realimentación</h2>

                        <div style={{ marginBottom: '2rem' }}>
                            <p style={{ marginBottom: '1rem' }}>Sube una foto que represente tu percepción de la actividad (Pulgar arriba/medio/abajo).</p>
                            <div
                                className="upload-area"
                                onClick={() => !loading && document.getElementById('file3').click()}
                                style={{ borderStyle: data.moment3Url ? 'solid' : 'dashed', borderColor: data.moment3Url ? 'var(--primary)' : 'var(--glass-border)' }}
                            >
                                {data.moment3Url ? (
                                    <img src={data.moment3Url} alt="Momento 3" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '0.5rem' }} />
                                ) : (
                                    <Upload size={48} color="var(--primary)" style={{ opacity: 0.5 }} />
                                )}
                                <p style={{ marginTop: '1rem' }}>{loading ? 'Guardando...' : data.moment3Url ? 'Haz clic para cambiar la foto' : 'Haz clic para subir foto del pulgar'}</p>
                                <input id="file3" type="file" accept="image/*" hidden onChange={(e) => handleUpload(3, e.target.files[0])} disabled={loading} />
                            </div>
                        </div>

                        <div>
                            <p style={{ marginBottom: '1rem' }}>Comparte tu realimentación sobre la actividad:</p>
                            <textarea
                                value={data.moment3Feedback || ''}
                                onChange={(e) => setData({ ...data, moment3Feedback: e.target.value })}
                                onBlur={handleSaveText}
                                placeholder="¿Qué te pareció la actividad? ¿Qué aprendiste?..."
                                style={{ minHeight: '120px', marginBottom: '1.5rem' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <button onClick={handleSaveText} disabled={loading} style={{ width: 'auto' }}>
                                    <CheckCircle size={18} /> {loading ? 'Guardando...' : 'Finalizar y Guardar'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {loading && uploadProgress > 0 && (
                    <div className="progress-container" style={{ marginTop: '1rem' }}>
                        <div className="progress-bar" style={{ width: `${uploadProgress}%` }}></div>
                        <small>{uploadProgress}%</small>
                    </div>
                )}
            </div>

            <p style={{ textAlign: 'center', marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                Tu progreso se guarda automáticamente al cambiar de campo o al subir imágenes.
            </p>
        </div>
    );
};
