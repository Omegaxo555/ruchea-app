"use client";

import React from "react";
import { IconChevronLeft } from "../../Icons";
import type { ExchangeRates, CurrencyDisplayMode } from "@/app/types";

export function SettingsPage({
    mode,
    setMode,
    rates,
    isDarkMode,
    toggleDarkMode,
    onBack
}: {
    mode: CurrencyDisplayMode,
    setMode: (m: CurrencyDisplayMode) => void,
    rates: ExchangeRates | null,
    isDarkMode: boolean,
    toggleDarkMode: () => void,
    onBack: () => void
}) {
    return (
        <div className="fade-in">
            <div style={{ display: "flex", alignItems: "center", marginBottom: 24, gap: 12 }}>
                <button onClick={onBack} className="icon-btn">
                    <IconChevronLeft />
                </button>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--primary)", margin: 0 }}>Configuración</h2>
            </div>

            <div className="section-header">
                <h3>Moneda de Visualización</h3>
            </div>
            <div className="card" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                    <input type="radio" name="displayMode" checked={mode === 'usd'} onChange={() => setMode('usd')} />
                    <span>Dólares (USD)</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                    <input type="radio" name="displayMode" checked={mode === 'ves-bcv'} onChange={() => setMode('ves-bcv')} />
                    <span>Bolívares (Tasa BCV: {rates?.bcv.toFixed(2)})</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                    <input type="radio" name="displayMode" checked={mode === 'ves-paralelo'} onChange={() => setMode('ves-paralelo')} />
                    <span>Bolívares (Tasa Paralelo: {rates?.paralelo.toFixed(2)})</span>
                </label>
            </div>

            <div className="section-header" style={{ marginTop: 24 }}>
                <h3>Apariencia</h3>
            </div>
            <div className="card" style={{ justifyContent: 'space-between', cursor: 'pointer' }} onClick={toggleDarkMode}>
                <span>Modo Oscuro</span>
                <div style={{ width: 40, height: 24, borderRadius: 12, background: isDarkMode ? 'var(--accent)' : 'var(--slate-200)', position: 'relative' }}>
                    <div style={{ width: 20, height: 20, borderRadius: 10, background: 'var(--white)', position: 'absolute', top: 2, left: isDarkMode ? 18 : 2, boxShadow: '0 1px 3px rgba(0,0,0,0.1)', transition: 'left 0.2s ease-in-out' }} />
                </div>
            </div>
        </div>
    );
}
