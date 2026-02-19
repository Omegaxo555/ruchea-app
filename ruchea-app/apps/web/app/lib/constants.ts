/* ============================================
   RUCHEA - App Configuration & Constants
   Configuración central de la aplicación
   ============================================ */

import type { AppConfig, User } from "@/app/types";

// ─── Usuarios de la App ───────────────────────────────
export const OWNER: User = {
    id: "usr_henry_ruiz",
    name: "Henry Ruiz",
    initials: "HR",
    email: "henry@ruchea.com",
    phone: "",
    role: "admin",
    location: "Venezuela",
    createdAt: "2025-01-01T00:00:00Z",
};

export const DEVELOPER: User = {
    id: "usr_developer",
    name: "Desarrollador",
    initials: "DV",
    email: "",
    phone: "",
    role: "developer",
    location: "",
    createdAt: "2025-01-01T00:00:00Z",
};

// ─── App Config ───────────────────────────────────────
export const APP_CONFIG: AppConfig = {
    appName: "RUCHEA",
    version: "1.0.5",
    owner: OWNER,
    developer: DEVELOPER,
    currency: "$",
    locale: "es-VE",
    timezone: "America/Caracas",
    displayMode: "usd",
};

// ─── Formato de Moneda ────────────────────────────────
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
    }).format(amount);
}

export function formatBolivares(amount: number, rate: number): string {
    const vesAmount = amount * rate;
    return new Intl.NumberFormat("es-VE", {
        style: "currency",
        currency: "VES",
        minimumFractionDigits: 2,
    }).format(vesAmount);
}

// ─── Formato de Fecha ─────────────────────────────────
export function formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat(APP_CONFIG.locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}

export function formatDateShort(dateStr: string): string {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat(APP_CONFIG.locale, {
        day: "numeric",
        month: "short",
    }).format(date);
}

// ─── Saludo según hora del día ────────────────────────
export function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return "Buenos días";
    if (hour < 18) return "Buenas tardes";
    return "Buenas noches";
}

// ─── Categorías de Productos ──────────────────────────
export const PRODUCT_CATEGORIES = [
    { value: "refrigeracion", label: "Refrigeración", emoji: "🧊" },
    { value: "lavado", label: "Lavado", emoji: "🫧" },
    { value: "cocina", label: "Cocina", emoji: "🔥" },
    { value: "entretenimiento", label: "Entretenimiento", emoji: "📺" },
    { value: "climatizacion", label: "Climatización", emoji: "❄️" },
    { value: "limpieza", label: "Limpieza", emoji: "🧹" },
    { value: "otros", label: "Otros", emoji: "📦" },
] as const;

// ─── Métodos de Pago ──────────────────────────────────
export const PAYMENT_METHODS = [
    { value: "efectivo", label: "Efectivo" },
    { value: "transferencia", label: "Transferencia" },
    { value: "tarjeta", label: "Tarjeta" },
    { value: "otro", label: "Otro" },
] as const;

// ─── Estados de Pago ──────────────────────────────────
export const PAYMENT_STATUS_CONFIG = {
    "on-time": { label: "Al día", color: "var(--success)", bg: "var(--success-bg)" },
    late: { label: "Atrasado", color: "var(--danger)", bg: "var(--danger-bg)" },
    warning: { label: "Próximo", color: "var(--gold-dark)", bg: "var(--warning-bg)" },
    completed: { label: "Completado", color: "var(--mint-dark)", bg: "var(--info-bg)" },
} as const;

// ─── API Base URL ─────────────────────────────────────
// TODO: Cambiar cuando el backend esté listo
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
