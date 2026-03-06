"use client";

import React from "react";
import { IconPackage, IconUsers, IconBarChart, IconTrendingUp } from "@/components/Icons";

interface MainPageProps {
    onLoginClick: () => void;
    isDarkMode: boolean;
    toggleDarkMode: () => void;
    onWatchSaleClick: () => void;
}

export const MainPage = ({ onLoginClick, isDarkMode, toggleDarkMode, onWatchSaleClick }: MainPageProps) => {
    return (
        <div className="login-container" style={{ padding: 0, justifyContent: 'flex-start' }}>
            {/* Scrollable Content Area */}
            <div style={{
                flex: 1,
                width: '100%',
                overflowY: 'auto',
                padding: '60px 24px 200px 24px', // Extra padding at bottom for the fixed bar
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                scrollbarWidth: 'none', // Hide scrollbar for Firefox
                msOverflowStyle: 'none'  // Hide scrollbar for IE/Edge
            }}>
                <style>{`
                    div::-webkit-scrollbar { display: none; } /* Hide scrollbar for Chrome/Safari */
                `}</style>

                {/* Hero Section */}
                <div className="fade-in" style={{ width: "100%", maxWidth: "400px" }}>
                    <div className="login-logo" style={{ transform: "scale(1.2)", marginBottom: "48px" }}>R</div>
                    <h1
                        className="header-title"
                        style={{
                            fontSize: "42px",
                            marginBottom: "16px",
                            display: "block",
                            textAlign: "center",
                            fontWeight: 900,
                            letterSpacing: "-2px",
                            background: "linear-gradient(135deg, var(--primary) 0%, #6366f1 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent"
                        }}
                    >
                        RUCHEA
                    </h1>
                    <p
                        style={{
                            color: "var(--text-muted)",
                            fontSize: "17px",
                            lineHeight: "1.5",
                            marginBottom: "48px",
                            textAlign: "center",
                            padding: "0 30px",
                            fontWeight: 500
                        }}
                    >
                        Gestiona tus compras, cuotas y gastos desde la palma de tu mano con el sistema RUCHEA.
                    </p>

                    {/* Feature Placeholders */}
                    <div className="action-grid" style={{ padding: "0", marginBottom: "32px", gridTemplateColumns: "repeat(2, 1fr)" }}>
                        <div className="action-item" style={{ animationDelay: "0.1s" }}>
                            <div className="action-icon icon-blue">
                                <IconPackage size={24} />
                            </div>
                            <span className="action-label">Inventario</span>
                            <div style={{ height: "4px", width: "100%", background: "var(--slate-100)", borderRadius: "2px", overflow: "hidden", marginTop: "4px" }}>
                                <div style={{ height: "100%", width: "70%", background: "#0284c7" }}></div>
                            </div>
                        </div>

                        <div className="action-item" style={{ animationDelay: "0.2s" }}>
                            <div className="action-icon icon-emerald">
                                <IconUsers size={24} />
                            </div>
                            <span className="action-label">Clientes</span>
                            <div style={{ height: "4px", width: "100%", background: "var(--slate-100)", borderRadius: "2px", overflow: "hidden", marginTop: "4px" }}>
                                <div style={{ height: "100%", width: "45%", background: "#059669" }}></div>
                            </div>
                        </div>

                        <div className="action-item" style={{ animationDelay: "0.3s" }}>
                            <div className="action-icon icon-orange">
                                <IconBarChart size={24} />
                            </div>
                            <span className="action-label">Ventas</span>
                            <div style={{ height: "4px", width: "100%", background: "var(--slate-100)", borderRadius: "2px", overflow: "hidden", marginTop: "4px" }}>
                                <div style={{ height: "100%", width: "85%", background: "#ea580c" }}></div>
                            </div>
                        </div>

                        <div className="action-item" style={{ animationDelay: "0.4s" }}>
                            <div className="action-icon icon-amber">
                                <IconTrendingUp size={24} />
                            </div>
                            <span className="action-label">Métricas</span>
                            <div style={{ height: "4px", width: "100%", background: "var(--slate-100)", borderRadius: "2px", overflow: "hidden", marginTop: "4px" }}>
                                <div style={{ height: "100%", width: "60%", background: "#d97706" }}></div>
                            </div>
                        </div>

                    </div>
                    <div className="card" style={{ justifyContent: 'space-between', cursor: 'pointer', marginBottom: '32px' }} onClick={toggleDarkMode}>
                        <span style={{ fontWeight: 600 }}>Modo Oscuro</span>
                        <div style={{ width: 44, height: 24, borderRadius: 12, background: isDarkMode ? 'var(--accent)' : 'var(--slate-200)', position: 'relative', transition: 'background 0.3s' }}>
                            <div style={{ width: 18, height: 18, borderRadius: 9, background: 'var(--white)', position: 'absolute', top: 3, left: isDarkMode ? 23 : 3, boxShadow: '0 2px 4px rgba(0,0,0,0.2)', transition: 'left 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)' }} />
                        </div>
                    </div>
                    <p style={{ color: "var(--text-muted)", fontSize: "12px", textAlign: "center", marginTop: "16px" }}>
                        Desarrollado por OmegaxoTeam
                    </p>
                </div>
            </div>

            {/* Bottom Fixed Action Bar */}
            <div
                style={{
                    position: "absolute",
                    bottom: "0",
                    left: "0",
                    right: "0",
                    background: "var(--glass-bg)",
                    backdropFilter: "blur(25px)",
                    padding: "20px 24px 80px",
                    borderTop: "1px solid var(--glass-border)",
                    display: "flex",
                    justifyContent: "center",
                    zIndex: 10,
                    boxShadow: "0 -10px 30px rgba(0,0,0,0.05)"
                }}
            >
                <button
                    onClick={onLoginClick}
                    className="num-btn num-btn--action"
                    style={{
                        width: "100%",
                        maxWidth: "400px",
                        height: "60px",
                        fontSize: "18px",
                        borderRadius: "20px",
                        boxShadow: "0 15px 30px rgba(255, 136, 17, 0.3)"
                    }}
                >
                    Iniciar Sesión
                </button>
                <button
                    onClick={onWatchSaleClick}
                    className="btn"
                    style={{
                        position: "absolute",
                        bottom: "15px",
                        left: "0",
                        right: "0",
                        fontSize: "10px",
                        justifyContent: "center",
                        color: "#747474ff"
                    }}>Revisar Ventas
                </button>
            </div>
        </div>
    );
};