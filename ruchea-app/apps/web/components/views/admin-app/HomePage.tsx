"use client";

import React from "react";
import { IconClipboard, IconUser, IconPackage, IconBarChart, IconAlertCircle, IconChevronRight } from "../../Icons";
import { CurrencyValue } from "../../SharedComponents";
import { getGreeting, PAYMENT_STATUS_CONFIG } from "@/app/lib/constants";
import type { Client, Product, Sale, ExchangeRates, CurrencyDisplayMode } from "@/app/types";

export function HomePage({
    user,
    clients,
    products,
    sales,
    payments,
    rates,
    mode,
    onSelectSale,
    onNavigateToProducts,
    onAddSale,
    onAddClient,
    onAddProduct,
    onNavigateToMetrics,
    onNavigateToSales
}: {
    user: any,
    clients: Client[],
    products: Product[],
    sales: Sale[],
    payments: any[],
    rates: ExchangeRates | null,
    mode: CurrencyDisplayMode,
    onSelectSale: (id: string) => void,
    onNavigateToProducts: () => void,
    onAddSale: () => void,
    onAddClient: () => void,
    onAddProduct: () => void,
    onNavigateToMetrics: () => void,
    onNavigateToSales: () => void
}) {
    const totalClients = clients.length;
    const pendingPayments = payments.filter((p: any) => !p.isPaid).length;
    const overdueCount = payments.filter((p: any) => !p.isPaid && p.daysLate > 0).length;
    const overdueAmount = payments.filter((p: any) => !p.isPaid && p.daysLate > 0).reduce((a: number, b: any) => a + b.amount, 0);
    const totalCollected = sales.reduce((a, s) => a + s.downPayment, 0) + payments.filter((p: any) => p.isPaid).reduce((a: number, b: any) => a + b.amount, 0);
    const stats = { totalClients, pendingPayments, overdueCount, overdueAmount, totalCollected };

    return (
        <div className="fade-in">
            <div className="premium-card">
                <div>
                    <p className="premium-card__greeting">{getGreeting()} 👋</p>
                    <h2 className="premium-card__name">{user.name}</h2>
                </div>

                <div className="premium-card__grid">
                    <div className="premium-card__stat">
                        <span className="premium-card__val">{stats.totalClients}</span>
                        <span className="premium-card__label">Clientes</span>
                    </div>
                    <div className="premium-card__stat">
                        <span className="premium-card__val">{stats.pendingPayments}</span>
                        <span className="premium-card__label">Cuotas</span>
                    </div>
                    <div className="premium-card__stat">
                        <span className="premium-card__val" style={{ fontSize: 13 }}>
                            <CurrencyValue amount={stats.totalCollected} rates={rates} mode={mode} />
                        </span>
                        <span className="premium-card__label">Cobrado</span>
                    </div>
                </div>
            </div>

            <div className="section-header section">
                <h3>Centro de Control</h3>
            </div>

            <div className="action-grid fade-in-section">
                <button className="action-item" onClick={onAddSale} style={{ animationDelay: '0.1s' }}>
                    <div className="action-icon icon-blue"><IconClipboard /></div>
                    <span className="action-label">Nueva Venta</span>
                </button>
                <button className="action-item" onClick={onAddClient} style={{ animationDelay: '0.2s' }}>
                    <div className="action-icon icon-orange"><IconUser /></div>
                    <span className="action-label">Nuevo Cliente</span>
                </button>
                <button className="action-item" onClick={onAddProduct} style={{ animationDelay: '0.3s' }}>
                    <div className="action-icon icon-emerald"><IconPackage /></div>
                    <span className="action-label">Producto</span>
                </button>
                <button className="action-item" onClick={onNavigateToMetrics} style={{ animationDelay: '0.4s' }}>
                    <div className="action-icon icon-amber"><IconBarChart /></div>
                    <span className="action-label">Métricas</span>
                </button>
            </div>

            <div className="status-banner" onClick={() => { }}>
                <div className="status-banner__icon">
                    <IconAlertCircle />
                </div>
                <div style={{ flex: 1 }}>
                    <div className="status-banner__title">{stats.overdueCount} Cuotas Vencidas</div>
                    <div className="status-banner__desc">
                        Pendiente: <CurrencyValue amount={stats.overdueAmount} rates={rates} mode={mode} />
                    </div>
                </div>
                <IconChevronRight />
            </div>

            <div className="section-header section">
                <h3>Actividad Reciente</h3>
                <button className="section-title__action" onClick={onNavigateToSales}>Ver todos</button>
            </div>

            <div className="section">
                {sales.slice(0, 3).map((sale: Sale) => {
                    const statusCfg = PAYMENT_STATUS_CONFIG[sale.client?.status || "on-time"];
                    return (
                        <div key={sale.id} className="card" onClick={() => onSelectSale(sale.id)}>
                            <div className="card-avatar">{sale.client?.initials}</div>
                            <div className="card-body">
                                <div className="card-title">{sale.client?.firstName} {sale.client?.lastName}</div>
                                <div className="card-subtitle">{sale.product?.name}</div>
                            </div>
                            <div className="card-stat">
                                <div className="card-val">
                                    <CurrencyValue amount={sale.installmentAmount} rates={rates} mode={mode} />
                                </div>
                                <div className={`card-tag tag-${sale.client?.status === 'on-time' ? 'success' : 'danger'}`}>
                                    {statusCfg.label}
                                </div>
                            </div>
                        </div>
                    );
                })}
                {sales.length === 0 && <div className="card"><div className="card-body" style={{ textAlign: 'center', opacity: 0.5 }}>Aún no hay ventas registradas</div></div>}
            </div>


            <div className="section" style={{ marginTop: 12, marginBottom: 24 }}>
                <button className="btn btn-primary" onClick={onNavigateToProducts}>
                    <IconPackage />
                    Ver Catálogo Completo
                </button>
            </div>
        </div>
    );
}
