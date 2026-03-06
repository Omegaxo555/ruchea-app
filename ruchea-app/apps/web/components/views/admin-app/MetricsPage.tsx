"use client";

import React from "react";
import { IconChevronLeft, IconBarChart } from "../../Icons";
import type { Sale } from "@/app/types";

export function MetricsPage({ sales, onBack }: { sales: Sale[], onBack: () => void }) {
    const activeSales = sales.filter(s => s.status === 'active');
    const totalFinanced = activeSales.reduce((acc, s) => acc + s.financedAmount, 0);
    const totalRemaining = activeSales.reduce((acc, s) => acc + s.remainingBalance, 0);
    const totalCollected = totalFinanced - totalRemaining;

    return (
        <div className="fade-in">
            <div style={{ display: "flex", alignItems: "center", marginBottom: 24, gap: 12 }}>
                <button onClick={onBack} className="icon-btn">
                    <IconChevronLeft />
                </button>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--primary)", margin: 0 }}>Métricas de Negocio</h2>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginBottom: 24 }}>
                <div className="card" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 16 }}>
                    <span className="card-subtitle" style={{ fontSize: 10 }}>DINERO TOTAL EN CALLE (ACTIVO)</span>
                    <div className="card-val" style={{ fontSize: 24, marginTop: 4, color: 'var(--accent)' }}>
                        <span style={{ fontSize: 16 }}>$</span>{totalRemaining.toFixed(2)}
                    </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div className="card" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 16 }}>
                        <span className="card-subtitle" style={{ fontSize: 10 }}>YA RECAUDADO</span>
                        <div className="card-val" style={{ fontSize: 18, marginTop: 4 }}>
                            <span style={{ fontSize: 14 }}>$</span>{totalCollected.toFixed(2)}
                        </div>
                    </div>
                    <div className="card" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 16 }}>
                        <span className="card-subtitle" style={{ fontSize: 10 }}>VENTAS ACTIVAS</span>
                        <div className="card-val" style={{ fontSize: 18, marginTop: 4 }}>
                            {activeSales.length}
                        </div>
                    </div>
                </div>
            </div>

            <div className="section-header">
                <h3>Proyección de Cobros</h3>
            </div>
            <div className="card">
                <div className="card-body" style={{ textAlign: 'center', padding: '20px 0', opacity: 0.6 }}>
                    <IconBarChart size={48} color="var(--slate-300)" />
                    <p style={{ marginTop: 12, fontSize: 12 }}>Las proyecciones gráficas estarán disponibles cuando haya suficientes datos históricos.</p>
                </div>
            </div>
        </div>
    );
}
