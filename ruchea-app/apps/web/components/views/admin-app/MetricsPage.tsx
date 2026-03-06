"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { IconChevronLeft } from "../../Icons";
import type { Sale, Payment, Client, ExchangeRates, CurrencyDisplayMode } from "@/app/types";
import { CurrencyValue } from "../../SharedComponents";

// ─── Types ────────────────────────────────────────────────────────────────────
interface MetricsPageProps {
    sales: Sale[];
    payments?: any[];
    clients?: Client[];
    rates?: ExchangeRates | null;
    mode?: CurrencyDisplayMode;
    onBack: () => void;
}

type MetricsTab = "overview" | "cashflow" | "portfolio" | "risk";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmt(n: number, decimals = 2) {
    return n.toLocaleString("es-VE", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function fmtPct(n: number) {
    return (n >= 0 ? "+" : "") + fmt(n, 1) + "%";
}

function getMonthLabel(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("es-VE", { month: "short", year: "2-digit" });
}

function groupByMonth(items: { date: string; amount: number }[]) {
    const map: Record<string, number> = {};
    items.forEach(({ date, amount }) => {
        const key = date.slice(0, 7); // YYYY-MM
        map[key] = (map[key] || 0) + amount;
    });
    return map;
}

function getLast6Months() {
    const months: string[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push(d.toISOString().slice(0, 7));
    }
    return months;
}

// ─── Mini Canvas Bar Chart ─────────────────────────────────────────────────────
function BarChart({
    data,
    labels,
    color = "#ff8811",
    height = 120,
    highlightLast = true,
}: {
    data: number[];
    labels: string[];
    color?: string;
    height?: number;
    highlightLast?: boolean;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [tooltip, setTooltip] = useState<{ x: number; y: number; val: string; label: string } | null>(null);
    const barRects = useRef<{ x: number; y: number; w: number; h: number; val: number; label: string }[]>([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        const W = rect.width;
        const H = height;
        const pad = { top: 16, bottom: 28, left: 8, right: 8 };
        const chartW = W - pad.left - pad.right;
        const chartH = H - pad.top - pad.bottom;

        ctx.clearRect(0, 0, W, H);

        const max = Math.max(...data, 1);
        const barW = (chartW / data.length) * 0.6;
        const gapW = chartW / data.length;

        barRects.current = [];

        data.forEach((val, i) => {
            const x = pad.left + i * gapW + (gapW - barW) / 2;
            const barH = (val / max) * chartH;
            const y = pad.top + chartH - barH;

            const isLast = highlightLast && i === data.length - 1;
            const gradient = ctx.createLinearGradient(x, y, x, y + barH);
            gradient.addColorStop(0, isLast ? "#ff8811" : color + "cc");
            gradient.addColorStop(1, isLast ? "#f4c04f" : color + "44");

            ctx.beginPath();
            ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0]);
            ctx.fillStyle = gradient;
            ctx.fill();

            // Label
            ctx.fillStyle = "var(--text-muted, #6b7280)";
            ctx.font = "500 9px Outfit, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(labels[i] || "", x + barW / 2, H - 6);

            barRects.current.push({ x, y, w: barW, h: barH, val, label: labels[i] || "" });
        });
    }, [data, labels, color, height, highlightLast]);

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        for (const bar of barRects.current) {
            if (mx >= bar.x && mx <= bar.x + bar.w && my >= bar.y && my <= bar.y + bar.h + 30) {
                setTooltip({ x: bar.x + bar.w / 2, y: bar.y - 6, val: "$" + fmt(bar.val), label: bar.label });
                return;
            }
        }
        setTooltip(null);
    }, []);

    return (
        <div style={{ position: "relative" }}>
            <canvas
                ref={canvasRef}
                style={{ width: "100%", height, display: "block", cursor: "crosshair" }}
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setTooltip(null)}
            />
            {tooltip && (
                <div style={{
                    position: "absolute",
                    left: tooltip.x,
                    top: tooltip.y,
                    transform: "translate(-50%, -100%)",
                    background: "var(--primary)",
                    color: "#fff",
                    padding: "4px 10px",
                    borderRadius: 8,
                    fontSize: 11,
                    fontWeight: 700,
                    pointerEvents: "none",
                    whiteSpace: "nowrap",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
                    zIndex: 10,
                }}>
                    {tooltip.val}
                </div>
            )}
        </div>
    );
}

// ─── Mini Donut Chart ─────────────────────────────────────────────────────────
function DonutChart({ segments, size = 110 }: { segments: { value: number; color: string; label: string }[]; size?: number }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [hovered, setHovered] = useState<number | null>(null);
    const segmentAngles = useRef<{ start: number; end: number; mid: number }[]>([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        ctx.scale(dpr, dpr);

        const cx = size / 2;
        const cy = size / 2;
        const outerR = size / 2 - 6;
        const innerR = outerR * 0.6;

        ctx.clearRect(0, 0, size, size);

        const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
        let angle = -Math.PI / 2;
        segmentAngles.current = [];

        segments.forEach((seg, i) => {
            const sweep = (seg.value / total) * 2 * Math.PI;
            const isHov = hovered === i;
            const r = isHov ? outerR + 4 : outerR;

            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, r, angle, angle + sweep);
            ctx.closePath();
            ctx.fillStyle = seg.color;
            ctx.fill();

            segmentAngles.current.push({ start: angle, end: angle + sweep, mid: angle + sweep / 2 });
            angle += sweep;
        });

        // Inner hole
        ctx.beginPath();
        ctx.arc(cx, cy, innerR, 0, 2 * Math.PI);
        ctx.fillStyle = "var(--card-bg, #fff)";
        ctx.fill();
    }, [segments, size, hovered]);

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const cx = size / 2, cy = size / 2;
        const dx = mx - cx, dy = my - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const outerR = size / 2 - 6;
        const innerR = outerR * 0.6;
        if (dist > innerR && dist < outerR + 8) {
            let angle = Math.atan2(dy, dx);
            if (angle < -Math.PI / 2) angle += 2 * Math.PI;
            for (let i = 0; i < segmentAngles.current.length; i++) {
                const s = segmentAngles.current[i]!;
                if (angle >= s.start && angle < s.end) { setHovered(i); return; }
            }
        }
        setHovered(null);
    }, [size]);

    const total = segments.reduce((s, seg) => s + seg.value, 0);
    const hovSeg = hovered !== null ? segments[hovered] : null;

    return (
        <div style={{ position: "relative", display: "inline-block" }}>
            <canvas
                ref={canvasRef}
                style={{ width: size, height: size, cursor: "pointer" }}
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setHovered(null)}
            />
            <div style={{
                position: "absolute", inset: 0, display: "flex",
                flexDirection: "column", alignItems: "center", justifyContent: "center",
                pointerEvents: "none",
            }}>
                {hovSeg ? (
                    <>
                        <span style={{ fontSize: 11, fontWeight: 800, color: hovSeg.color }}>{hovSeg.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 900, color: "var(--primary)" }}>
                            {total > 0 ? fmt((hovSeg.value / total) * 100, 0) : 0}%
                        </span>
                    </>
                ) : (
                    <span style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>TOTAL</span>
                )}
            </div>
        </div>
    );
}

// ─── Line Chart ───────────────────────────────────────────────────────────────
function LineChart({
    data,
    labels,
    color = "#ff8811",
    height = 110,
}: {
    data: number[];
    labels: string[];
    color?: string;
    height?: number;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [tooltip, setTooltip] = useState<{ x: number; y: number; val: string; label: string } | null>(null);
    const pointsRef = useRef<{ x: number; y: number; val: number; label: string }[]>([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        const W = rect.width;
        const H = height;
        const pad = { top: 16, bottom: 28, left: 10, right: 10 };
        const chartW = W - pad.left - pad.right;
        const chartH = H - pad.top - pad.bottom;

        ctx.clearRect(0, 0, W, H);

        const max = Math.max(...data, 1);
        const pts = data.map((val, i) => ({
            x: pad.left + (i / (data.length - 1 || 1)) * chartW,
            y: pad.top + chartH - (val / max) * chartH,
            val,
            label: labels[i] || "",
        }));
        pointsRef.current = pts;

        // Fill gradient under the line
        const grad = ctx.createLinearGradient(0, pad.top, 0, H - pad.bottom);
        grad.addColorStop(0, color + "44");
        grad.addColorStop(1, color + "00");

        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.lineTo(pts[pts.length - 1]!.x, H - pad.bottom);
        ctx.lineTo(pts[0]!.x, H - pad.bottom);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Line
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = "round";
        ctx.stroke();

        // Dots
        pts.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = "var(--card-bg, #fff)";
            ctx.lineWidth = 2;
            ctx.stroke();
        });

        // Labels
        pts.forEach(p => {
            ctx.fillStyle = "var(--text-muted, #6b7280)";
            ctx.font = "500 9px Outfit, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(p.label, p.x, H - 6);
        });
    }, [data, labels, color, height]);

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        for (const pt of pointsRef.current) {
            if (Math.abs(mx - pt.x) < 20) {
                setTooltip({ x: pt.x, y: pt.y, val: "$" + fmt(pt.val), label: pt.label });
                return;
            }
        }
        setTooltip(null);
    }, []);

    return (
        <div style={{ position: "relative" }}>
            <canvas
                ref={canvasRef}
                style={{ width: "100%", height, display: "block", cursor: "crosshair" }}
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setTooltip(null)}
            />
            {tooltip && (
                <div style={{
                    position: "absolute", left: tooltip.x, top: tooltip.y - 32,
                    transform: "translateX(-50%)",
                    background: "var(--primary)", color: "#fff",
                    padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 700,
                    pointerEvents: "none", whiteSpace: "nowrap", zIndex: 10,
                    boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
                }}>
                    {tooltip.val}
                </div>
            )}
        </div>
    );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({
    label, value, sub, trend, color = "var(--accent)", icon
}: {
    label: string; value: string; sub?: string; trend?: number; color?: string; icon: string;
}) {
    const trendPositive = trend !== undefined && trend >= 0;
    return (
        <div style={{
            background: "var(--card-bg)",
            border: "1px solid var(--glass-border)",
            borderRadius: 20,
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: 6,
            boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
            position: "relative",
            overflow: "hidden",
        }}>
            <div style={{
                position: "absolute", top: -10, right: -10, fontSize: 52, opacity: 0.06,
                userSelect: "none", lineHeight: 1,
            }}>{icon}</div>
            <span style={{ fontSize: 9, fontWeight: 800, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</span>
            <span style={{ fontSize: 22, fontWeight: 900, color, letterSpacing: "-0.5px", lineHeight: 1.1 }}>{value}</span>
            {(sub || trend !== undefined) && (
                <span style={{ fontSize: 10, fontWeight: 600, color: trend !== undefined ? (trendPositive ? "#10b981" : "#ef4444") : "var(--text-muted)" }}>
                    {trend !== undefined && (trendPositive ? "▲ " : "▼ ")}{trend !== undefined ? Math.abs(trend).toFixed(1) + "% vs mes anterior" : sub}
                </span>
            )}
        </div>
    );
}

// ─── Progress Row ──────────────────────────────────────────────────────────────
function ProgressRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
    const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
    return (
        <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-main)" }}>{label}</span>
                <span style={{ fontSize: 12, fontWeight: 800, color }}>${fmt(value)}</span>
            </div>
            <div style={{ height: 6, background: "var(--slate-100)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{
                    width: pct + "%", height: "100%",
                    background: color, borderRadius: 99,
                    transition: "width 0.8s cubic-bezier(0.2,0.8,0.2,1)",
                }} />
            </div>
        </div>
    );
}

// ─── Section Header ───────────────────────────────────────────────────────────
function SectionHeader({ title, sub }: { title: string; sub?: string }) {
    return (
        <div style={{ marginBottom: 12, marginTop: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: "var(--primary)", margin: 0 }}>{title}</h3>
            {sub && <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "2px 0 0" }}>{sub}</p>}
        </div>
    );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export function MetricsPage({ sales, payments = [], clients = [], rates, mode = "usd", onBack }: MetricsPageProps) {
    const [activeTab, setActiveTab] = useState<MetricsTab>("overview");

    // ── Core computed data ──────────────────────────────────────────────────────
    const computed = useMemo(() => {
        const now = new Date();
        const activeSales = sales.filter(s => s.status === "active");
        const completedSales = sales.filter(s => s.status === "completed");
        const defaultedSales = sales.filter(s => s.status === "defaulted");

        const totalFinanced = sales.reduce((a, s) => a + s.financedAmount, 0);
        const totalRemaining = activeSales.reduce((a, s) => a + s.remainingBalance, 0);
        const totalDownPayments = sales.reduce((a, s) => a + s.downPayment, 0);

        const paidPayments = payments.filter((p: any) => p.isPaid);
        const overduePayments = payments.filter((p: any) => !p.isPaid && p.daysLate > 0);
        const pendingPayments = payments.filter((p: any) => !p.isPaid && p.daysLate <= 0);

        const totalCollected = paidPayments.reduce((a: number, p: any) => a + p.amount, 0) + totalDownPayments;
        const overdueAmount = overduePayments.reduce((a: number, p: any) => a + p.amount, 0);

        const collectionRate = totalFinanced > 0 ? ((totalFinanced - totalRemaining) / totalFinanced) * 100 : 0;
        const overdueRate = payments.length > 0 ? (overduePayments.length / payments.length) * 100 : 0;
        const completionRate = sales.length > 0 ? (completedSales.length / sales.length) * 100 : 0;
        const avgInstallmentAmount = activeSales.length > 0
            ? activeSales.reduce((a, s) => a + s.installmentAmount, 0) / activeSales.length
            : 0;

        // Monthly collected (from paidPayments)
        const months6 = getLast6Months();
        const paidByMonth = groupByMonth(
            paidPayments.map((p: any) => ({ date: p.paidDate || p.dueDate, amount: p.amount }))
        );
        const salesByMonth = groupByMonth(
            sales.map(s => ({ date: s.createdAt, amount: s.totalAmount }))
        );
        const monthlyCollected = months6.map(m => paidByMonth[m] || 0);
        const monthlySales = months6.map(m => salesByMonth[m] || 0);
        const monthLabels = months6.map(m => {
            const [y, mo] = m.split("-");
            const d = new Date(Number(y), Number(mo) - 1, 1);
            return d.toLocaleDateString("es-VE", { month: "short" }).slice(0, 3);
        });

        // Month-over-month change
        const thisMonth = monthlyCollected[5] || 0;
        const lastMonth = monthlyCollected[4] || 0;
        const momChange = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : 0;

        // Portfolio by product category (from sales)
        const categoryMap: Record<string, number> = {};
        sales.forEach(s => {
            const cat = (s.product as any)?.category || "otros";
            categoryMap[cat] = (categoryMap[cat] || 0) + s.totalAmount;
        });

        // Client risk distribution
        const onTimeClients = clients.filter(c => c.status === "on-time").length;
        const warningClients = clients.filter(c => c.status === "warning").length;
        const lateClients = clients.filter(c => c.status === "late").length;
        const completedClients = clients.filter(c => c.status === "completed").length;

        // Upcoming 30-day projected income
        const projected30 = pendingPayments
            .filter((p: any) => {
                const due = new Date(p.dueDate);
                const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
                return diff >= 0 && diff <= 30;
            })
            .reduce((a: number, p: any) => a + p.amount, 0);

        // Avg days late
        const avgDaysLate = overduePayments.length > 0
            ? overduePayments.reduce((a: number, p: any) => a + (p.daysLate || 0), 0) / overduePayments.length
            : 0;

        // Top debtors
        const debtByClient: Record<string, { name: string; amount: number; days: number }> = {};
        overduePayments.forEach((p: any) => {
            const id = p.clientId;
            if (!debtByClient[id]) {
                debtByClient[id] = {
                    name: `${p.client?.firstName || ""} ${p.client?.lastName || ""}`.trim(),
                    amount: 0,
                    days: 0,
                };
            }
            debtByClient[id].amount += p.amount;
            debtByClient[id].days = Math.max(debtByClient[id].days, p.daysLate);
        });
        const topDebtors = Object.values(debtByClient).sort((a, b) => b.amount - a.amount).slice(0, 5);

        // Payment method breakdown
        const methodMap: Record<string, number> = {};
        paidPayments.forEach((p: any) => {
            const m = p.method || "efectivo";
            methodMap[m] = (methodMap[m] || 0) + p.amount;
        });

        return {
            activeSales, completedSales, defaultedSales,
            totalFinanced, totalRemaining, totalDownPayments, totalCollected,
            overdueAmount, overduePayments, pendingPayments, paidPayments,
            collectionRate, overdueRate, completionRate,
            avgInstallmentAmount, monthlyCollected, monthlySales, monthLabels,
            momChange, thisMonth, categoryMap, projected30,
            onTimeClients, warningClients, lateClients, completedClients,
            avgDaysLate, topDebtors, methodMap,
        };
    }, [sales, payments, clients]);

    const tabs: { id: MetricsTab; label: string; icon: string }[] = [
        { id: "overview", label: "Resumen", icon: "📊" },
        { id: "cashflow", label: "Flujo", icon: "💰" },
        { id: "portfolio", label: "Portafolio", icon: "📦" },
        { id: "risk", label: "Riesgo", icon: "⚠️" },
    ];

    const PORTFOLIO_COLORS = ["#ff8811", "#392f5a", "#9dd9d2", "#f4d06f", "#10b981"] as const;
    const donutPortfolio = Object.entries(computed.categoryMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([key, val], i) => ({
            value: val,
            label: key.charAt(0).toUpperCase() + key.slice(1),
            color: PORTFOLIO_COLORS[i % 5] as string,
        }));

    const donutRisk = [
        { value: computed.onTimeClients, label: "Al día", color: "#10b981" },
        { value: computed.warningClients, label: "Alerta", color: "#f59e0b" },
        { value: computed.lateClients, label: "Mora", color: "#ef4444" },
        { value: computed.completedClients, label: "Completado", color: "#6366f1" },
    ];

    return (
        <div className="fade-in" style={{ paddingBottom: 32 }}>
            {/* ── Header ── */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <button onClick={onBack} className="icon-btn">
                    <IconChevronLeft />
                </button>
                <div>
                    <h2 style={{ fontSize: 18, fontWeight: 900, color: "var(--primary)", margin: 0, letterSpacing: "-0.3px" }}>
                        Métricas de Negocio
                    </h2>
                    <p style={{ fontSize: 10, color: "var(--text-muted)", margin: 0, fontWeight: 600 }}>
                        PANEL DE CONTROL AVANZADO
                    </p>
                </div>
            </div>

            {/* ── Tab Selector ─────────────────────────────────────────────── */}
            <div style={{
                display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
                gap: 6, marginBottom: 20,
                background: "var(--slate-100)", borderRadius: 16, padding: 4,
            }}>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                            padding: "8px 4px",
                            borderRadius: 12,
                            border: "none",
                            background: activeTab === tab.id ? "var(--card-bg)" : "transparent",
                            color: activeTab === tab.id ? "var(--primary)" : "var(--text-muted)",
                            fontWeight: 800,
                            fontSize: 10,
                            cursor: "pointer",
                            boxShadow: activeTab === tab.id ? "0 2px 8px rgba(0,0,0,0.06)" : "none",
                            transition: "all 0.2s",
                            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                        }}
                    >
                        <span style={{ fontSize: 16 }}>{tab.icon}</span>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ═══════════════════════════════════════════════════════════════
                TAB: OVERVIEW
            ═══════════════════════════════════════════════════════════════ */}
            {activeTab === "overview" && (
                <div className="fade-in">
                    {/* Hero stat */}
                    <div style={{
                        background: "linear-gradient(135deg, var(--primary) 0%, #4a3d75 100%)",
                        borderRadius: 24, padding: "20px 20px 16px",
                        color: "#fff", marginBottom: 16, position: "relative", overflow: "hidden",
                    }}>
                        <div style={{
                            position: "absolute", top: -30, right: -30,
                            width: 160, height: 160, borderRadius: "50%",
                            background: "var(--accent)", opacity: 0.15, filter: "blur(40px)",
                        }} />
                        <p style={{ fontSize: 10, fontWeight: 700, opacity: 0.7, textTransform: "uppercase", letterSpacing: "1px", margin: "0 0 4px" }}>
                            DINERO EN CALLE (ACTIVO)
                        </p>
                        <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: "-1px" }}>
                            ${fmt(computed.totalRemaining)}
                        </div>
                        <div style={{ display: "flex", gap: 20, marginTop: 14 }}>
                            <div>
                                <div style={{ fontSize: 14, fontWeight: 900 }}>${fmt(computed.totalCollected)}</div>
                                <div style={{ fontSize: 9, opacity: 0.6, fontWeight: 700, textTransform: "uppercase" }}>Ya Cobrado</div>
                            </div>
                            <div style={{ width: 1, background: "rgba(255,255,255,0.15)" }} />
                            <div>
                                <div style={{ fontSize: 14, fontWeight: 900 }}>{computed.activeSales.length}</div>
                                <div style={{ fontSize: 9, opacity: 0.6, fontWeight: 700, textTransform: "uppercase" }}>Ventas Activas</div>
                            </div>
                            <div style={{ width: 1, background: "rgba(255,255,255,0.15)" }} />
                            <div>
                                <div style={{ fontSize: 14, fontWeight: 900 }}>{fmt(computed.collectionRate, 0)}%</div>
                                <div style={{ fontSize: 9, opacity: 0.6, fontWeight: 700, textTransform: "uppercase" }}>Tasa Cobro</div>
                            </div>
                        </div>
                    </div>

                    {/* KPI Grid */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                        <KpiCard
                            label="Proyección 30 días"
                            value={"$" + fmt(computed.projected30)}
                            sub="Cuotas por vencer"
                            icon="📅"
                            color="var(--accent)"
                        />
                        <KpiCard
                            label="Cuota Promedio"
                            value={"$" + fmt(computed.avgInstallmentAmount)}
                            sub="Por venta activa"
                            icon="💳"
                            color="#6366f1"
                        />
                        <KpiCard
                            label="Mora Acumulada"
                            value={"$" + fmt(computed.overdueAmount)}
                            sub={`${computed.overduePayments.length} cuotas vencidas`}
                            icon="⚠️"
                            color="#ef4444"
                        />
                        <KpiCard
                            label="Tasa de Mora"
                            value={fmt(computed.overdueRate, 1) + "%"}
                            sub="Del total de cuotas"
                            icon="📉"
                            color={computed.overdueRate > 20 ? "#ef4444" : "#f59e0b"}
                        />
                    </div>

                    {/* Cobros por mes */}
                    <SectionHeader title="Cobros Últimos 6 Meses" sub="Cuotas pagadas por mes" />
                    <div style={{
                        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
                        borderRadius: 20, padding: "16px 14px 8px",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
                    }}>
                        <BarChart data={computed.monthlyCollected} labels={computed.monthLabels} height={120} />
                        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 8 }}>
                            <span style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 600 }}>
                                Este mes: <strong style={{ color: "var(--accent)" }}>${fmt(computed.thisMonth)}</strong>
                            </span>
                            <span style={{
                                fontSize: 10, fontWeight: 800,
                                color: computed.momChange >= 0 ? "#10b981" : "#ef4444",
                            }}>
                                {fmtPct(computed.momChange)} vs mes ant.
                            </span>
                        </div>
                    </div>

                    {/* Stats de cartera */}
                    <SectionHeader title="Estado del Portafolio" />
                    <div style={{
                        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
                        borderRadius: 20, padding: 16,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
                    }}>
                        <ProgressRow label="Total Financiado" value={computed.totalFinanced} max={computed.totalFinanced} color="#392f5a" />
                        <ProgressRow label="Ya Cobrado" value={computed.totalCollected - computed.totalDownPayments} max={computed.totalFinanced} color="#10b981" />
                        <ProgressRow label="Saldo Pendiente" value={computed.totalRemaining} max={computed.totalFinanced} color="var(--accent)" />
                        <ProgressRow label="Moras" value={computed.overdueAmount} max={computed.totalFinanced} color="#ef4444" />
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════════════════════════════════
                TAB: CASH FLOW
            ═══════════════════════════════════════════════════════════════ */}
            {activeTab === "cashflow" && (
                <div className="fade-in">
                    <SectionHeader title="Ventas Generadas por Mes" sub="Monto total de ventas registradas" />
                    <div style={{
                        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
                        borderRadius: 20, padding: "16px 14px 8px",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)", marginBottom: 16,
                    }}>
                        <BarChart data={computed.monthlySales} labels={computed.monthLabels} color="#6366f1" height={120} />
                    </div>

                    <SectionHeader title="Tendencia de Cobros" sub="Cuotas pagadas acumuladas" />
                    <div style={{
                        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
                        borderRadius: 20, padding: "16px 14px 8px",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)", marginBottom: 16,
                    }}>
                        <LineChart data={computed.monthlyCollected} labels={computed.monthLabels} color="#10b981" height={110} />
                    </div>

                    {/* Método de pago breakdown */}
                    <SectionHeader title="Métodos de Pago" sub="Distribución de cobros realizados" />
                    <div style={{
                        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
                        borderRadius: 20, padding: 16,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)", marginBottom: 16,
                    }}>
                        {Object.entries(computed.methodMap).length === 0 ? (
                            <p style={{ textAlign: "center", fontSize: 12, color: "var(--text-muted)", padding: "12px 0" }}>
                                Sin datos aún
                            </p>
                        ) : (
                            Object.entries(computed.methodMap)
                                .sort((a, b) => b[1] - a[1])
                                .map(([method, amount]) => {
                                    const totalPaid = computed.paidPayments.reduce((a: number, p: any) => a + p.amount, 0);
                                    const colors: Record<string, string> = {
                                        efectivo: "#10b981",
                                        transferencia: "#6366f1",
                                        tarjeta: "var(--accent)",
                                        otro: "#94a3b8",
                                    };
                                    return (
                                        <ProgressRow
                                            key={method}
                                            label={method.charAt(0).toUpperCase() + method.slice(1)}
                                            value={amount}
                                            max={totalPaid}
                                            color={colors[method] || "#94a3b8"}
                                        />
                                    );
                                })
                        )}
                    </div>

                    {/* Proyección próximas cuotas */}
                    <SectionHeader title="Proyección Próximos 30 Días" />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <div style={{
                            background: "linear-gradient(135deg, #10b98122, #10b98108)",
                            border: "1px solid #10b98133", borderRadius: 18, padding: 16,
                        }}>
                            <div style={{ fontSize: 9, fontWeight: 800, color: "#10b981", textTransform: "uppercase", marginBottom: 4 }}>Por Cobrar</div>
                            <div style={{ fontSize: 22, fontWeight: 900, color: "#10b981" }}>${fmt(computed.projected30)}</div>
                            <div style={{ fontSize: 10, color: "var(--text-muted)" }}>{computed.pendingPayments.length} cuotas</div>
                        </div>
                        <div style={{
                            background: "linear-gradient(135deg, #ef444422, #ef444408)",
                            border: "1px solid #ef444433", borderRadius: 18, padding: 16,
                        }}>
                            <div style={{ fontSize: 9, fontWeight: 800, color: "#ef4444", textTransform: "uppercase", marginBottom: 4 }}>Vencidas</div>
                            <div style={{ fontSize: 22, fontWeight: 900, color: "#ef4444" }}>${fmt(computed.overdueAmount)}</div>
                            <div style={{ fontSize: 10, color: "var(--text-muted)" }}>{computed.overduePayments.length} cuotas</div>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════════════════════════════════
                TAB: PORTFOLIO
            ═══════════════════════════════════════════════════════════════ */}
            {activeTab === "portfolio" && (
                <div className="fade-in">
                    {/* Summary row */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
                        {[
                            { label: "Total Ventas", value: sales.length, icon: "🧾" },
                            { label: "Activas", value: computed.activeSales.length, icon: "✅" },
                            { label: "Cerradas", value: computed.completedSales.length, icon: "🏁" },
                        ].map(item => (
                            <div key={item.label} style={{
                                background: "var(--card-bg)", border: "1px solid var(--glass-border)",
                                borderRadius: 18, padding: "14px 10px", textAlign: "center",
                                boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
                            }}>
                                <div style={{ fontSize: 20 }}>{item.icon}</div>
                                <div style={{ fontSize: 22, fontWeight: 900, color: "var(--primary)" }}>{item.value}</div>
                                <div style={{ fontSize: 9, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>{item.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Donut por categoría */}
                    <SectionHeader title="Distribución por Categoría" sub="Volumen de ventas por tipo de producto" />
                    <div style={{
                        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
                        borderRadius: 20, padding: 16,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)", marginBottom: 16,
                    }}>
                        {donutPortfolio.length === 0 ? (
                            <p style={{ textAlign: "center", fontSize: 12, color: "var(--text-muted)", padding: "12px 0" }}>Sin ventas aún</p>
                        ) : (
                            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                <DonutChart segments={donutPortfolio} size={110} />
                                <div style={{ flex: 1 }}>
                                    {donutPortfolio.map(seg => {
                                        const total = donutPortfolio.reduce((a, s) => a + s.value, 0);
                                        return (
                                            <div key={seg.label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                                                <div style={{ width: 8, height: 8, borderRadius: "50%", background: seg.color, flexShrink: 0 }} />
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-main)" }}>{seg.label}</div>
                                                    <div style={{ height: 4, background: "var(--slate-100)", borderRadius: 99, marginTop: 2 }}>
                                                        <div style={{ width: (total > 0 ? seg.value / total * 100 : 0) + "%", height: "100%", background: seg.color, borderRadius: 99 }} />
                                                    </div>
                                                </div>
                                                <span style={{ fontSize: 10, fontWeight: 800, color: seg.color }}>${fmt(seg.value, 0)}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Tasa de completado por frecuencia */}
                    <SectionHeader title="Ventas por Estado" />
                    <div style={{
                        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
                        borderRadius: 20, padding: 16,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
                    }}>
                        {[
                            { label: "Activas", count: computed.activeSales.length, color: "var(--accent)" },
                            { label: "Completadas", count: computed.completedSales.length, color: "#10b981" },
                            { label: "En Mora", count: computed.defaultedSales.length, color: "#ef4444" },
                        ].map(item => (
                            <ProgressRow
                                key={item.label}
                                label={item.label}
                                value={item.count}
                                max={sales.length || 1}
                                color={item.color}
                            />
                        ))}
                        <div style={{ textAlign: "center", paddingTop: 8 }}>
                            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                                Tasa de cierre exitoso: <strong style={{ color: "#10b981" }}>{fmt(computed.completionRate, 1)}%</strong>
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════════════════════════════════
                TAB: RISK
            ═══════════════════════════════════════════════════════════════ */}
            {activeTab === "risk" && (
                <div className="fade-in">
                    {/* Risk score */}
                    <div style={{
                        background: computed.overdueRate > 30
                            ? "linear-gradient(135deg, #ef444422, #ef444408)"
                            : computed.overdueRate > 15
                                ? "linear-gradient(135deg, #f59e0b22, #f59e0b08)"
                                : "linear-gradient(135deg, #10b98122, #10b98108)",
                        border: `1px solid ${computed.overdueRate > 30 ? "#ef444444" : computed.overdueRate > 15 ? "#f59e0b44" : "#10b98144"}`,
                        borderRadius: 24, padding: "18px 20px", marginBottom: 16,
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ fontSize: 36 }}>
                                {computed.overdueRate > 30 ? "🔴" : computed.overdueRate > 15 ? "🟡" : "🟢"}
                            </div>
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 900, color: "var(--primary)" }}>
                                    Nivel de Riesgo: {computed.overdueRate > 30 ? "ALTO" : computed.overdueRate > 15 ? "MEDIO" : "BAJO"}
                                </div>
                                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                                    {fmt(computed.overdueRate, 1)}% de cuotas en mora · Promedio {fmt(computed.avgDaysLate, 0)} días de retraso
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Donut clientes */}
                    <SectionHeader title="Salud de Clientes" sub="Distribución por estado de pago" />
                    <div style={{
                        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
                        borderRadius: 20, padding: 16,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)", marginBottom: 16,
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                            <DonutChart segments={donutRisk.filter(s => s.value > 0)} size={100} />
                            <div style={{ flex: 1 }}>
                                {donutRisk.map(seg => (
                                    <div key={seg.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: seg.color }} />
                                            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-main)" }}>{seg.label}</span>
                                        </div>
                                        <span style={{ fontSize: 13, fontWeight: 900, color: seg.color }}>{seg.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* KPIs de riesgo */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                        <KpiCard label="Monto en Mora" value={"$" + fmt(computed.overdueAmount)} icon="🚨" color="#ef4444" />
                        <KpiCard label="Cuotas Vencidas" value={String(computed.overduePayments.length)} icon="📆" color="#f59e0b" />
                        <KpiCard label="Días Prom. Retraso" value={fmt(computed.avgDaysLate, 0) + "d"} icon="⏳" color="#6366f1" />
                        <KpiCard label="Tasa de Mora" value={fmt(computed.overdueRate, 1) + "%"} icon="📉" color={computed.overdueRate > 20 ? "#ef4444" : "#f59e0b"} />
                    </div>

                    {/* Top Deudores */}
                    <SectionHeader title="Principales Deudores" sub="Clientes con más mora acumulada" />
                    <div style={{
                        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
                        borderRadius: 20, padding: 16,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
                    }}>
                        {computed.topDebtors.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "16px 0" }}>
                                <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
                                <p style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}>
                                    ¡Sin clientes en mora!
                                </p>
                            </div>
                        ) : (
                            computed.topDebtors.map((debtor, i) => (
                                <div key={i} style={{
                                    display: "flex", alignItems: "center", gap: 12,
                                    paddingBottom: 12, marginBottom: 12,
                                    borderBottom: i < computed.topDebtors.length - 1 ? "1px solid var(--glass-border)" : "none",
                                }}>
                                    <div style={{
                                        width: 36, height: 36, borderRadius: 12,
                                        background: i === 0 ? "#ef444422" : "var(--slate-100)",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                        fontSize: 14, fontWeight: 800,
                                        color: i === 0 ? "#ef4444" : "var(--primary)",
                                        flexShrink: 0,
                                    }}>
                                        {debtor.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                            {debtor.name || "Sin nombre"}
                                        </div>
                                        <div style={{ fontSize: 10, color: "var(--text-muted)" }}>
                                            {debtor.days} días de retraso
                                        </div>
                                    </div>
                                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                                        <div style={{ fontSize: 14, fontWeight: 900, color: "#ef4444" }}>
                                            ${fmt(debtor.amount)}
                                        </div>
                                        {i === 0 && (
                                            <div style={{ fontSize: 9, fontWeight: 800, color: "#ef4444", background: "#fee2e2", padding: "1px 6px", borderRadius: 4 }}>
                                                MAYOR RIESGO
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
