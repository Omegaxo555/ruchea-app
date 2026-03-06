"use client";

import React from "react";
import { IconChevronLeft, IconAlertCircle } from "../../Icons";

export function NotificationView({ notifications, onBack }: { notifications: any[], onBack: () => void }) {
    return (
        <div className="fade-in">
            <div style={{ display: "flex", alignItems: "center", marginBottom: 24, gap: 12 }}>
                <button onClick={onBack} className="icon-btn">
                    <IconChevronLeft />
                </button>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--primary)", margin: 0 }}>Notificaciones</h2>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {notifications.map((not, i) => (
                    <div key={not.id} className="card">
                        <div className="card-avatar" style={{ background: 'var(--danger)', color: 'white' }}>
                            <IconAlertCircle />
                        </div>
                        <div className="card-body">
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                <span className="card-subtitle" style={{ fontSize: 9, textTransform: 'uppercase', fontWeight: 800 }}>
                                    Cobranza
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
                {notifications.length === 0 && (
                    <div className="card" style={{ opacity: 0.5, justifyContent: 'center' }}>No hay notificaciones pendientes.</div>
                )}
            </div>
        </div>
    );
}
