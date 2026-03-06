"use client";

import React, { useState } from "react";
import { SegmentedProgressBar, CurrencyValue, generateSegments } from "../../SharedComponents";
import { IconSearch } from "../../Icons";
import type { Sale, ExchangeRates, CurrencyDisplayMode } from "@/app/types";

export function PaymentsPage({ payments, sales, rates, mode, onSelectSale }: { payments: any[], sales: Sale[], rates: ExchangeRates | null, mode: CurrencyDisplayMode, onSelectSale: (id: string) => void }) {
    const [activeTab, setActiveTab] = useState<"active" | "completed">("active");
    const [search, setSearch] = useState("");

    const filteredSales = sales.filter(s => {
        const matchesTab = activeTab === "active" ? s.status === 'active' : s.status === 'completed';
        const matchesSearch = `${s.client?.firstName} ${s.client?.lastName}`.toLowerCase().includes(search.toLowerCase());
        return matchesTab && matchesSearch;
    });

    return (
        <div className="fade-in">
            <div className="search-input-group" style={{ marginBottom: 20 }}>
                <IconSearch className="search-bar__icon" />
                <input
                    type="text"
                    className="search-field"
                    placeholder="Buscar por cliente..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="chart-card__period" style={{ marginBottom: 24 }}>
                <button
                    className={`chart-card__period-btn ${activeTab === "active" ? "chart-card__period-btn--active" : ""}`}
                    onClick={() => setActiveTab("active")}
                >
                    Pagos
                </button>
                <button
                    className={`chart-card__period-btn ${activeTab === "completed" ? "chart-card__period-btn--active" : ""}`}
                    onClick={() => setActiveTab("completed")}
                >
                    Cobrados
                </button>
            </div>

            <div className="section-header">
                <h3>{activeTab === "active" ? "Ventas en Curso" : "Ventas Finalizadas"}</h3>
            </div>

            <div className="section">
                {filteredSales.map((sale: Sale) => {
                    const segments = generateSegments(sale.installments, sale.paidInstallments, sale.lateCount);
                    return (
                        <div key={sale.id} className="card" onClick={() => onSelectSale(sale.id)} style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                            <div style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 12 }}>
                                <div className="card-avatar">{sale.client?.initials || "??"}</div>
                                <div className="card-body">
                                    <div className="card-title">{sale.client?.firstName} {sale.client?.lastName}</div>
                                    <div className="card-subtitle">{sale.product?.name}</div>
                                </div>
                                <div className="card-stat">
                                    <div className="card-val" style={{ fontSize: 13 }}>
                                        <CurrencyValue amount={sale.installmentAmount} rates={rates} mode={mode} />
                                    </div>
                                    <div style={{ background: 'var(--slate-100)', color: 'var(--text-muted)', fontSize: 10, padding: '2px 8px', borderRadius: 4, fontWeight: 800 }}>
                                        {sale.paidInstallments}/{sale.installments}
                                    </div>
                                </div>
                            </div>
                            <div style={{ width: '100%', marginTop: 8 }}>
                                <SegmentedProgressBar segments={segments} />
                            </div>
                        </div>
                    );
                })}
                {filteredSales.length === 0 && (
                    <div className="card" style={{ opacity: 0.5, justifyContent: 'center' }}>No hay ventas en este apartado</div>
                )}
            </div>

        </div>
    );
}
