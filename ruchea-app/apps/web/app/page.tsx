"use client";

import { useState } from "react";
import { OWNER, getGreeting, formatCurrency, formatBolivares, APP_CONFIG, PAYMENT_STATUS_CONFIG, formatDate } from "@/app/lib/constants";
import { MOCK_CLIENTS, MOCK_PRODUCTS, MOCK_PENDING_PAYMENTS, MOCK_COMPLETED_PAYMENTS, MOCK_DASHBOARD, getClientById, MOCK_SALES, getSaleWithRelations, getInstallmentsForSale, MOCK_NOTIFICATIONS } from "@/app/lib/mock-data";
import type { Client, Payment, Product, CurrencyDisplayMode, ExchangeRates, Sale, AppNotification, PaymentFrequency, CreateSaleDto, ProductCategory, CreateClientDto } from "@/app/types";
import { fetchExchangeRates } from "@/app/services/exchange-rate";
import { useEffect, useCallback } from "react";
import { verifyUserPin, initDatabase, getSession, logoutAction } from "@/app/actions/auth";
import { getProducts, createProduct, updateProduct, deleteProduct } from "@/app/actions/products";
import { getClients, createClient, updateClient } from "@/app/actions/clients";
import { getSales, createSale } from "@/app/actions/sales";
import axios from 'axios';

/* ─── SVG Icon Components ──────────────────────────────── */

const IconHome = ({ size = 22, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const IconUsers = ({ size = 22, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const IconBox = ({ size = 22, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);

const IconDollar = ({ size = 22, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);

const IconBell = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const IconSearch = ({ size = 18, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const IconPlus = ({ size = 24, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const IconChevronLeft = ({ size = 24, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const IconCalendar = ({ size = 18, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const IconChevronRight = ({ size = 18, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const IconAlertCircle = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const IconTrendingUp = ({ size = 14, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const IconSettings = ({ size = 22, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const IconClipboard = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
  </svg>
);

const IconBarChart = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="20" x2="12" y2="10" />
    <line x1="18" y1="20" x2="18" y2="4" />
    <line x1="6" y1="20" x2="6" y2="16" />
  </svg>
);

const IconUser = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const IconLogOut = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const IconEdit = ({ size = 16, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const IconCheck = ({ size = 16, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const IconMail = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const IconPhone = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const IconMapPin = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconPackage = ({ size = 22, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);

const IconTrash = ({ size = 18, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

const IconInfo = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

const IconFilter = ({ size = 18, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

const IconBriefcase = ({ size = 20, color = "currentColor", className }: { size?: number, color?: string, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

/* ─── Shared Components ────────────────────────────────── */

const CurrencyValue = ({ amount, rates, mode }: { amount: number, rates: ExchangeRates | null, mode: CurrencyDisplayMode }) => {
  if (mode === "usd" || !rates) {
    return <span>{formatCurrency(amount)}</span>;
  }

  const rate = mode === "ves-bcv" ? rates.bcv : rates.paralelo;
  const label = mode === "ves-bcv" ? "BCV" : "Par.";

  return (
    <span title={`Tasa: ${rate.toFixed(2)}`}>
      {formatBolivares(amount, rate)}
      <small style={{ fontSize: "0.7em", opacity: 0.7, marginLeft: 4 }}>({label})</small>
    </span>
  );
};

/* ─── Page Components ──────────────────────────────────── */

function NotificationView({ onBack }: { onBack: () => void }) {
  return (
    <div className="fade-in">
      <div style={{ display: "flex", alignItems: "center", marginBottom: 24, gap: 12 }}>
        <button onClick={onBack} className="icon-btn">
          <IconChevronLeft />
        </button>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--primary)", margin: 0 }}>Notificaciones</h2>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {MOCK_NOTIFICATIONS.map((not, i) => (
          <div key={not.id} className="card">
            <div className="card-avatar">
              {not.type === 'system_update' ? <IconInfo /> : <IconAlertCircle />}
            </div>
            <div className="card-body">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <span className="card-subtitle" style={{ fontSize: 9, textTransform: 'uppercase', fontWeight: 800 }}>
                  {not.type === 'system_update' ? 'Sistema' : 'Cobranza'}
                </span>
                {!not.read && <div style={{ width: 6, height: 6, background: "var(--danger)", borderRadius: "50%" }} />}
              </div>
              <h4 className="card-title" style={{ marginTop: 2 }}>{not.title}</h4>
              <p className="card-subtitle" style={{ marginTop: 4, lineHeight: 1.4 }}>{not.message}</p>
              <div className="card-subtitle" style={{ marginTop: 10, fontSize: 10, fontWeight: 600 }}>
                {new Date(not.date).toLocaleDateString('es-VE', { day: 'numeric', month: 'short' })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ClientFormView({ client, onBack, onSave }: { client?: Client | null, onBack: () => void, onSave: () => void }) {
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
          <input
            className="input"
            value={formData.cedula}
            onChange={e => setFormData({ ...formData, cedula: e.target.value })}
            placeholder="V-00.000.000"
          />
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

        <button
          className="btn btn-primary"
          style={{ marginTop: 12 }}
          onClick={handleSubmit}
          disabled={loading}
        >
          <IconCheck />
          {loading ? "Guardando..." : (client ? "Actualizar Datos" : "Registrar Cliente")}
        </button>
      </div>
    </div>
  );
}

function ProductFormView({ product, onBack, onSave }: { product?: Product | null, onBack: () => void, onSave: () => void }) {
  const [formData, setFormData] = useState({
    name: product?.name || "",
    price: product?.price || 0,
    maxInstallments: product?.maxInstallments || 12,
    category: (product?.category as ProductCategory) || "otros",
    emoji: product?.emoji || "📦",
    description: product?.description || ""
  });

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
      const dto = {
        name: formData.name,
        description: formData.description,
        emoji: formData.emoji,
        price: formData.price,
        category: formData.category,
        maxInstallments: formData.maxInstallments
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
            onChange={e => setFormData({ ...formData, category: e.target.value as ProductCategory })}
            disabled={loading}
          >
            <option value="refrigeracion">Refrigeración</option>
            <option value="lavado">Lavado</option>
            <option value="cocina">Cocina</option>
            <option value="entretenimiento">Entretenimiento</option>
            <option value="climatizacion">Climatización</option>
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
            <label className="label">Precio ($)</label>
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
          <div className="field">
            <label className="label">Cuotas Máx.</label>
            <input
              type="number"
              className="input"
              value={isNaN(formData.maxInstallments) ? "" : formData.maxInstallments}
              onChange={e => {
                const val = parseInt(e.target.value);
                setFormData({ ...formData, maxInstallments: isNaN(val) ? 0 : val });
              }}
              disabled={loading}
            />
          </div>
        </div>

        <button
          className="btn btn-primary"
          style={{ marginTop: 12 }}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Guardando..." : (product ? "Actualizar Producto" : "Guardar en Catálogo")}
        </button>
      </div>
    </div>
  );
}

function SaleFormView({ products, clients, onBack, onSave }: { products: Product[], clients: Client[], onBack: () => void, onSave: () => void }) {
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

  const handleSubmit = async () => {
    if (!formData.clientId || !formData.productId) {
      alert("Selecciona cliente y producto");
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
            onChange={e => setFormData({ ...formData, productId: e.target.value })}
          >
            <option value="">Seleccionar del catálogo...</option>
            {products.map((p: Product) => (
              <option key={p.id} value={p.id}>{p.name} - ${p.price}</option>
            ))}
          </select>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div className="field">
            <label className="label">Frecuencia Pago</label>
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
          <div className="field">
            <label className="label">Fecha Inicio</label>
            <input
              type="date"
              className="input"
              value={formData.startDate}
              onChange={e => setFormData({ ...formData, startDate: e.target.value })}
            />
          </div>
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

function SaleDetailView({ saleId, rates, mode, onBack }: { saleId: string, rates: ExchangeRates | null, mode: CurrencyDisplayMode, onBack: () => void }) {
  const baseSale = MOCK_SALES.find(s => s.id === saleId);
  if (!baseSale) return <div className="fade-in">Cargando...</div>;

  const sale = getSaleWithRelations(baseSale);
  const installments = getInstallmentsForSale(saleId);

  return (
    <div className="fade-in">
      <div style={{ display: "flex", alignItems: "center", marginBottom: 24, gap: 12 }}>
        <button onClick={onBack} className="icon-btn">
          <IconChevronLeft />
        </button>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--primary)", margin: 0 }}>Historial de Pago</h2>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-avatar">{sale.client?.initials}</div>
        <div className="card-body">
          <div className="card-title">{sale.client?.firstName} {sale.client?.lastName}</div>
          <div className="card-subtitle">{sale.product?.name}</div>
          <div style={{ fontSize: 10, color: 'var(--slate-400)', marginTop: 4 }}>
            Iniciado el {formatDate(sale.startDate)}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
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

      <div className="section-header">
        <h3>Cronograma de Cuotas</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {installments.map((inst, i) => (
          <div key={inst.id} className="card" style={{ background: inst.isPaid ? 'var(--slate-50)' : 'white', opacity: inst.isPaid ? 0.7 : 1 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: inst.isPaid ? 'var(--slate-100)' : 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: inst.isPaid ? 'var(--slate-400)' : 'var(--primary)' }}>
              {inst.installmentNumber}
            </div>
            <div className="card-body">
              <div className="card-title" style={{ fontSize: 13 }}>Cupo de {formatDate(inst.dueDate)}</div>
              <div className="card-subtitle" style={{ fontSize: 10 }}>
                {inst.isPaid ? 'Completado' : (inst.daysLate > 0 ? `Retraso de ${inst.daysLate} días` : 'Próximo vencimiento')}
              </div>
            </div>
            <div className="card-stat">
              <div className="card-val">
                <CurrencyValue amount={inst.amount} rates={rates} mode={mode} />
              </div>
              <div className={`card-tag tag-${inst.isPaid ? 'success' : (inst.daysLate > 0 ? 'danger' : 'warning')}`}>
                {inst.isPaid ? 'Pagado' : (inst.daysLate > 0 ? 'Mora' : 'Pendiente')}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ height: 40 }} />
    </div>
  );
}

function HomePage({
  user,
  clients,
  products,
  sales,
  rates,
  mode,
  onSelectSale,
  onNavigateToProducts,
  onAddSale,
  onAddClient,
  onAddProduct
}: {
  user: any,
  clients: Client[],
  products: Product[],
  sales: Sale[],
  rates: ExchangeRates | null,
  mode: CurrencyDisplayMode,
  onSelectSale: (id: string) => void,
  onNavigateToProducts: () => void,
  onAddSale: () => void,
  onAddClient: () => void,
  onAddProduct: () => void
}) {
  const stats = MOCK_DASHBOARD;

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
        <button className="action-item" style={{ animationDelay: '0.4s' }}>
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
        <button className="section-title__action">Ver todos</button>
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

function ClientsPage({ clients, rates, mode, onSelectSale, onAddClient, onEditClient }: { clients: Client[], rates: ExchangeRates | null, mode: CurrencyDisplayMode, onSelectSale: (id: string) => void, onAddClient: () => void, onEditClient: (c: Client) => void }) {
  const clientsWithProgress = clients.map((client: Client) => {
    return {
      ...client,
      progress: 0, // En un futuro calcular basado en ventas reales
    };
  });

  return (
    <div className="fade-in">
      <div className="search-input-group">
        <IconSearch className="search-bar__icon" />
        <input className="search-field" type="text" placeholder="Buscar cliente por nombre..." id="search-clients" />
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
            <div key={c.id} className="card" onClick={() => onEditClient(c)}>
              <div className="card-avatar">{c.initials}</div>
              <div className="card-body">
                <div className="card-title">{c.firstName} {c.lastName}</div>
                <div className="card-subtitle" style={{ marginBottom: 6 }}>{c.product}</div>
                <div style={{ height: 4, borderRadius: 2, background: "var(--slate-100)", overflow: "hidden" }}>
                  <div style={{
                    height: "100%",
                    width: `${c.progress}%`,
                    background: c.status === "late" ? "var(--danger)" : "var(--primary)",
                  }} />
                </div>
              </div>
              <div className="card-stat">
                <div className="card-val">
                  <CurrencyValue amount={c.installmentAmount} rates={rates} mode={mode} />
                </div>
                <div className={`card-tag tag-${c.status === 'on-time' ? 'success' : 'danger'}`}>
                  {statusCfg.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProductsPage({ products, rates, mode, onAddProduct, onEditProduct }: { products: Product[], rates: ExchangeRates | null, mode: CurrencyDisplayMode, onAddProduct: () => void, onEditProduct: (p: Product) => void }) {
  return (
    <div className="fade-in">
      <div className="search-input-group">
        <IconSearch className="search-bar__icon" />
        <input type="text" className="search-field" placeholder="Buscar producto..." />
        <IconFilter />
      </div>

      <div className="section-header section">
        <h3>Catálogo de Productos</h3>
        <button onClick={onAddProduct} className="section-title__action">
          <IconPlus size={14} /> Añadir
        </button>
      </div>

      <div className="section" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {products.map((product, i) => (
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
              Hasta {product.maxInstallments} cuotas
            </div>
            <div className="card-tag tag-success" style={{ marginTop: 8, fontSize: 8 }}>Bajo pedido</div>
          </div>
        ))}
      </div>

    </div>
  );
}

function PaymentsPage({ rates, mode }: { rates: ExchangeRates | null, mode: CurrencyDisplayMode }) {
  const [activeTab, setActiveTab] = useState<"pending" | "completed">("pending");

  const pendingPayments = MOCK_PENDING_PAYMENTS.map(p => {
    const client = getClientById(p.clientId);
    return { ...p, client };
  });

  const completedPayments = MOCK_COMPLETED_PAYMENTS.map(p => {
    const client = getClientById(p.clientId);
    return { ...p, client };
  });

  return (
    <div className="fade-in">
      <div className="chart-card__period" style={{ marginBottom: 24, padding: 4 }}>
        <button
          className={activeTab === "pending" ? "chart-card__period-btn--active" : ""}
          onClick={() => setActiveTab("pending")}
          style={{ flex: 1, textAlign: "center" }}
        >
          Pendientes
        </button>
        <button
          className={activeTab === "completed" ? "chart-card__period-btn--active" : ""}
          onClick={() => setActiveTab("completed")}
          style={{ flex: 1, textAlign: "center" }}
        >
          Cobrados
        </button>
      </div>

      <div className="section-header">
        <h3>{activeTab === "pending" ? "Cobros Pendientes" : "Historial de Cobros"}</h3>
      </div>

      <div className="section">
        {(activeTab === "pending" ? pendingPayments : completedPayments).map((p: any) => (
          <div key={p.id} className="card">
            <div className={`card-avatar ${p.daysLate > 0 ? 'bg-danger' : 'bg-primary'}`}>{p.client?.initials || "??"}</div>
            <div className="card-body">
              <div className="card-title">{p.client?.firstName} {p.client?.lastName}</div>
              <div className="card-subtitle">
                {activeTab === "pending" ? `Vence el ${formatDate(p.dueDate)}` : `Cobrado el ${formatDate(p.paidDate)}`}
              </div>
            </div>
            <div className="card-stat">
              <div className="card-val">
                <CurrencyValue amount={p.amount} rates={rates} mode={mode} />
              </div>
              <div className={`card-tag tag-${p.status === 'paid' ? 'success' : (p.daysLate > 0 ? 'danger' : 'warning')}`}>
                {p.status === 'paid' ? 'Pagado' : (p.daysLate > 0 ? `${p.daysLate}d atraso` : 'Hoy')}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

function ProfilePage({ user, rates, mode, onNavigateToProducts, onLogout }: { user: any, rates: ExchangeRates | null, mode: CurrencyDisplayMode, onNavigateToProducts: () => void, onLogout: () => void }) {
  const stats = MOCK_DASHBOARD;

  const menuItems = [
    { icon: <IconPackage />, label: "Catálogo de Productos", subtitle: "Gestionar inventario", action: onNavigateToProducts },
    { icon: <IconBarChart />, label: "Métricas de Negocio", subtitle: "Ver reportes y estadísticas" },
    { icon: <IconSettings />, label: "Configuración", subtitle: "Preferencias del sistema" },
    { icon: <IconLogOut />, label: "Cerrar Sesión", subtitle: "Salir de la cuenta empresarial", action: onLogout },
  ];

  return (
    <div className="fade-in">
      <div className="premium-card">
        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <div style={{
            width: 72,
            height: 72,
            borderRadius: 24,
            background: 'var(--grad-sunset)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28,
            fontWeight: 900,
            boxShadow: '0 10px 25px rgba(255, 136, 17, 0.4)',
            animation: 'float 4s infinite alternate ease-in-out'
          }}>
            {user.initials}
          </div>
          <div>
            <h2 className="premium-card__name" style={{ fontSize: 24 }}>{user.name}</h2>
            <p className="premium-card__greeting" style={{ opacity: 0.9, fontSize: 13, letterSpacing: 0.5 }}>Socio Fundador • CEO</p>
          </div>
        </div>

        <div className="premium-card__grid" style={{ marginTop: 24 }}>
          <div className="premium-card__stat">
            <span className="premium-card__val">{stats.totalClients}</span>
            <span className="premium-card__label">Clientes</span>
          </div>
          <div className="premium-card__stat">
            <span className="premium-card__val" style={{ fontSize: 12 }}>
              <CurrencyValue amount={stats.totalCollected} rates={rates} mode={mode} />
            </span>
            <span className="premium-card__label">Cobrado</span>
          </div>
          <div className="premium-card__stat">
            <span className="premium-card__val" style={{ color: 'var(--accent)' }}>{stats.overdueCount}</span>
            <span className="premium-card__label">En Mora</span>
          </div>
        </div>
      </div>

      <div className="section-header section">
        <h3>Gestión Empresarial</h3>
      </div>

      <div className="section">
        {menuItems.map((item, i) => (
          <div key={i} className="card" onClick={item.action} style={{ cursor: item.action ? 'pointer' : 'default' }}>
            <div className="card-avatar" style={{ background: 'var(--slate-100)', color: 'var(--primary)' }}>
              {item.icon}
            </div>
            <div className="card-body">
              <div className="card-title">{item.label}</div>
              <div className="card-subtitle">{item.subtitle}</div>
            </div>
            <IconChevronRight />
          </div>
        ))}
      </div>

      <div className="section" style={{ marginTop: 8 }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.6)',
          backdropFilter: 'blur(10px)',
          borderRadius: 'var(--radius-md)',
          padding: 20,
          border: '1px solid var(--glass-border)',
          boxShadow: 'var(--shadow-warm)'
        }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <IconTrendingUp /> Calculadora de Divisas
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, color: 'var(--primary)', fontWeight: 500 }}>Tasa BCV</span>
              <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--accent)' }}>{rates?.bcv.toFixed(2)} VES</span>
            </div>
            <div style={{ height: 1, background: 'rgba(0,0,0,0.05)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, color: 'var(--primary)', fontWeight: 500 }}>Tasa Paralelo</span>
              <span style={{ fontSize: 15, fontWeight: 800, color: '#d97706' }}>{rates?.paralelo.toFixed(2)} VES</span>
            </div>
          </div>

          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Versión App</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{APP_CONFIG.version} (Premium)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Soporte Técnico</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--mint)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 6, height: 6, background: 'var(--mint)', borderRadius: '50%' }}></span> En línea
              </span>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
}

function LoginView({ onLogin }: { onLogin: (isAdmin: boolean, user?: any) => void }) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleNumClick = (num: string) => {
    if (pin.length < 6) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 6) {
        verifyPin(newPin);
      }
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
    setError(false);
  };

  const verifyPin = async (currentPin: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await axios.post('/api/auth/login', { pin: currentPin });
      if (response.status === 200) {
        onLogin(true, response.data.user);
      } else {
        setError(true);
        setErrorMsg(response.data.message || 'PIN incorrecto');
        setPin("");
        setTimeout(() => setError(false), 1000);
      }
    } catch (e: any) {
      console.error('Error en verifyPin:', e);
      setError(true);
      if (e.response && e.response.data && e.response.data.message) {
        setErrorMsg(e.response.data.message);
      } else {
        setErrorMsg('Error de red o servidor');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className={`login-card ${error ? 'shake' : ''}`}>
        <div className="login-logo">R</div>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: 'var(--primary)', letterSpacing: '-1px' }}>RUCHEA</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: 13, fontWeight: 500 }}>
          {loading ? "Verificando identidad..." : "Ingresa tu PIN de 6 dígitos"}
        </p>
        {errorMsg && (
          <div style={{ color: 'red', fontWeight: 600, marginTop: 8, fontSize: 13, textAlign: 'center' }}>{errorMsg}</div>
        )}
        <div className="pin-display" style={{ gap: 8 }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className={`pin-dot ${pin.length >= i ? 'pin-dot--active' : ''}`} />
          ))}
        </div>
        <div className="num-pad" style={{ gap: 12 }}>
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
            <button key={num} className="num-btn" onClick={() => handleNumClick(num)} disabled={loading}>
              {num}
            </button>
          ))}
          <button className="num-btn" onClick={handleBackspace} disabled={loading} style={{ background: 'var(--bg-main)' }}>
            <IconChevronLeft size={20} />
          </button>
          <button className="num-btn" onClick={() => handleNumClick("0")} disabled={loading}>0</button>
          <button className="num-btn num-btn--action" onClick={() => pin.length === 6 && verifyPin(pin)} disabled={loading || pin.length < 6}>
            <IconCheck size={20} />
          </button>
        </div>
        <p style={{ marginTop: 24, fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, opacity: 0.7 }}>
          SISTEMA DE SEGURIDAD EMPRESARIAL
        </p>
      </div>
    </div>
  );
}

/* ─── Main App ─────────────────────────────────────────── */

type TabId = "home" | "clients" | "products" | "payments" | "profile";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(OWNER);
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [displayMode, setDisplayMode] = useState<CurrencyDisplayMode>("usd");
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [formView, setFormView] = useState<"none" | "product_add" | "product_edit" | "sale_add" | "client_add" | "client_edit">("none");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS);
  const [sales, setSales] = useState<Sale[]>(MOCK_SALES);

  const refreshProducts = useCallback(() => {
    getProducts().then(res => {
      if (res.success && res.data) setProducts(res.data);
    });
  }, []);

  const refreshClients = useCallback(() => {
    getClients().then(res => {
      if (res.success && res.data) setClients(res.data);
    });
  }, []);

  const refreshSales = useCallback(() => {
    getSales().then(res => {
      if (res.success && res.data) setSales(res.data);
    });
  }, []);

  useEffect(() => {
    initDatabase().then(res => {
      if (!res.success) console.error("Error init DB", res.error);
      refreshProducts();
      refreshClients();
      refreshSales();
    });

    // Cargar sesión existente
    getSession().then(res => {
      if (res.success && res.user) {
        setIsAuthenticated(true);
        setCurrentUser({
          ...OWNER,
          name: res.user.nombre,
          initials: res.user.nombre.split(' ').map((n: string) => n[0]).join('').toUpperCase(),
          role: 'admin'
        });
      }
    });

    fetchExchangeRates().then(setRates).catch(console.error);
  }, [refreshProducts]);

  if (!isAuthenticated) {
    return (
      <div className="app-container">
        <LoginView onLogin={(isAdmin, user) => {
          setIsAuthenticated(isAdmin);
          if (user) {
            // Transformar datos de DB a formato local
            setCurrentUser({
              ...OWNER,
              name: user.nombre,
              initials: user.nombre.split(' ').map((n: string) => n[0]).join('').toUpperCase(),
              role: 'admin'
            });
          }
        }} />
      </div>
    );
  }

  const handleSelectSale = (id: string) => {
    setSelectedSaleId(id);
    setShowNotifications(false);
    setFormView("none");
  };

  const handleShowNotifications = () => {
    setShowNotifications(true);
    setSelectedSaleId(null);
    setFormView("none");
  };

  const pageTitle: Record<TabId, string> = {
    home: "RUCHEA",
    clients: "Clientes",
    products: "Productos",
    payments: "Pagos",
    profile: "Perfil",
  };

  const unreadCount = MOCK_NOTIFICATIONS.filter(n => !n.read).length;

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-container">
          <div className="logo-box">R</div>
          <span className="header-title">
            {showNotifications ? "Notificaciones" : formView !== 'none' ? "Gestión" : activeTab === "home" ? "RUCHEA" : pageTitle[activeTab]}
          </span>
        </div>
        <div className="header-actions">
          <button className={`icon-btn ${showNotifications ? 'icon-btn--active' : ''}`} onClick={() => setShowNotifications(true)}>
            <IconBell size={22} />
            {unreadCount > 0 && <div className="notification-badge">{unreadCount}</div>}
          </button>
          <button className="profile-btn" onClick={() => { setActiveTab("profile"); setFormView("none"); setShowNotifications(false); }}>
            {currentUser.initials}
          </button>
        </div>
      </header>

      <main className="main-content">
        {showNotifications ? (
          <NotificationView onBack={() => setShowNotifications(false)} />
        ) : selectedSaleId ? (
          <SaleDetailView saleId={selectedSaleId} rates={rates} mode={displayMode} onBack={() => setSelectedSaleId(null)} />
        ) : formView === "product_add" ? (
          <ProductFormView onBack={() => setFormView("none")} onSave={() => { setFormView("none"); refreshProducts(); }} />
        ) : formView === "product_edit" ? (
          <ProductFormView product={editingProduct} onBack={() => setFormView("none")} onSave={() => { setFormView("none"); refreshProducts(); }} />
        ) : formView === "sale_add" ? (
          <SaleFormView products={products} clients={clients} onBack={() => setFormView("none")} onSave={() => { setFormView("none"); refreshSales(); }} />
        ) : formView === "client_add" ? (
          <ClientFormView onBack={() => setFormView("none")} onSave={() => { setFormView("none"); refreshClients(); }} />
        ) : formView === "client_edit" ? (
          <ClientFormView client={editingClient} onBack={() => setFormView("none")} onSave={() => { setFormView("none"); refreshClients(); }} />
        ) : (
          <>
            {activeTab === "home" && (
              <HomePage
                user={currentUser}
                clients={clients}
                products={products}
                sales={sales}
                rates={rates}
                mode={displayMode}
                onSelectSale={handleSelectSale}
                onNavigateToProducts={() => setActiveTab("products")}
                onAddSale={() => setFormView("sale_add")}
                onAddClient={() => setFormView("client_add")}
                onAddProduct={() => setFormView("product_add")}
              />
            )}
            {activeTab === "clients" && <ClientsPage clients={clients} rates={rates} mode={displayMode} onSelectSale={handleSelectSale} onAddClient={() => setFormView("client_add")} onEditClient={(c) => { setEditingClient(c); setFormView("client_edit"); }} />}
            {activeTab === "products" && <ProductsPage products={products} rates={rates} mode={displayMode} onAddProduct={() => setFormView("product_add")} onEditProduct={(p) => { setEditingProduct(p); setFormView("product_edit"); }} />}
            {activeTab === "payments" && <PaymentsPage rates={rates} mode={displayMode} />}
            {activeTab === "profile" && (
              <ProfilePage
                user={currentUser}
                rates={rates}
                mode={displayMode}
                onNavigateToProducts={() => setActiveTab("products")}
                onLogout={async () => {
                  await logoutAction();
                  setIsAuthenticated(false);
                }}
              />
            )}
          </>
        )}
      </main>

      <nav className="tab-bar">
        <div className={`tab-item ${activeTab === 'home' && formView === 'none' ? 'tab-active' : ''}`} onClick={() => { setActiveTab('home'); setFormView('none'); setShowNotifications(false); }}>
          <IconHome size={22} />
          <span className="tab-label">Inicio</span>
        </div>
        <div className={`tab-item ${activeTab === 'clients' ? 'tab-active' : ''}`} onClick={() => { setActiveTab('clients'); setFormView('none'); setShowNotifications(false); }}>
          <IconUsers size={22} />
          <span className="tab-label">Clientes</span>
        </div>

        <div className="tab-fab" onClick={() => setFormView('sale_add')}>
          <IconPlus size={26} />
        </div>

        <div className={`tab-item ${activeTab === 'products' ? 'tab-active' : ''}`} onClick={() => { setActiveTab('products'); setFormView('none'); setShowNotifications(false); }}>
          <IconPackage size={22} />
          <span className="tab-label">Catálogo</span>
        </div>
        <div className={`tab-item ${activeTab === 'payments' ? 'tab-active' : ''}`} onClick={() => { setActiveTab('payments'); setFormView('none'); setShowNotifications(false); }}>
          <IconBarChart size={22} />
          <span className="tab-label">Cobros</span>
        </div>
      </nav>
    </div>
  );
}

