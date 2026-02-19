/* ============================================
   RUCHEA - Exchange Rate Service (Venezuela)
   
   Servicio para obtener las tasas de cambio de 
   dolarapi.com (BCV y Paralelo).
   ============================================ */

import type { ExchangeRates, DolarApiRate } from "@/app/types";

const DOLAR_API_URL = "https://ve.dolarapi.com/v1/dolares";

/**
 * Obtiene las tasas de cambio actuales desde dolarapi.com
 */
export async function fetchExchangeRates(): Promise<ExchangeRates> {
    try {
        const response = await fetch(DOLAR_API_URL, {
            next: { revalidate: 3600 } // Revalidar cada hora si se usa en Server Components
        });

        if (!response.ok) throw new Error("Error fetching exchange rates");

        const data: DolarApiRate[] = await response.json();

        const bcv = data.find(r => r.fuente === "oficial")?.promedio || 1;
        const paralelo = data.find(r => r.fuente === "paralelo")?.promedio || 1;
        const lastUpdate = data[0]?.fechaActualizacion || new Date().toISOString();

        return {
            bcv,
            paralelo,
            lastUpdate
        };
    } catch (error) {
        console.error("Failed to fetch exchange rates:", error);
        // Fallback manual en caso de error (valores aproximados)
        return {
            bcv: 36.5,
            paralelo: 42.0,
            lastUpdate: new Date().toISOString()
        };
    }
}
