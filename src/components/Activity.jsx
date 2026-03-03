import React, { useState, useEffect } from 'react';
import { db, storage, auth } from '../firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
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

    const handleUpload = async (moment, file) => {
        if (!file) return;
        setLoading(true);
        setError('');
        setUploadProgress(0);

        try {
            const storageRef = ref(storage, `uploads/${auth.currentUser.uid}/${moment}_${Date.now()}_${file.name}`);
            const uploadTask = import('firebase/storage').then(({ uploadBytesResumable }) => uploadBytesResumable(storageRef, file));

            // Note: Directly using ref logic but adding listeners
            const { uploadBytesResumable } = await import('firebase/storage');
            const task = uploadBytesResumable(storageRef, file);

            return new Promise((resolve, reject) => {
                task.on('state_changed',
                    (snapshot) => {
                        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                        setUploadProgress(Math.round(progress));
                    },
                    (err) => {
                        console.error("Upload error:", err);
                        let msg = "Error al subir archivo.";
                        if (err.code === 'storage/unauthorized') msg = "No tienes permiso para subir. Revisa tu cuenta.";
                        if (err.code === 'storage/retry-limit-exceeded') msg = "Tiempo de espera agotado. Revisa tu conexión.";
                        setError(msg);
                        setLoading(false);
                        reject(err);
                    },
                    async () => {
                        const url = await getDownloadURL(storageRef);
                        const update = moment === 1 ? { moment1Url: url } : { moment3Url: url };

                        await setDoc(doc(db, 'submissions', auth.currentUser.uid), {
                            ...data,
                            ...update,
                            email: auth.currentUser.email,
                            lastUpdate: new Date().toISOString()
                        }, { merge: true });

                        setLoading(false);
                        setUploadProgress(0);
                        resolve();
                    }
                );
            });
        } catch (err) {
            console.error("General error:", err);
            setError("Error inesperado. Intenta de nuevo.");
            setLoading(false);
        }
    };

    const handleMoment2 = async () => {
        setLoading(true);
        setError('');
        try {
            await setDoc(doc(db, 'submissions', auth.currentUser.uid), {
                ...data,
                email: auth.currentUser.email,
                lastUpdate: new Date().toISOString()
            }, { merge: true });
        } catch (err) {
            console.error("Submit error:", err);
            setError("Error al guardar respuesta. Intenta de nuevo.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2>Actividad: Circulación Cerebral</h2>
                <button onClick={() => auth.signOut()} style={{ width: 'auto', padding: '0.5rem 1rem', background: 'var(--glass)', border: '1px solid var(--glass-border)' }}>
                    <LogOut size={16} style={{ marginRight: '0.5rem' }} /> Salir
                </button>
            </div>

            <div className="card">
                {error && <p style={{ color: 'var(--error)', marginBottom: '1rem', textAlign: 'center' }}>{error}</p>}
                {step === 1 && (
                    <div className="moment-step">
                        <h3>Momento 1: Anatomía Vascular</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Sube una foto de tu esquema realizado sobre el Polígono de Willis.</p>
                        <input type="file" id="moment1" hidden onChange={(e) => handleUpload(1, e.target.files[0])} />
                        <div className="file-upload" onClick={() => !loading && document.getElementById('moment1').click()} style={{ cursor: loading ? 'not-allowed' : 'pointer' }}>
                            <Upload size={32} style={{ marginBottom: '1rem', color: 'var(--primary)', opacity: loading ? 0.5 : 1 }} />
                            <p>{loading ? (uploadProgress > 0 ? `Subiendo: ${uploadProgress}%` : 'Iniciando...') : 'Seleccionar Imagen'}</p>
                            {loading && (
                                <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)', marginTop: '0.5rem', borderRadius: '2px' }}>
                                    <div style={{ width: `${uploadProgress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.3s ease', borderRadius: '2px' }} />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="moment-step">
                        <h3>Momento 2: Correlación Clínica</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Escribe la importancia clínica de la autorregulación cerebral y qué arterias forman el sistema carotídeo.</p>
                        <textarea
                            rows="5"
                            value={data.moment2Text}
                            onChange={(e) => setData({ ...data, moment2Text: e.target.value })}
                            placeholder="Escribe tu respuesta aquí..."
                        />
                        <button onClick={handleMoment2} disabled={loading} style={{ marginTop: '1rem' }}>
                            <Send size={16} style={{ marginRight: '0.5rem' }} /> Enviar Respuesta
                        </button>
                    </div>
                )}

                {step === 3 && (
                    <div className="moment-step">
                        <h3>Momento 3: Circulación Anterior vs Posterior</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Sube una foto comparando los territorios de irrigación.</p>
                        <input type="file" id="moment3" hidden onChange={(e) => handleUpload(3, e.target.files[0])} />
                        <div className="file-upload" onClick={() => !loading && document.getElementById('moment3').click()} style={{ cursor: loading ? 'not-allowed' : 'pointer' }}>
                            <Upload size={32} style={{ marginBottom: '1rem', color: 'var(--primary)', opacity: loading ? 0.5 : 1 }} />
                            <p>{loading ? (uploadProgress > 0 ? `Subiendo: ${uploadProgress}%` : 'Iniciando...') : 'Seleccionar Imagen'}</p>
                            {loading && (
                                <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)', marginTop: '0.5rem', borderRadius: '2px' }}>
                                    <div style={{ width: `${uploadProgress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.3s ease', borderRadius: '2px' }} />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="moment-step" style={{ textAlign: 'center' }}>
                        <CheckCircle size={64} style={{ color: 'var(--success)', marginBottom: '1.5rem' }} />
                        <h3>¡Actividad Completada!</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Tu información ha sido registrada correctamente en tiempo real.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
