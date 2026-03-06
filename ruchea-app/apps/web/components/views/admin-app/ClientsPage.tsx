"use client";

import React, { useState } from "react";
import { IconSearch, IconPlus } from "../../Icons";
import { SegmentedProgressBar, generateSegments } from "../../SharedComponents";
import { PAYMENT_STATUS_CONFIG } from "@/app/lib/constants";
import type { Client, Sale, ExchangeRates, CurrencyDisplayMode } from "@/app/types";

export function ClientsPage({ clients, sales, rates, mode, onSelectSale, onAddClient, onEditClient }: { clients: Client[], sales: Sale[], rates: ExchangeRates | null, mode: CurrencyDisplayMode, onSelectSale: (id: string) => void, onAddClient: () => void, onEditClient: (c: Client) => void }) {
    const [search, setSearch] = useState("");

    const clientsFiltered = clients.filter((c: Client) =>
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(search.toLowerCase())
    );

    const clientsWithProgress = clientsFiltered.map((client: Client) => {
        const clientSales = sales.filter(s => String(s.clientId) === String(client.id));
        const activeSalesCount = clientSales.filter(s => s.status === 'active').length;
        return {
            ...client,
            activeSalesCount,
            progress: 0,
        };
    });

    return (
        <div className="fade-in">
            <div className="search-input-group">
                <IconSearch className="search-bar__icon" />
                <input
                    className="search-field"
                    type="text"
                    placeholder="Buscar cliente por nombre..."
                    id="search-clients"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="section-header section">
                <h3>Clientes ({clientsWithProgress.length})</h3>
                <button onClick={onAddClient} className="section-title__action">
                    <IconPlus size={14} /> Nuevo
                </button>
            </div>

            <div className="client-list">
                {clientsWithProgress.map((c: any) => {
                    const statusCfg = PAYMENT_STATUS_CONFIG[c.status as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG["on-time"];
                    return (
                        <div key={c.id} className="card" onClick={() => onEditClient(c)} style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                            <div style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 12 }}>
                                <div className="card-avatar">{c.initials}</div>
                                <div className="card-body">
                                    <div className="card-title">{c.firstName} {c.lastName}</div>
                                    <div className="card-subtitle">
                                        {c.activeSalesCount > 0 ? `${c.activeSalesCount} Venta(s) Activa(s)` : 'Sin ventas activas'}
                                    </div>
                                </div>
                                <div className="card-stat">
                                    <div className={`card-tag tag-${c.status === 'on-time' ? 'success' : 'danger'}`}>
                                        {statusCfg.label}
                                    </div>
                                </div>
                            </div>

                            <div style={{ width: '100%', marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {sales.filter(s => String(s.clientId) === String(c.id) && s.status === 'active').map(sale => {
                                    const segments = generateSegments(sale.installments, sale.paidInstallments, sale.lateCount);
                                    return (
                                        <div key={sale.id} style={{ width: '100%' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>
                                                <span>{sale.product?.name}</span>
                                                <span>{sale.paidInstallments}/{sale.installments} cuotas</span>
                                            </div>
                                            <SegmentedProgressBar segments={segments} />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
