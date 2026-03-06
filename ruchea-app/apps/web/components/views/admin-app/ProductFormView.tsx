"use client";

import React, { useState } from "react";
import { IconChevronLeft, IconCheck, IconTrash } from "../../Icons";
import { updateProduct, createProduct, deleteProduct } from "@/app/actions/products";
import type { Product, ProductCategory, CreateProductDto } from "@/app/types";

export function ProductFormView({ product, onBack, onSave }: { product?: Product | null, onBack: () => void, onSave: () => void }) {
    const [formData, setFormData] = useState({
        name: product?.name || "",
        price: product?.price || 0,
        costPrice: product?.costPrice || 0,
        category: (product?.category as ProductCategory) || "otros",
        emoji: product?.emoji || "📦",
        description: product?.description || ""
    });

    const categoryEmojis: Record<ProductCategory, string> = {
        refrigeracion: "❄️",
        lavado: "🧺",
        cocina: "🍳",
        entretenimiento: "📺",
        sonido: "🔊",
        computacion: "💻",
        telefonia: "📱",
        climatizacion: "🌡️",
        hogar: "🏠",
        herramientas: "🛠️",
        limpieza: "🧹",
        otros: "📦"
    };

    const handleCategoryChange = (cat: ProductCategory) => {
        setFormData(prev => ({
            ...prev,
            category: cat,
            emoji: categoryEmojis[cat] || prev.emoji
        }));
    };

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.name.trim()) newErrors.name = "Nombre requerido";
        if (formData.price <= 0) newErrors.price = "Debe ser mayor a 0";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);
        try {
            const dto: CreateProductDto = {
                name: formData.name,
                description: formData.description,
                emoji: formData.emoji,
                price: formData.price,
                costPrice: formData.costPrice,
                category: formData.category
            };

            if (product?.id) {
                await updateProduct(product.id, dto);
            } else {
                await createProduct(dto);
            }
            onSave();
        } catch (error) {
            console.error("Error saving product:", error);
            alert("Error al guardar el producto");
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
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--primary)", margin: 0 }}>
                    {product ? "Editar Producto" : "Nuevo Producto"}
                </h2>
            </div>

            <div className="form-card">
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 32 }}>
                    <div style={{ fontSize: 64, width: 100, height: 100, background: 'var(--slate-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 24 }}>
                        {formData.emoji}
                    </div>
                </div>

                <div className="field">
                    <label className="label">Nombre del Producto</label>
                    <input
                        className="input"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Ej: Nevera Samsung 18\"
                    />
                </div>

                <div className="field">
                    <label className="label">Categoría</label>
                    <select
                        className="input"
                        value={formData.category}
                        onChange={e => handleCategoryChange(e.target.value as ProductCategory)}
                        disabled={loading}
                    >
                        <option value="refrigeracion">Refrigeración</option>
                        <option value="lavado">Lavado</option>
                        <option value="cocina">Cocina</option>
                        <option value="entretenimiento">Entretenimiento</option>
                        <option value="sonido">Audio y Sonido</option>
                        <option value="computacion">Computación</option>
                        <option value="telefonia">Telefonía</option>
                        <option value="climatizacion">Climatización</option>
                        <option value="hogar">Hogar / Muebles</option>
                        <option value="herramientas">Herramientas</option>
                        <option value="limpieza">Limpieza</option>
                        <option value="otros">Otros</option>
                    </select>
                </div>

                <div className="field">
                    <label className="label">Descripción</label>
                    <textarea
                        className="input"
                        style={{ height: 60, resize: 'none' }}
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Breve descripción del producto..."
                        disabled={loading}
                    />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                    <div className="field">
                        <label className="label">Precio Compra ($)</label>
                        <input
                            type="number"
                            className="input"
                            value={isNaN(formData.costPrice) ? "" : formData.costPrice}
                            onChange={e => {
                                const val = parseFloat(e.target.value);
                                setFormData({ ...formData, costPrice: isNaN(val) ? 0 : val });
                            }}
                            disabled={loading}
                        />
                    </div>
                    <div className="field">
                        <label className="label">Precio Est. Venta ($)</label>
                        <input
                            type="number"
                            className="input"
                            value={isNaN(formData.price) ? "" : formData.price}
                            onChange={e => {
                                const val = parseFloat(e.target.value);
                                setFormData({ ...formData, price: isNaN(val) ? 0 : val });
                            }}
                            disabled={loading}
                        />
                    </div>
                </div>

                <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                    <button
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        <IconCheck />
                        {loading ? "Guardando..." : (product ? "Actualizar Producto" : "Guardar en Catálogo")}
                    </button>

                    {product && (
                        <button
                            className="btn"
                            style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca', width: 48, padding: 0, justifyContent: 'center' }}
                            onClick={async () => {
                                if (confirm("¿Seguro que deseas eliminar este producto?")) {
                                    setLoading(true);
                                    const res = await deleteProduct(product.id);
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
