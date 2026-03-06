"use client"

import React, { useState, useEffect } from "react";
import { IconShoppingBag, IconInfo, IconChevronRight, IconAlertCircle, IconLogOut, IconBriefcase, IconTrendingUp } from "../../Icons";
import { CurrencyValue } from "../../SharedComponents";
import { getClientPurchases } from "@/app/actions/sales";
import { logoutClientAction } from "@/app/actions/clientAuth";
import type { Client, Sale, ExchangeRates, CurrencyDisplayMode } from "@/app/types";
import { ClientSaleView } from "./clientSaleView";

interface ClientMainViewProps {
    client: Client;
    rates: ExchangeRates | null;
    mode: CurrencyDisplayMode;
    isDarkMode: boolean;
    toggleDarkMode: () => void;
    onLogout: () => void;
}

export function ClientMainView({ client, rates, mode, isDarkMode, toggleDarkMode, onLogout }: ClientMainViewProps) {
    const [purchases, setPurchases] = useState<Sale[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);

    useEffect(() => {
        getClientPurchases(client.id).then(res => {
            if (res.success && res.data) {
                setPurchases(res.data);
            }
            setLoading(false);
        });
    }, [client.id]);

    const handleLogout = async () => {
        await logoutClientAction();
        onLogout();
    };

    if (selectedSaleId) {
        return (
            <ClientSaleView
                saleId={selectedSaleId}
                rates={rates}
                mode={mode}
                onBack={() => setSelectedSaleId(null)}
            />
        );
    }

    if (loading) {
        return (
            <div className="fade-in" style={{
                height: '80vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div className="login-logo animate-pulse" style={{ margin: '0 auto 24px' }}>R</div>
                <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Cargando portal...</p>
            </div>
        );
    }

    const latePurchases = purchases.filter(p => (p.lateCount || 0) > 0);
    const totalRemaining = purchases.reduce((sum, p) => sum + p.remainingBalance, 0);

    return (
        <div className="fade-in" style={{ padding: '24px' }}>
            {/* Ultra Modern Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 32
            }}>
                <div>
                    <span style={{
                        fontSize: 12,
                        fontWeight: 800,
                        color: 'var(--accent)',
                        textTransform: 'uppercase',
                        letterSpacing: 1,
                        background: 'rgba(255, 136, 17, 0.1)',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        display: 'inline-block',
                        marginBottom: 10
                    }}>
                        Portal de Cliente
                    </span>
                    <h1 style={{
                        fontSize: 32,
                        fontWeight: 900,
                        color: 'var(--primary)',
                        margin: 0,
                        letterSpacing: '-1px'
                    }}>
                        ¡Hola, {client.firstName}!
                    </h1>
                </div>
                <button
                    onClick={handleLogout}
                    className="icon-btn"
                    style={{
                        width: 50,
                        height: 50,
                        borderRadius: 18,
                        boxShadow: 'var(--shadow-purple)'
                    }}
                >
                    <IconLogOut size={22} />
                </button>
            </div>

            {/* Premium Summary Card */}
            <div style={{
                background: 'var(--grad-ocean)',
                borderRadius: '32px',
                padding: '32px 24px',
                color: 'white',
                position: 'relative',
                overflow: 'hidden',
                marginBottom: 32,
                boxShadow: 'var(--shadow-purple)'
            }}>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <p style={{ margin: 0, opacity: 0.7, fontSize: 13, fontWeight: 600 }}>Saldo Total Pendiente</p>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                        <h2 style={{ fontSize: 36, fontWeight: 900, margin: 0 }}>
                            <CurrencyValue amount={totalRemaining} rates={rates} mode={mode} />
                        </h2>
                    </div>

                    <div style={{
                        display: 'flex',
                        gap: 20,
                        marginTop: 24,
                        paddingTop: 24,
                        borderTop: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        <div>
                            <p style={{ margin: 0, opacity: 0.6, fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Compras</p>
                            <p style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 800 }}>{purchases.length}</p>
                        </div>
                        <div>
                            <p style={{ margin: 0, opacity: 0.6, fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Estado</p>
                            <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                marginTop: 4,
                                background: latePurchases.length > 0 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                                color: latePurchases.length > 0 ? '#ff8a8a' : '#52fac0',
                                padding: '2px 8px',
                                borderRadius: '6px',
                                fontSize: 11,
                                fontWeight: 800
                            }}>
                                {latePurchases.length > 0 ? 'Con Deudas' : 'Al Día'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Decorative Elements */}
                <div style={{
                    position: 'absolute',
                    top: '-20px',
                    right: '-20px',
                    width: 150,
                    height: 150,
                    background: 'var(--accent)',
                    borderRadius: '50%',
                    filter: 'blur(50px)',
                    opacity: 0.4
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: '-40px',
                    left: '20%',
                    width: 100,
                    height: 100,
                    background: 'var(--mint)',
                    borderRadius: '50%',
                    filter: 'blur(40px)',
                    opacity: 0.2
                }} />
            </div>

            {/* Alerts */}
            {latePurchases.length > 0 && (
                <div style={{
                    background: 'rgba(239, 68, 68, 0.08)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    color: '#dc2626',
                    padding: '20px',
                    borderRadius: '24px',
                    marginBottom: 32,
                    display: 'flex',
                    gap: 16,
                    alignItems: 'center',
                    animation: 'pulse-red 2s infinite ease-in-out'
                }}>
                    <div style={{
                        width: 48,
                        height: 48,
                        borderRadius: '14px',
                        background: '#dc2626',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <IconAlertCircle size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: 15, fontWeight: 800 }}>¡Acción Requerida!</div>
                        <div style={{ fontSize: 13, opacity: 0.8, marginTop: 2 }}>
                            Tienes {latePurchases.length} cuotas en mora. Por favor, regulariza tu pago lo antes posible.
                        </div>
                    </div>
                </div>
            )}

            {/* List Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 20,
                padding: '0 4px'
            }}>
                <h3 style={{ fontSize: 20, fontWeight: 900, color: 'var(--primary)', margin: 0 }}>Mis Compras</h3>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 }}>{purchases.length} productos</span>
            </div>

            {/* Purchases List */}
            {purchases.length === 0 ? (
                <div style={{
                    padding: '60px 20px',
                    textAlign: 'center',
                    background: 'rgba(255, 255, 255, 0.06)',
                    borderRadius: '32px',
                    border: '2px dashed var(--glass-border)',
                    backdropFilter: 'blur(10px)'
                }}>
                    <div style={{ fontSize: 48, marginBottom: 20 }}>🛍️</div>
                    <p style={{ margin: 0, color: 'var(--primary)', fontWeight: 800, fontSize: 16 }}>Sin historial de compras</p>
                    <p style={{ margin: '8px 0 0', color: 'var(--text-muted)', fontSize: 13 }}>Tus futuras compras aparecerán aquí.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {purchases.map((sale, idx) => (
                        <div
                            key={sale.id}
                            className="card fade-in"
                            onClick={() => setSelectedSaleId(sale.id)}
                            style={{
                                padding: '24px',
                                border: (sale.lateCount || 0) > 0 ? '2px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--glass-border)',
                                background: 'var(--glass-bg)',
                                backdropFilter: 'blur(10px)',
                                borderRadius: '32px',
                                boxShadow: 'var(--shadow-warm)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 20,
                                animationDelay: `${idx * 0.1}s`,
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            <div style={{
                                width: 60,
                                height: 60,
                                borderRadius: 18,
                                background: 'var(--slate-50)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 32,
                                boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.05)'
                            }}>
                                {sale.product?.emoji || '📦'}
                            </div>
                            <div style={{ flex: 1 }}>
                                <h4 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--primary)' }}>
                                    {sale.product?.name}
                                </h4>
                                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 6 }}>
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 }}>Saldo</span>
                                        <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: 14 }}>
                                            <CurrencyValue amount={sale.remainingBalance} rates={rates} mode={mode} />
                                        </span>
                                    </div>
                                    <div style={{ width: 1, height: 20, background: 'var(--glass-border)' }}></div>
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 }}>Progreso</span>
                                        <span style={{ fontWeight: 800, color: 'var(--accent)', fontSize: 14 }}>
                                            {Math.round((sale.paidInstallments / sale.installments) * 100)}%
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                {(sale.lateCount || 0) > 0 ? (
                                    <span style={{
                                        background: '#ef4444',
                                        color: 'white',
                                        padding: '4px 10px',
                                        borderRadius: '10px',
                                        fontSize: '10px',
                                        fontWeight: 900,
                                        marginBottom: 8,
                                        textTransform: 'uppercase',
                                        boxShadow: '0 4px 10px rgba(239, 68, 68, 0.3)'
                                    }}>
                                        En Mora
                                    </span>
                                ) : (
                                    <IconChevronRight size={22} style={{ color: 'var(--slate-300)' }} />
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/*Assistance and Calculator*/}
            <h3 style={{ fontSize: 20, fontWeight: 900, color: 'var(--primary)', margin: 0, marginTop: 50 }}>Asistencia</h3>

            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
                marginTop: 20
            }}>
                <div style={{
                    background: 'var(--glass-bg)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '24px',
                    padding: '20px',
                    boxShadow: 'var(--shadow-warm)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4
                }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Tasa BCV</span>
                    <span style={{ fontSize: 20, fontWeight: 900, color: 'var(--primary)' }}>
                        {rates?.bcv ? rates.bcv.toFixed(2) : '0.00'} Bs.
                    </span>
                </div>
                <div style={{
                    background: 'var(--glass-bg)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '24px',
                    padding: '20px',
                    boxShadow: 'var(--shadow-warm)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4
                }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Paralelo</span>
                    <span style={{ fontSize: 20, fontWeight: 900, color: 'var(--accent)' }}>
                        {rates?.paralelo ? rates.paralelo.toFixed(2) : '0.00'} Bs.
                    </span>
                </div>
            </div>

            {/* Footer Support Card */}
            <div style={{
                marginTop: 40,
                padding: '32px',
                background: 'var(--slate-50)',
                borderRadius: '32px',
                position: 'relative',
                overflow: 'hidden',
                border: '1px solid var(--glass-border)'
            }}>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{
                        width: 44,
                        height: 44,
                        borderRadius: 14,
                        background: 'var(--gradient-sunset, #ff8811)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 16,
                        color: 'white'
                    }}>
                        <IconInfo size={24} />
                    </div>
                    <h4 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: 'var(--primary)' }}>¿Necesitas ayuda?</h4>
                    <p style={{ margin: '8px 0 20px', fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                        Si tienes dudas sobre tus cuotas o quieres reportar un pago, nuestro equipo está listo para asistirte vía WhatsApp.
                    </p>
                    <button className="btn btn-primary" style={{ height: 50, borderRadius: 16 }}>
                        Contactar Asesor
                    </button>
                </div>
            </div>

            <div className="card" style={{
                justifyContent: 'space-between',
                cursor: 'pointer',
                marginBottom: '32px',
                marginTop: "24px"
            }}
                onClick={toggleDarkMode}>
                <span style={{ fontWeight: 600 }}>Modo Oscuro</span>
                <div style={{ width: 44, height: 24, borderRadius: 12, background: isDarkMode ? 'var(--accent)' : 'var(--slate-200)', position: 'relative', transition: 'background 0.3s' }}>
                    <div style={{ width: 18, height: 18, borderRadius: 9, background: 'var(--white)', position: 'absolute', top: 3, left: isDarkMode ? 23 : 3, boxShadow: '0 2px 4px rgba(0,0,0,0.2)', transition: 'left 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)' }} />
                </div>
            </div>

            <style>{`
                @keyframes pulse-red {
                    0% { background: rgba(239, 68, 68, 0.08); }
                    50% { background: rgba(239, 68, 68, 0.15); }
                    100% { background: rgba(239, 68, 68, 0.08); }
                }
            `}</style>
        </div>
    );
}
