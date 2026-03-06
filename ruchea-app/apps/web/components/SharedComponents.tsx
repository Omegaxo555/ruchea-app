"use client";

import React from "react";
import { formatCurrency, formatBolivares } from "@/app/lib/constants";
import { ExchangeRates, CurrencyDisplayMode } from "@/app/types";

export const SegmentedProgressBar = ({ segments }: { segments: ('paid' | 'late' | 'pending')[] }) => {
    const getColor = (status: 'paid' | 'late' | 'pending') => {
        if (status === 'paid') return 'var(--mint)';
        if (status === 'late') return 'var(--gold)';
        return 'var(--slate-200)';
    };

    return (
        <div style={{ display: 'flex', gap: 3, height: 6, width: '100%', marginTop: 8 }}>
            {segments.map((status, i) => (
                <div key={i} style={{
                    flex: 1,
                    background: getColor(status),
                    borderRadius: 1.5,
                    opacity: status === 'paid' ? 1 : 0.8,
                    boxShadow: status === 'pending' ? 'none' : 'inset 0 0 0 1px rgba(0,0,0,0.05)'
                }} />
            ))}
        </div>
    );
};

export const generateSegments = (total: number, paid: number, lateCount: number = 0) => {
    const segments: ('paid' | 'late' | 'pending')[] = [];

    for (let i = 0; i < total; i++) {
        if (i < paid) segments.push('paid');
        else if (i < (paid + lateCount)) segments.push('late');
        else segments.push('pending');
    }
    return segments;
};

export const CurrencyValue = ({ amount, rates, mode }: { amount: number, rates: ExchangeRates | null, mode: CurrencyDisplayMode }) => {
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
