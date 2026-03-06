"use client";

import React, { useState } from "react";
import { IconChevronLeft, IconCheck, IconTrash, IconClipboard } from "../../Icons";
import { updateClient, createClient, deleteClient } from "@/app/actions/clients";
import type { Client, CreateClientDto } from "@/app/types";

export function ClientFormView({ client, onBack, onSave }: { client?: Client | null, onBack: () => void, onSave: () => void }) {
    const [formData, setFormData] = useState<CreateClientDto>({
        firstName: client?.firstName || "",
        lastName: client?.lastName || "",
        phone: client?.phone || "",
        email: client?.email || "",
        address: client?.address || "",
        cedula: client?.cedula || "",
        notes: client?.notes || ""
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [copied, setCopied] = useState(false);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.firstName.trim()) newErrors.firstName = "Nombre requerido";
        if (!formData.lastName.trim()) newErrors.lastName = "Apellido requerido";
        if (!formData.cedula.trim()) newErrors.cedula = "Cédula requerida";
        if (!formData.phone.trim()) newErrors.phone = "Teléfono requerido";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);
        try {
            if (client?.id) {
                await updateClient(client.id, formData);
            } else {
                await createClient(formData);
            }
            onSave();
        } catch (error) {
            console.error("Error saving client:", error);
            alert("Error al guardar cliente");
        } finally {
            setLoading(false);
        }
    };

    const handleCopyUrl = () => {
        if (!client?.cedula) return;
        const baseUrl = "https://ruchea-app.vercel.app/";
        const url = `${baseUrl}?cedula=${client.cedula}`;
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fade-in">
            <div style={{ display: "flex", alignItems: "center", marginBottom: 24, gap: 12 }}>
                <button onClick={onBack} className="icon-btn">
                    <IconChevronLeft />
                </button>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--primary)", margin: 0 }}>
                    {client ? "Editar Cliente" : "Nuevo Cliente"}
                </h2>
            </div>

            <div className="form-card">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                    <div className="field">
                        <label className="label">Primer Nombre</label>
                        <input
                            className="input"
                            value={formData.firstName}
                            onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                            placeholder="Henry"
                        />
                        {errors.firstName && <span style={{ fontSize: 10, color: 'var(--danger)', fontWeight: 700 }}>{errors.firstName}</span>}
                    </div>
                    <div className="field">
                        <label className="label">Apellido</label>
                        <input
                            className="input"
                            value={formData.lastName}
                            onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                            placeholder="Ruiz"
                        />
                    </div>
                </div>

                <div className="field">
                    <label className="label">Cédula de Identidad</label>
                    <div style={{ display: "flex", gap: 8 }}>
                        <input
                            className="input"
                            style={{ flex: 1 }}
                            value={formData.cedula}
                            onChange={e => setFormData({ ...formData, cedula: e.target.value })}
                            placeholder="V-00.000.000"
                        />
                        {client && (
                            <button
                                className="icon-btn"
                                onClick={handleCopyUrl}
                                title="Copiar enlace del portal"
                                style={{
                                    background: copied ? "var(--success-bg, #dcfce7)" : "var(--bg-secondary)",
                                    color: copied ? "var(--success, #166534)" : "var(--primary)",
                                    width: 42,
                                    height: 42,
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    transition: "all 0.3s ease"
                                }}
                            >
                                {copied ? <IconCheck size={18} /> : <IconClipboard size={18} />}
                            </button>
                        )}
                    </div>
                </div>

                <div className="field">
                    <label className="label">Teléfono Móvil</label>
                    <input
                        className="input"
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="0412-0000000"
                    />
                </div>

                <div className="field">
                    <label className="label">Dirección de Domicilio</label>
                    <textarea
                        className="input"
                        style={{ height: 80, resize: 'none' }}
                        value={formData.address}
                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                        placeholder="Ej. Urb. El Recreo, Calle 4..."
                    />
                </div>

                <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                    <button
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        <IconCheck />
                        {loading ? "Guardando..." : (client ? "Actualizar Datos" : "Registrar Cliente")}
                    </button>

                    {client && (
                        <button
                            className="btn"
                            style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca', width: 48, padding: 0, justifyContent: 'center' }}
                            onClick={async () => {
                                if (confirm("¿Deseas eliminar a este cliente? Esto no será posible si tiene ventas asociadas.")) {
                                    setLoading(true);
                                    const res = await deleteClient(client.id);
                                    if (res.success) onSave();
                                    else alert(res.error);
                                    setLoading(false);
                                }
                            }}
                            disabled={loading}
                        >
                            <IconTrash />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
