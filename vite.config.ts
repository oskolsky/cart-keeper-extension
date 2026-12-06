import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        tsconfigPaths: true,
    },
    build: {
        rollupOptions: {
            input: {
                popup: 'index.html',
                'how-it-works': 'pages/how-it-works.html',
                'privacy-policy': 'pages/privacy-policy.html',
                content: 'src/content/content-script.ts',
                background: 'src/background/service-worker.ts',
            },
            output: {
                // The manifest references these entries by fixed names.
                entryFileNames: '[name].js',
            },
        },
    },
})
