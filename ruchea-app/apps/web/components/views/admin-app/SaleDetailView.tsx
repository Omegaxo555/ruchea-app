"use client";

import React, { useState, useEffect } from "react";
import { IconChevronLeft, IconTrash } from "../../Icons";
import { SegmentedProgressBar, CurrencyValue } from "../../SharedComponents";
import { getSaleDetails, deleteSale, togglePaymentStatus } from "@/app/actions/sales";
import { formatDate } from "@/app/lib/constants";
import type { Sale, Payment, ExchangeRates, CurrencyDisplayMode } from "@/app/types";

export function SaleDetailView({ saleId, rates, mode, onBack, onRefresh }: { saleId: string, rates: ExchangeRates | null, mode: CurrencyDisplayMode, onBack: () => void, onRefresh?: () => void }) {
    const [data, setData] = useState<{ sale: Sale, payments: Payment[] } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getSaleDetails(saleId).then(res => {
            if (res.success && res.data) setData(res.data);
            setLoading(false);
        });
    }, [saleId]);

    if (loading || !data) return <div className="fade-in" style={{ padding: 20 }}>Cargando detalles de la venta...</div>;

    const { sale, payments: installments } = data;
    const product = sale.product;
    const costPrice = product?.costPrice || 0;
    const projectedProfit = sale.totalAmount - costPrice;
    const collectedAmount = sale.totalAmount - sale.remainingBalance;
    const currentProfit = collectedAmount - costPrice;

    return (
        <div className="fade-in">
            <div style={{ display: "flex", alignItems: "center", marginBottom: 24, gap: 12 }}>
                <button onClick={onBack} className="icon-btn">
                    <IconChevronLeft />
                </button>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--primary)", margin: 0, flex: 1 }}>Historial de Pago</h2>
                <button
                    className="icon-btn"
                    style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca' }}
                    onClick={async () => {
                        if (confirm("¿Estás seguro de que deseas ELIMINAR este contrato de venta y todos sus registros de pago?")) {
                            const res = await deleteSale(saleId);
                            if (res.success) {
                                if (onRefresh) onRefresh();
                                else onBack();
                            } else {
                                alert("Error al eliminar la venta");
                            }
                        }
                    }}
                >
                    <IconTrash size={18} />
                </button>
            </div>

            <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-avatar">{sale.client?.initials}</div>
                <div className="card-body">
                    <div className="card-title">{sale.client?.firstName} {sale.client?.lastName}</div>
                    <div className="card-subtitle">Cliente</div>
                    <div style={{ fontSize: 10, color: 'var(--slate-400)', marginTop: 4 }}>
                        Iniciado el {formatDate(sale.startDate)}
                    </div>
                </div>
            </div>

            {product && (
                <div className="card" style={{ marginBottom: 24, border: '1px solid var(--primary-light)', background: 'var(--slate-50)' }}>
                    <div className="card-avatar" style={{ background: 'var(--white)', border: '1px solid var(--glass-border)' }}>{product.emoji || '📦'}</div>
                    <div className="card-body">
                        <div className="card-title">{product.name}</div>
                        <div className="card-subtitle" style={{ fontSize: 11, marginTop: 2, color: 'var(--slate-600)' }}>{product.description || "Sin descripción"}</div>
                        <div style={{ fontSize: 10, marginTop: 6 }}>
                            Costo: <strong><CurrencyValue amount={costPrice} rates={rates} mode={mode} /></strong> | Venta: <strong><CurrencyValue amount={product.price || 0} rates={rates} mode={mode} /></strong>
                        </div>
                    </div>
                </div>
            )}

            {sale.downPayment > 0 && (
                <div className="card" style={{ marginBottom: 12, borderLeft: '4px solid var(--accent)' }}>
                    <div className="card-body">
                        <div className="card-title" style={{ fontSize: 13 }}>Inicial Entregada</div>
                    </div>
                    <div className="card-stat">
                        <div className="card-val" style={{ fontSize: 16, color: 'var(--accent)' }}>
                            <CurrencyValue amount={sale.downPayment} rates={rates} mode={mode} />
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <div className="card" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 16 }}>
                    <span className="card-subtitle" style={{ fontSize: 9 }}>TOTAL FINANCIADO</span>
                    <div className="card-val" style={{ fontSize: 18, marginTop: 4 }}>
                        <CurrencyValue amount={sale.financedAmount} rates={rates} mode={mode} />
                    </div>
                </div>
                <div className="card" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 16 }}>
                    <span className="card-subtitle" style={{ fontSize: 9 }}>SALDO POR COBRAR</span>
                    <div className="card-val" style={{ fontSize: 18, marginTop: 4, color: 'var(--accent)' }}>
                        <CurrencyValue amount={sale.remainingBalance} rates={rates} mode={mode} />
                    </div>
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
                <div className="card" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 16, borderLeft: '4px solid var(--primary)' }}>
                    <span className="card-subtitle" style={{ fontSize: 9 }}>GANANCIA PROYECTA</span>
                    <div className="card-val" style={{ fontSize: 18, marginTop: 4 }}>
                        <CurrencyValue amount={projectedProfit} rates={rates} mode={mode} />
                    </div>
                </div>
                <div className="card" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 16, borderLeft: currentProfit >= 0 ? '4px solid #10b981' : '4px solid var(--danger)' }}>
                    <span className="card-subtitle" style={{ fontSize: 9 }}>GANANCIA TOMADA</span>
                    <div className="card-val" style={{ fontSize: 18, marginTop: 4 }}>
                        <CurrencyValue amount={currentProfit} rates={rates} mode={mode} />
                    </div>
                </div>
            </div>

            <div className="section-header">
                <h3>Cronograma de Cuotas</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                    <SegmentedProgressBar segments={installments.map(p => p.isPaid ? 'paid' : (p.daysLate > 0 ? 'late' : 'pending'))} />
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {installments.map((inst, i) => {
                    const status = inst.isPaid ? 'paid' : (inst.daysLate > 0 ? 'late' : 'pending');
                    const statusColors = {
                        paid: { bg: 'var(--card-paid)', text: 'var(--text-paid)', tag: '#d1fae5', tagTxt: '#065f46' },
                        late: { bg: 'var(--card-late)', text: 'var(--text-late)', tag: '#fef3c7', tagTxt: '#92400e' },
                        pending: { bg: 'var(--card-pending)', text: 'var(--primary)', tag: 'var(--slate-100)', tagTxt: 'var(--text-muted)' }
                    };
                    const colors = statusColors[status];

                    return (
                        <div
                            key={inst.id}
                            className="card"
                            onClick={async (e) => {
                                const newPaidStatus = !inst.isPaid;
                                const res = await togglePaymentStatus(inst.id, newPaidStatus);
                                if (res.success) {
                                    const detailRes = await getSaleDetails(saleId);
                                    if (detailRes.success && detailRes.data) setData(detailRes.data);
                                    if (onRefresh) onRefresh();
                                } else {
                                    alert(res.error);
                                }
                            }}
                            style={{
                                background: colors.bg,
                                border: status !== 'pending' ? `1px solid ${colors.tag}66` : '1px solid var(--glass-border)',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                opacity: status === 'paid' ? 0.85 : 1
                            }}
                        >
                            <div style={{ width: 36, height: 36, borderRadius: 10, background: inst.isPaid ? 'var(--mint)' : (inst.daysLate > 0 ? 'var(--gold)' : 'var(--slate-50)'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 900, color: inst.isPaid || inst.daysLate > 0 ? 'white' : 'var(--primary)', boxShadow: '0 4px 8px rgba(0,0,0,0.05)' }}>
                                {inst.installmentNumber}
                            </div>
                            <div className="card-body">
                                <div className="card-title" style={{ fontSize: 14, color: colors.text }}>Cupo del {formatDate(inst.dueDate)}</div>
                                <div className="card-subtitle" style={{ fontSize: 10, opacity: 0.8 }}>
                                    {inst.isPaid ? 'Cobro recibido' : (inst.daysLate > 0 ? `Atrasado por ${inst.daysLate} ${inst.daysLate === 1 ? 'día' : 'días'}` : 'Vence pronto')}
                                </div>
                            </div>
                            <div className="card-stat">
                                <div className="card-val" style={{ color: colors.text }}>
                                    <CurrencyValue amount={inst.amount} rates={rates} mode={mode} />
                                </div>
                                <div style={{ background: colors.tag, color: colors.tagTxt }} className="card-tag">
                                    {inst.isPaid ? 'Pagado' : (inst.daysLate > 0 ? 'Mora' : 'Pendiente')}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            <div style={{ height: 40 }} />
        </div>
    );
}
