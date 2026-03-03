import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'RUCHEA - Gestión de Cuotas',
        short_name: 'RUCHEA',
        description: 'Administra tus ventas por cuotas de manera fácil y eficiente.',
        start_url: '/',
        display: 'standalone',
        background_color: '#fffcf7',
        theme_color: '#392f5a',
        icons: [
            {
                src: '/icon-192.png',
                sizes: '192x192',
                type: 'image/png',
            },
            {
                src: '/icon-512.png',
                sizes: '512x512',
                type: 'image/png',
            },
            {
                src: '/apple-icon.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
            },
        ],
    }
}
