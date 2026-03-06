"use client";

import React from "react";
import { IconPackage, IconBarChart, IconSettings, IconLogOut, IconChevronRight, IconTrendingUp } from "../../Icons";
import { CurrencyValue } from "../../SharedComponents";
import { APP_CONFIG } from "@/app/lib/constants";
import type { Client, ExchangeRates, CurrencyDisplayMode } from "@/app/types";

export function ProfilePage({ user, clients, payments, rates, mode, onNavigateToProducts, onNavigateToMetrics, onNavigateToSettings, onLogout }: { user: any, clients: Client[], payments: any[], rates: ExchangeRates | null, mode: CurrencyDisplayMode, onNavigateToProducts: () => void, onNavigateToMetrics: () => void, onNavigateToSettings: () => void, onLogout: () => void }) {
    const totalClients = clients.length;
    const overdueCount = payments.filter((p: any) => !p.isPaid && p.daysLate > 0).length;
    const totalCollected = payments.filter((p: any) => p.isPaid).reduce((a: number, b: any) => a + b.amount, 0);
    const stats = { totalClients, overdueCount, totalCollected };

    const menuItems = [
        { icon: <IconPackage />, label: "Catálogo de Productos", subtitle: "Gestionar inventario", action: onNavigateToProducts },
        { icon: <IconBarChart />, label: "Métricas de Negocio", subtitle: "Ver reportes y estadísticas", action: onNavigateToMetrics },
        { icon: <IconSettings />, label: "Configuración", subtitle: "Preferencias del sistema", action: onNavigateToSettings },
        { icon: <IconLogOut />, label: "Cerrar Sesión", subtitle: "Salir de la cuenta empresarial", action: onLogout },
    ];

    return (
        <div className="fade-in">
            <div className="premium-card">
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                    <div style={{
                        width: 72,
                        height: 72,
                        borderRadius: 24,
                        background: 'var(--grad-sunset)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 28,
                        fontWeight: 900,
                        boxShadow: '0 10px 25px rgba(255, 136, 17, 0.4)',
                        animation: 'float 4s infinite alternate ease-in-out'
                    }}>
                        {user.initials}
                    </div>
                    <div>
                        <h2 className="premium-card__name" style={{ fontSize: 24 }}>{user.name}</h2>
                        <p className="premium-card__greeting" style={{ opacity: 0.9, fontSize: 13, letterSpacing: 0.5 }}>Socio Fundador • CEO</p>
                    </div>
                </div>

                <div className="premium-card__grid" style={{ marginTop: 24 }}>
                    <div className="premium-card__stat">
                        <span className="premium-card__val">{stats.totalClients}</span>
                        <span className="premium-card__label">Clientes</span>
                    </div>
                    <div className="premium-card__stat">
                        <span className="premium-card__val" style={{ fontSize: 12 }}>
                            <CurrencyValue amount={stats.totalCollected} rates={rates} mode={mode} />
                        </span>
                        <span className="premium-card__label">Cobrado</span>
                    </div>
                    <div className="premium-card__stat">
                        <span className="premium-card__val" style={{ color: 'var(--accent)' }}>{stats.overdueCount}</span>
                        <span className="premium-card__label">En Mora</span>
                    </div>
                </div>
            </div>

            <div className="section-header section">
                <h3>Gestión Empresarial</h3>
            </div>

            <div className="section">
                {menuItems.map((item, i) => (
                    <div key={i} className="card" onClick={item.action} style={{ cursor: 'pointer' }}>
                        <div className="card-avatar" style={{ background: 'var(--slate-100)', color: 'var(--primary)' }}>
                            {item.icon}
                        </div>
                        <div className="card-body">
                            <div className="card-title">{item.label}</div>
                            <div className="card-subtitle">{item.subtitle}</div>
                        </div>
                        <IconChevronRight />
                    </div>
                ))}
            </div>

            <div className="section" style={{ marginTop: 8 }}>
                <div style={{
                    background: 'var(--white)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: 'var(--radius-md)',
                    padding: 20,
                    border: '1px solid var(--glass-border)',
                    boxShadow: 'var(--shadow-warm)'
                }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <IconTrendingUp /> Calculadora de Divisas
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: 14, color: 'var(--primary)', fontWeight: 500 }}>Tasa BCV</span>
                            <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--accent)' }}>{rates?.bcv.toFixed(2)} VES</span>
                        </div>
                        <div style={{ height: 1, background: 'var(--slate-100)', opacity: 0.5 }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: 14, color: 'var(--primary)', fontWeight: 500 }}>Tasa Paralelo</span>
                            <span style={{ fontSize: 15, fontWeight: 800, color: '#d97706' }}>{rates?.paralelo.toFixed(2)} VES</span>
                        </div>
                    </div>

                    <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--slate-100)', opacity: 0.9 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Versión App</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{APP_CONFIG.version} (Premium)</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Soporte Técnico</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--mint)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                <span style={{ width: 6, height: 6, background: 'var(--mint)', borderRadius: '50%' }}></span> En línea
                            </span>
                        </div>
                    </div>
                </div>
            </div>


        </div>
    );
}
