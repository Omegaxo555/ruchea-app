"use client";

import React, { useState } from "react";
import { IconSearch, IconFilter, IconPlus } from "../../Icons";
import { CurrencyValue } from "../../SharedComponents";
import type { Product, ExchangeRates, CurrencyDisplayMode } from "@/app/types";

export function ProductsPage({ products, rates, mode, onAddProduct, onEditProduct }: { products: Product[], rates: ExchangeRates | null, mode: CurrencyDisplayMode, onAddProduct: () => void, onEditProduct: (p: Product) => void }) {
    const [search, setSearch] = useState("");

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="fade-in">
            <div className="search-input-group">
                <IconSearch className="search-bar__icon" />
                <input
                    type="text"
                    className="search-field"
                    placeholder="Buscar producto..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <IconFilter />
            </div>

            <div className="section-header section">
                <h3>Catálogo de Productos</h3>
                <button onClick={onAddProduct} className="section-title__action">
                    <IconPlus size={14} /> Añadir
                </button>
            </div>

            <div className="section" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {filteredProducts.map((product, i) => (
                    <div key={product.id} className="card"
                        onClick={() => onEditProduct(product)}
                        style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 14, marginBottom: 0 }}>
                        <div style={{ fontSize: 32, marginBottom: 12, height: 60, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)', borderRadius: 12, border: '1px solid rgba(0,0,0,0.03)' }}>
                            {product.emoji}
                        </div>
                        <div className="card-title" style={{ fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
                            {product.name}
                        </div>
                        <div className="card-val" style={{ marginTop: 4, color: 'var(--accent)' }}>
                            <CurrencyValue amount={product.price} rates={rates} mode={mode} />
                        </div>
                        <div className="card-subtitle" style={{ fontSize: 10, marginTop: 4 }}>
                            Costo: <CurrencyValue amount={product.costPrice || 0} rates={rates} mode={mode} />
                        </div>
                        <div className="card-tag tag-success" style={{ marginTop: 8, fontSize: 8 }}>Venta estimada: <CurrencyValue amount={product.price} rates={rates} mode={mode} /></div>
                    </div>
                ))}
            </div>

        </div>
    );
}
