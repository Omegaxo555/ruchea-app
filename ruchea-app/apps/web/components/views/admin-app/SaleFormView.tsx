"use client";

import React, { useState } from "react";
import { IconChevronLeft, IconCheck } from "../../Icons";
import { createSale } from "@/app/actions/sales";
import type { Product, Client, CreateSaleDto, PaymentFrequency } from "@/app/types";

export function SaleFormView({ products, clients, onBack, onSave }: { products: Product[], clients: Client[], onBack: () => void, onSave: () => void }) {
    const [formData, setFormData] = useState<CreateSaleDto>({
        clientId: "",
        productId: "",
        totalAmount: 0,
        downPayment: 0,
        installments: 12,
        frequency: "monthly",
        initialPaidInstallments: 0,
        startDate: new Date().toISOString().split('T')[0] || "",
    });

    const [loading, setLoading] = useState(false);

    const selectedProduct = products.find(p => p.id === formData.productId);

    const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const pId = e.target.value;
        const prod = products.find(p => p.id === pId);
        setFormData({
            ...formData,
            productId: pId,
            totalAmount: prod ? prod.price : 0
        });
    };

    const handleSubmit = async () => {
        if (!formData.clientId || !formData.productId) {
            alert("Selecciona cliente y producto");
            return;
        }
        if (formData.totalAmount <= 0 || formData.installments <= 0) {
            alert("El precio de venta y cuotas deben ser mayores a 0");
            return;
        }

        setLoading(true);
        try {
            await createSale(formData);
            onSave(); // Refrescar ventas
        } catch (error) {
            console.error("Error creating sale:", error);
            alert("No se pudo registrar la venta");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fade-in">
            <div style={{ display: "flex", alignItems: "center", marginBottom: 24, gap: 12 }}>
                <button onClick={onBack} className="icon-btn">
                    <IconChevronLeft />
                </button>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--primary)", margin: 0 }}>Nueva Venta</h2>
            </div>

            <div className="form-card">
                <div className="field">
                    <label className="label">Cliente</label>
                    <select
                        className="input"
                        value={formData.clientId}
                        onChange={e => setFormData({ ...formData, clientId: e.target.value })}
                    >
                        <option value="">Seleccionar cliente...</option>
                        {clients.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                    </select>
                </div>

                <div className="field">
                    <label className="label">Producto a Vender</label>
                    <select
                        className="input"
                        value={formData.productId}
                        onChange={handleProductChange}
                    >
                        <option value="">Seleccionar del catálogo...</option>
                        {products.map((p: Product) => (
                            <option key={p.id} value={p.id}>{p.name} - ${p.price}</option>
                        ))}
                    </select>
                </div>

                {selectedProduct && (
                    <div className="card" style={{ marginBottom: 16, border: '1px solid var(--primary-light)', background: 'var(--slate-50)' }}>
                        <div className="card-avatar" style={{ background: 'var(--white)', border: '1px solid var(--glass-border)' }}>{selectedProduct.emoji}</div>
                        <div className="card-body">
                            <div className="card-title">{selectedProduct.name}</div>
                            <div className="card-subtitle">{selectedProduct.category.toUpperCase()}</div>
                            <div style={{ fontSize: 11, marginTop: 4, color: 'var(--slate-400)' }}>{selectedProduct.description}</div>
                        </div>
                    </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                    <div className="field">
                        <label className="label">Precio Venta ($)</label>
                        <input
                            type="number"
                            className="input"
                            value={isNaN(formData.totalAmount) ? "" : formData.totalAmount}
                            onChange={e => {
                                const val = parseFloat(e.target.value);
                                setFormData({ ...formData, totalAmount: isNaN(val) ? 0 : val });
                            }}
                        />
                    </div>
                    <div className="field">
                        <label className="label">Total Cuotas</label>
                        <input
                            type="number"
                            className="input"
                            value={isNaN(formData.installments) ? "" : formData.installments}
                            onChange={e => {
                                const val = parseInt(e.target.value);
                                setFormData({ ...formData, installments: isNaN(val) ? 0 : val });
                            }}
                        />
                    </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                    <div className="field">
                        <label className="label">Pago Inicial ($)</label>
                        <input
                            type="number"
                            className="input"
                            value={isNaN(formData.downPayment) ? "" : formData.downPayment}
                            onChange={e => {
                                const val = parseFloat(e.target.value);
                                setFormData({ ...formData, downPayment: isNaN(val) ? 0 : val });
                            }}
                        />
                    </div>
                    <div className="field">
                        <label className="label">Frecuencia</label>
                        <select
                            className="input"
                            value={formData.frequency}
                            onChange={e => setFormData({ ...formData, frequency: e.target.value as PaymentFrequency })}
                        >
                            <option value="monthly">Mensual</option>
                            <option value="biweekly">Quincenal</option>
                            <option value="weekly">Semanal</option>
                        </select>
                    </div>
                </div>

                <div className="field">
                    <label className="label">Fecha Inicio</label>
                    <input
                        type="date"
                        className="input"
                        value={formData.startDate}
                        onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                    />
                </div>

                <button
                    className="btn btn-primary"
                    style={{ marginTop: 12 }}
                    onClick={handleSubmit}
                    disabled={loading}
                >
                    <IconCheck />
                    {loading ? "Procesando Contrato..." : "Confirmar Nueva Venta"}
                </button>
            </div>
        </div>
    );
}
