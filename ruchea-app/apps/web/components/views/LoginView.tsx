"use client";

import React, { useState } from "react";
import { IconChevronLeft, IconCheck } from "../Icons";
import { verifyUserPin } from "@/app/actions/auth";

export function LoginView({ onLogin, onBack }: { onLogin: (isAdmin: boolean, user?: any) => void, onBack?: () => void }) {
    const [pin, setPin] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleNumClick = (num: string) => {
        if (pin.length < 6) {
            const newPin = pin + num;
            setPin(newPin);
            if (newPin.length === 6) {
                verifyPin(newPin);
            }
        }
    };

    const handleBackspace = () => {
        setPin(pin.slice(0, -1));
        setError(false);
    };

    const verifyPin = async (currentPin: string) => {
        setLoading(true);
        setErrorMsg(null);
        try {
            const response = await verifyUserPin(currentPin);
            if (response.success) {
                onLogin(true, response.user);
            } else {
                setError(true);
                setErrorMsg(response.error || 'PIN incorrecto');
                setPin("");
                setTimeout(() => setError(false), 1000);
            }
        } catch (e: any) {
            console.error('Error en verifyPin:', e);
            setError(true);
            setErrorMsg('Error de red o servidor');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className={`login-card ${error ? 'shake' : ''}`} style={{ position: 'relative' }}>
                {onBack && (
                    <button
                        onClick={onBack}
                        style={{
                            position: 'absolute',
                            top: 20,
                            left: 20,
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--text-muted)'
                        }}
                    >
                        <IconChevronLeft size={24} />
                    </button>
                )}
                <div className="login-logo">R</div>
                <h1 style={{ fontSize: 28, fontWeight: 900, color: 'var(--primary)', letterSpacing: '-1px' }}>RUCHEA</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: 13, fontWeight: 500 }}>
                    {loading ? "Verificando identidad..." : "Ingresa tu PIN de 6 dígitos"}
                </p>
                {errorMsg && (
                    <div style={{ color: 'red', fontWeight: 600, marginTop: 8, fontSize: 13, textAlign: 'center' }}>{errorMsg}</div>
                )}
                <div className="pin-display" style={{ gap: 8 }}>
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className={`pin-dot ${pin.length >= i ? 'pin-dot--active' : ''}`} />
                    ))}
                </div>
                <div className="num-pad" style={{ gap: 12 }}>
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                        <button key={num} className="num-btn" onClick={() => handleNumClick(num)} disabled={loading}>
                            {num}
                        </button>
                    ))}
                    <button className="num-btn" onClick={handleBackspace} disabled={loading} style={{ background: 'var(--bg-main)' }}>
                        <IconChevronLeft size={20} />
                    </button>
                    <button className="num-btn" onClick={() => handleNumClick("0")} disabled={loading}>0</button>
                    <button className="num-btn num-btn--action" onClick={() => pin.length === 6 && verifyPin(pin)} disabled={loading || pin.length < 6}>
                        <IconCheck size={20} />
                    </button>
                </div>
                <p style={{ marginTop: 24, fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, opacity: 0.7 }}>
                    SISTEMA DE SEGURIDAD EMPRESARIAL
                </p>
            </div>
        </div>
    );
}
