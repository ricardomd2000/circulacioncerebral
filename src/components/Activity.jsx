import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { LogOut, Upload, Send, CheckCircle } from 'lucide-react';

export const Activity = () => {
    const [step, setStep] = useState(1);
    const [data, setData] = useState({
        moment1Url: '',
        moment2Text: '',
        moment3Url: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [uploadProgress, setUploadProgress] = useState(0);

    useEffect(() => {
        if (!auth.currentUser) return;
        const unsub = onSnapshot(doc(db, 'submissions', auth.currentUser.uid), (doc) => {
            if (doc.exists()) {
                const submission = doc.data();
                setData(submission);
                if (submission.moment3Url) setStep(4);
                else if (submission.moment2Text) setStep(3);
                else if (submission.moment1Url) setStep(2);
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

                    // Compress as JPEG with 0.6 quality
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
            // Step 1: Compress
            setUploadProgress(40);
            const base64Image = await compressImage(file);
            setUploadProgress(70);

            // Step 2: Save to Firestore
            const update = moment === 1 ? { moment1Url: base64Image } : { moment3Url: base64Image };

            await setDoc(doc(db, 'submissions', auth.currentUser.uid), {
                ...data,
                ...update,
                email: auth.currentUser.email,
                lastUpdate: new Date().toISOString()
            }, { merge: true });

            setUploadProgress(100);
            setTimeout(() => {
                setLoading(false);
                setUploadProgress(0);
            }, 500);
        } catch (err) {
            console.error("General error:", err);
            setError("Error al procesar la imagen. Verifica el formato.");
            setLoading(false);
        }
    };

    const handleMoment2 = async () => {
        setLoading(true);
        try {
            await setDoc(doc(db, 'submissions', auth.currentUser.uid), {
                ...data,
                moment2Text: data.moment2Text,
                email: auth.currentUser.email,
                lastUpdate: new Date().toISOString()
            }, { merge: true });
            setStep(3);
        } catch (err) {
            setError("Error al guardar respuesta.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Actividad: Circulación Cerebral</h1>
                <button onClick={() => auth.signOut()} style={{ width: 'auto', padding: '0.5rem 1rem', background: 'var(--glass)', border: '1px solid var(--glass-border)' }}>
                    <LogOut size={16} /> Salir
                </button>
            </div>

            <div className="card">
                <div className="step-indicator">
                    {[1, 2, 3].map(i => (
                        <div key={i} className={`step ${step >= i ? 'active' : ''}`}>
                            {step > i ? <CheckCircle size={16} /> : i}
                        </div>
                    ))}
                </div>

                {error && <div className="error-message" style={{ marginBottom: '1rem' }}>{error}</div>}

                {step === 1 && (
                    <div className="fade-in">
                        <h2 style={{ color: 'var(--primary)' }}>Momento 1: Registro Visual Inicial</h2>
                        <p>Sube una imagen de tu esquema o notas iniciales sobre la circulación cerebral.</p>
                        <div className="upload-area" onClick={() => !loading && document.getElementById('file1').click()}>
                            <Upload size={48} color="var(--primary)" style={{ opacity: 0.5 }} />
                            <p>{loading ? 'Comprimiendo y guardando...' : 'Haz clic para subir imagen'}</p>
                            <input
                                id="file1"
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) => handleUpload(1, e.target.files[0])}
                                disabled={loading}
                            />
                        </div>
                        {loading && (
                            <div className="progress-container" style={{ marginTop: '1rem' }}>
                                <div className="progress-bar" style={{ width: `${uploadProgress}%` }}></div>
                                <small>{uploadProgress}%</small>
                            </div>
                        )}
                    </div>
                )}

                {step === 2 && (
                    <div className="fade-in">
                        <h2 style={{ color: 'var(--primary)' }}>Momento 2: Análisis Teórico</h2>
                        <p>Describe brevemente el trayecto de la arteria carótida interna.</p>
                        <textarea
                            value={data.moment2Text}
                            onChange={(e) => setData({ ...data, moment2Text: e.target.value })}
                            placeholder="Escribe tu análisis aquí..."
                            style={{ minHeight: '150px', marginBottom: '1.5rem' }}
                        />
                        <button onClick={handleMoment2} disabled={loading || !data.moment2Text}>
                            {loading ? 'Guardando...' : <><Send size={18} /> Continuar al Momento 3</>}
                        </button>
                    </div>
                )}

                {step === 3 && (
                    <div className="fade-in">
                        <h2 style={{ color: 'var(--primary)' }}>Momento 3: Conclusión Visual</h2>
                        <p>Sube la imagen final de tu modelo del Polígono de Willis completado.</p>
                        <div className="upload-area" onClick={() => !loading && document.getElementById('file3').click()}>
                            <Upload size={48} color="var(--primary)" style={{ opacity: 0.5 }} />
                            <p>{loading ? 'Comprimiendo y guardando...' : 'Haz clic para subir imagen'}</p>
                            <input
                                id="file3"
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) => handleUpload(3, e.target.files[0])}
                                disabled={loading}
                            />
                        </div>
                        {loading && (
                            <div className="progress-container" style={{ marginTop: '1rem' }}>
                                <div className="progress-bar" style={{ width: `${uploadProgress}%` }}></div>
                                <small>{uploadProgress}%</small>
                            </div>
                        )}
                    </div>
                )}

                {step === 4 && (
                    <div className="fade-in" style={{ textAlign: 'center', padding: '2rem' }}>
                        <CheckCircle size={64} color="#10b981" style={{ marginBottom: '1rem' }} />
                        <h2>¡Actividad Completada!</h2>
                        <p>Tus respuestas han sido enviadas exitosamente al monitor del docente.</p>
                        <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            {data.moment1Url && <div className="preview-card"><small>Momento 1</small><img src={data.moment1Url} alt="Preview 1" /></div>}
                            {data.moment3Url && <div className="preview-card"><small>Momento 3</small><img src={data.moment3Url} alt="Preview 3" /></div>}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
