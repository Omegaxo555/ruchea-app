"use client"

import React, { useState, useTransition } from "react";
import { IconChevronLeft, IconUser, IconPhone, IconMail, IconMapPin, IconClipboard, IconAlertCircle, IconCheck } from "@/components/Icons";
import { loginClient, registerClient } from "@/app/actions/clientAuth";
import type { Client, CreateClientDto } from "@/app/types";

interface ClientLoginViewProps {
    onBack: () => void;
    onLoginSuccess: (client: Client) => void;
}

export function ClientLoginView({ onBack, onLoginSuccess }: ClientLoginViewProps) {
    const [activeTab, setActiveTab] = useState<"login" | "register">("login");
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<boolean>(false);

    // Form states
    const [loginCedula, setLoginCedula] = useState("");
    const [registerForm, setRegisterForm] = useState<CreateClientDto>({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        address: "",
        cedula: "",
    });

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!loginCedula.trim()) {
            setError("Por favor, ingresa tu cédula");
            return;
        }

        startTransition(async () => {
            const res = await loginClient(loginCedula);
            if (res.success && res.client) {
                setSuccess(true);
                setTimeout(() => onLoginSuccess(res.client as Client), 800);
            } else {
                setError(res.error || "Ocurrió un error");
            }
        });
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Basic validation
        if (!registerForm.firstName || !registerForm.lastName || !registerForm.cedula || !registerForm.phone || !registerForm.address) {
            setError("Por favor, completa todos los campos obligatorios");
            return;
        }

        startTransition(async () => {
            const res = await registerClient(registerForm);
            if (res.success && res.client) {
                setSuccess(true);
                setTimeout(() => onLoginSuccess(res.client as Client), 800);
            } else {
                setError(res.error || "Ocurrió un error al registrar");
            }
        });
    };

    return (
        <div className="fade-in" style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "var(--glass-bg)",
            backdropFilter: "blur(25px)",
            WebkitBackdropFilter: "blur(25px)", // Para compatibilidad con Safari
            zIndex: 100,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column"
        }}>
            {/* Header */}
            <header style={{
                padding: "20px 24px",
                display: "flex",
                alignItems: "center",
                gap: "16px",
                background: "var(--glass-bg)",
                backdropFilter: "blur(10px)",
                borderBottom: "1px solid var(--glass-border)",
                position: "sticky",
                top: 0,
                zIndex: 10
            }}>
                <button
                    onClick={onBack}
                    style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "12px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "var(--card-bg)",
                        border: "1px solid var(--border)",
                        color: "var(--text)",
                        cursor: "pointer"
                    }}
                >
                    <IconChevronLeft size={24} />
                </button>
                <h1 style={{ fontSize: "20px", fontWeight: 700, margin: 0 }}>Portal de Clientes</h1>
            </header>

            <main style={{ padding: "24px", flex: 1, maxWidth: "500px", margin: "0 auto", width: "100%" }}>
                {/* Logo Section */}
                <div style={{ textAlign: "center", marginBottom: "32px" }}>
                    <div className="login-logo" style={{ margin: "0 auto 16px", transform: "scale(1.1)" }}>R</div>
                    <h2 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "8px", letterSpacing: "-1px" }}>
                        Bienvenido a <span style={{ color: "var(--primary)" }}>RUCHEA</span>
                    </h2>
                    <p style={{ color: "var(--text-muted)", fontSize: "15px" }}>
                        Consulta tus pagos, cuotas pendientes y historial de compras cómodamente.
                    </p>
                </div>

                {/* Tabs */}
                <div style={{
                    background: "var(--card-bg)",
                    padding: "4px",
                    borderRadius: "16px",
                    display: "flex",
                    marginBottom: "24px",
                    border: "1px solid var(--border)",
                    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)"
                }}>
                    <button
                        onClick={() => { setActiveTab("login"); setError(null); }}
                        style={{
                            flex: 1,
                            padding: "12px",
                            borderRadius: "12px",
                            border: "none",
                            background: activeTab === "login" ? "var(--primary)" : "transparent",
                            color: activeTab === "login" ? "white" : "var(--text-muted)",
                            fontWeight: 600,
                            cursor: "pointer",
                            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
                        }}
                    >
                        Ingresar
                    </button>
                    <button
                        onClick={() => { setActiveTab("register"); setError(null); }}
                        style={{
                            flex: 1,
                            padding: "12px",
                            borderRadius: "12px",
                            border: "none",
                            background: activeTab === "register" ? "var(--primary)" : "transparent",
                            color: activeTab === "register" ? "white" : "var(--text-muted)",
                            fontWeight: 600,
                            cursor: "pointer",
                            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
                        }}
                    >
                        Registrarme
                    </button>
                </div>

                {/* Form Container */}
                <div className="card" style={{ padding: "24px", borderRadius: "24px", position: "relative", overflow: "hidden" }}>
                    {success && (
                        <div style={{
                            position: "absolute",
                            top: 0, left: 0, right: 0, bottom: 0,
                            background: "var(--primary)",
                            zIndex: 20,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            animation: "fadeIn 0.5s ease"
                        }}>
                            <div className="pulse" style={{
                                width: "64px", height: "64px", background: "rgba(255,255,255,0.2)",
                                borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                                marginBottom: "16px"
                            }}>
                                <IconCheck size={40} />
                            </div>
                            <h3 style={{ fontSize: "20px", fontWeight: 700 }}>¡Acceso Exitoso!</h3>
                            <p style={{ opacity: 0.8 }}>Cargando tus datos...</p>
                        </div>
                    )}

                    {error && (
                        <div style={{
                            padding: "12px 16px",
                            borderRadius: "12px",
                            background: "rgba(239, 68, 68, 0.1)",
                            color: "#ef4444",
                            fontSize: "14px",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            marginBottom: "20px",
                            border: "1px solid rgba(239, 68, 68, 0.2)",
                            animation: "shake 0.4s ease-in-out"
                        }}>
                            <IconAlertCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}

                    {activeTab === "login" ? (
                        <form onSubmit={handleLogin}>
                            <div className="input-group">
                                <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: 600, color: "var(--text-muted)" }}>
                                    Cédula de Identidad
                                </label>
                                <div style={{ position: "relative" }}>
                                    <div style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}>
                                        <IconClipboard size={20} />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Ej. 12345678"
                                        value={loginCedula}
                                        onChange={(e) => setLoginCedula(e.target.value)}
                                        style={{
                                            width: "100%",
                                            padding: "14px 14px 14px 48px",
                                            borderRadius: "14px",
                                            border: "1px solid var(--border)",
                                            background: "var(--bg)",
                                            fontSize: "16px",
                                            outline: "none",
                                            transition: "border-color 0.3s"
                                        }}
                                        className="focus-primary"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={isPending}
                                style={{
                                    width: "100%",
                                    marginTop: "24px",
                                    height: "54px",
                                    borderRadius: "16px",
                                    background: "var(--primary)",
                                    color: "white",
                                    fontWeight: 700,
                                    fontSize: "16px",
                                    border: "none",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "10px",
                                    transition: "transform 0.2s",
                                    opacity: isPending ? 0.7 : 1
                                }}
                                className="tap-effect"
                            >
                                {isPending ? "Validando..." : "Ingresar"}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleRegister}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                                <div className="input-group">
                                    <label style={{ display: "block", marginBottom: "6px", fontSize: "14px", fontWeight: 600, color: "var(--text-muted)" }}>Nombre</label>
                                    <input
                                        type="text"
                                        placeholder="Nombre"
                                        value={registerForm.firstName}
                                        onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
                                        className="input-field"
                                        style={{ width: "100%", height: "48px" }}
                                    />
                                </div>
                                <div className="input-group">
                                    <label style={{ display: "block", marginBottom: "6px", fontSize: "14px", fontWeight: 600, color: "var(--text-muted)" }}>Apellido</label>
                                    <input
                                        type="text"
                                        placeholder="Apellido"
                                        value={registerForm.lastName}
                                        onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
                                        className="input-field"
                                        style={{ width: "100%", height: "48px" }}
                                    />
                                </div>
                            </div>

                            <div className="input-group" style={{ marginBottom: "16px" }}>
                                <label style={{ display: "block", marginBottom: "6px", fontSize: "14px", fontWeight: 600, color: "var(--text-muted)" }}>Cédula</label>
                                <div style={{ position: "relative" }}>
                                    <div style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}><IconClipboard size={18} /></div>
                                    <input
                                        type="text"
                                        placeholder="Número de cédula"
                                        value={registerForm.cedula}
                                        onChange={(e) => setRegisterForm({ ...registerForm, cedula: e.target.value })}
                                        className="input-field"
                                        style={{ width: "100%", height: "48px", paddingLeft: "42px" }}
                                    />
                                </div>
                            </div>

                            <div className="input-group" style={{ marginBottom: "16px" }}>
                                <label style={{ display: "block", marginBottom: "6px", fontSize: "14px", fontWeight: 600, color: "var(--text-muted)" }}>Teléfono</label>
                                <div style={{ position: "relative" }}>
                                    <div style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}><IconPhone size={18} /></div>
                                    <input
                                        type="tel"
                                        placeholder="Número de teléfono"
                                        value={registerForm.phone}
                                        onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                                        className="input-field"
                                        style={{ width: "100%", height: "48px", paddingLeft: "42px" }}
                                    />
                                </div>
                            </div>

                            <div className="input-group" style={{ marginBottom: "16px" }}>
                                <label style={{ display: "block", marginBottom: "6px", fontSize: "14px", fontWeight: 600, color: "var(--text-muted)" }}>Dirección</label>
                                <div style={{ position: "relative" }}>
                                    <div style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}><IconMapPin size={18} /></div>
                                    <input
                                        type="text"
                                        placeholder="Dirección residencial"
                                        value={registerForm.address}
                                        onChange={(e) => setRegisterForm({ ...registerForm, address: e.target.value })}
                                        className="input-field"
                                        style={{ width: "100%", height: "48px", paddingLeft: "42px" }}
                                    />
                                </div>
                            </div>

                            <div className="input-group" style={{ marginBottom: "24px" }}>
                                <label style={{ display: "block", marginBottom: "6px", fontSize: "14px", fontWeight: 600, color: "var(--text-muted)" }}>Correo (Opcional)</label>
                                <div style={{ position: "relative" }}>
                                    <div style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}><IconMail size={18} /></div>
                                    <input
                                        type="email"
                                        placeholder="correo@ejemplo.com"
                                        value={registerForm.email}
                                        onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                                        className="input-field"
                                        style={{ width: "100%", height: "48px", paddingLeft: "42px" }}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isPending}
                                style={{
                                    width: "100%",
                                    height: "54px",
                                    borderRadius: "16px",
                                    background: "var(--primary)",
                                    color: "white",
                                    fontWeight: 700,
                                    fontSize: "16px",
                                    border: "none",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    opacity: isPending ? 0.7 : 1
                                }}
                                className="tap-effect"
                            >
                                {isPending ? "Registrando..." : "Crear Cuenta e Ingresar"}
                            </button>
                        </form>
                    )}
                </div>

                <div style={{ marginTop: "32px", textAlign: "center", paddingBottom: "40px" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                        ¿Necesitas ayuda con tu cuenta?
                        <br />
                        <span style={{ color: "var(--primary)", fontWeight: 600, cursor: "pointer" }}>Contactar Soporte</span>
                    </p>
                </div>
            </main>

            {/* Custom Styles for this component only */}
            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                .tap-effect:active {
                    transform: scale(0.98);
                }
                .input-field {
                    border: 1px solid var(--border);
                    background: var(--bg);
                    border-radius: 12px;
                    padding: 10px 14px;
                    font-size: 15px;
                    outline: none;
                    transition: all 0.2s;
                    color: var(--text);
                }
                .input-field:focus {
                    border-color: var(--primary);
                    box-shadow: 0 0 0 4px rgba(255, 136, 17, 0.1);
                }
                .pulse {
                    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.4);
                    animation: pulse-border 1.5s infinite cubic-bezier(0.66, 0, 0, 1);
                }
                @keyframes pulse-border {
                    to { box-shadow: 0 0 0 20px rgba(255, 255, 255, 0); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
            `}</style>
        </div>
    );
}


