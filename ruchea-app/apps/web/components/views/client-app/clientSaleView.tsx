"use client"

import React, { useState, useEffect } from "react";
import { IconChevronLeft, IconAlertCircle, IconCheck, IconCalendar, IconInfo, IconShoppingBag } from "../../Icons";
import { SegmentedProgressBar, generateSegments, CurrencyValue } from "../../SharedComponents";
import { getSaleDetails } from "@/app/actions/sales";
import type { Sale, Payment, ExchangeRates, CurrencyDisplayMode } from "@/app/types";

interface ClientSaleViewProps {
    saleId: string;
    rates: ExchangeRates | null;
    mode: CurrencyDisplayMode;
    onBack: () => void;
}

export function ClientSaleView({ saleId, rates, mode, onBack }: ClientSaleViewProps) {
    const [sale, setSale] = useState<Sale | null>(null);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadSaleData = async () => {
            const res = await getSaleDetails(saleId);

            if (res.success && res.data) {
                setSale(res.data.sale);
                setPayments(res.data.payments);
            }
            setLoading(false);
        };
        loadSaleData();
    }, [saleId]);

    if (loading) {
        return (
            <div className="fade-in" style={{ height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="login-logo animate-pulse">R</div>
            </div>
        );
    }

    if (!sale) return <div>Venta no encontrada</div>;

    const paidPercentage = Math.round((sale.paidInstallments / sale.installments) * 100);
    const lateCount = payments.filter(p => !p.isPaid && new Date(p.dueDate) < new Date()).length;
    const segments = generateSegments(sale.installments, sale.paidInstallments, lateCount);

    return (
        <div className="fade-in" style={{ padding: '24px' }}>
            {/* Elegant Header with Back Button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
                <button onClick={onBack} className="icon-btn" style={{ width: 44, height: 44, borderRadius: 14 }}>
                    <IconChevronLeft size={22} />
                </button>
                <div>
                    <h2 style={{ fontSize: 22, fontWeight: 900, color: 'var(--primary)', margin: 0 }}>Detalle de Compra</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '2px 0 0' }}>Ref: #{sale.id.slice(0, 8)}</p>
                </div>
            </div>

            {/* Product Hero Card */}
            <div style={{
                background: 'var(--card-bg)',
                borderRadius: '32px',
                padding: '24px',
                border: '1px solid var(--glass-border)',
                boxShadow: 'var(--shadow-warm)',
                marginBottom: 24,
                display: 'flex',
                alignItems: 'center',
                gap: 20
            }}>
                <div style={{
                    width: 70,
                    height: 70,
                    borderRadius: '20px',
                    background: 'var(--slate-50)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 36,
                    boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.05)'
                }}>
                    {sale.product?.emoji || '📦'}
                </div>
                <div style={{ flex: 1 }}>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: 'var(--primary)' }}>{sale.product?.name}</h3>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Costo Total:</span>
                        <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--accent)' }}>
                            <CurrencyValue amount={sale.totalAmount} rates={rates} mode={mode} />
                        </span>
                    </div>
                </div>
            </div>

            {/* Critical Due Alert */}
            {lateCount > 0 && (
                <div style={{
                    background: '#dc2626',
                    color: 'white',
                    padding: '20px',
                    borderRadius: '24px',
                    marginBottom: 24,
                    display: 'flex',
                    gap: 16,
                    alignItems: 'center',
                    boxShadow: '0 8px 25px rgba(220, 38, 38, 0.3)',
                    animation: 'pulse-red-shadow 2s infinite'
                }}>
                    <IconAlertCircle size={28} />
                    <div>
                        <p style={{ margin: 0, fontWeight: 900, fontSize: 15 }}>Tienes pagos atrasados</p>
                        <p style={{ margin: '2px 0 0', opacity: 0.9, fontSize: 12 }}>Evita penalizaciones y regulariza tu cuenta hoy.</p>
                    </div>
                </div>
            )}

            {/* Progressive Financial Table */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 24 }}>
                <div style={{
                    background: 'var(--card-bg)',
                    padding: '20px',
                    borderRadius: '24px',
                    border: '1px solid var(--glass-border)',
                    boxShadow: 'var(--shadow-warm)'
                }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 6 }}>Ya Pagado</div>
                    <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--text-paid)' }}>
                        <CurrencyValue amount={sale.totalAmount - sale.remainingBalance} rates={rates} mode={mode} />
                    </div>
                </div>
                <div style={{
                    background: 'var(--card-bg)',
                    padding: '20px',
                    borderRadius: '24px',
                    border: '1px solid var(--glass-border)',
                    boxShadow: 'var(--shadow-warm)'
                }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 6 }}>Pendiente</div>
                    <div style={{ fontSize: 18, fontWeight: 900, color: '#dc2626' }}>
                        <CurrencyValue amount={sale.remainingBalance} rates={rates} mode={mode} />
                    </div>
                </div>
            </div>

            {/* Modern Progress Tracking */}
            <div style={{
                background: 'var(--card-bg)',
                padding: '24px',
                borderRadius: '32px',
                border: '1px solid var(--glass-border)',
                boxShadow: 'var(--shadow-warm)',
                marginBottom: 32
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontWeight: 800, fontSize: 15 }}>Tu progreso</span>
                    <span style={{ fontWeight: 900, color: 'var(--accent)' }}>{paidPercentage}% completado</span>
                </div>
                <SegmentedProgressBar segments={segments} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    <span>Inicio: {new Date(sale.startDate).toLocaleDateString()}</span>
                    <span>Próxima: {new Date(sale.nextDueDate).toLocaleDateString()}</span>
                </div>
            </div>

            {/* List of Installments (Read Only) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 18, fontWeight: 900, margin: 0 }}>Historial de Cuotas</h3>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{sale.installments} cuotas en total</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {payments.map((payment, index) => {
                    const isOverdue = !payment.isPaid && new Date(payment.dueDate) < new Date();

                    return (
                        <div key={index} style={{
                            padding: '16px 20px',
                            background: payment.isPaid ? 'var(--card-paid)' : isOverdue ? 'var(--card-late)' : 'var(--card-bg)',
                            borderRadius: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 16,
                            border: isOverdue ? '1px solid rgba(220, 38, 38, 0.2)' : '1px solid var(--glass-border)'
                        }}>
                            <div style={{
                                width: 36,
                                height: 36,
                                borderRadius: '10px',
                                background: payment.isPaid ? 'rgba(74, 222, 128, 0.2)' : isOverdue ? 'rgba(239, 68, 68, 0.2)' : 'var(--slate-50)',
                                color: payment.isPaid ? '#16a34a' : isOverdue ? '#dc2626' : 'var(--text-muted)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: 12
                            }}>
                                {payment.isPaid ? <IconCheck size={18} /> : index + 1}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--primary)' }}>
                                    Cuota #{index + 1} - <CurrencyValue amount={payment.amount} rates={rates} mode={mode} />
                                </div>
                                <div style={{ fontSize: 11, color: isOverdue ? '#dc2626' : 'var(--text-muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <IconCalendar size={12} />
                                    {payment.isPaid ? `Pagado el ${new Date(payment.paidDate!).toLocaleDateString()}` : `Vence el ${new Date(payment.dueDate).toLocaleDateString()}`}
                                </div>
                            </div>
                            {isOverdue && (
                                <span style={{ background: '#dc2626', color: 'white', padding: '2px 8px', borderRadius: '6px', fontSize: 9, fontWeight: 900 }}>MOROSO</span>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Note for Customer */}
            <div style={{
                marginTop: 40,
                padding: '24px',
                borderRadius: '24px',
                background: 'var(--slate-50)',
                display: 'flex',
                gap: 20,
                border: '1px dashed var(--glass-border)',
                alignItems: 'center'
            }}>
                <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    background: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent)',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
                }}>
                    <IconInfo size={22} />
                </div>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6, fontWeight: 600 }}>
                    Este es un panel de consulta. Para reportar pagos o solicitar asistencia, usa el botón de contacto en el menú principal.
                </p>
            </div>

            <style>{`
                @keyframes pulse-red-shadow {
                    0% { box-shadow: 0 8px 15px rgba(220, 38, 38, 0.3); }
                    50% { box-shadow: 0 8px 30px rgba(220, 38, 38, 0.5); }
                    100% { box-shadow: 0 8px 15px rgba(220, 38, 38, 0.3); }
                }
            `}</style>
        </div>
    );
}
