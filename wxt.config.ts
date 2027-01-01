import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';
// See https://wxt.dev/api/config.html
export default defineConfig({
    modules: ['@wxt-dev/module-react', '@wxt-dev/auto-icons'],
    autoIcons: { baseIconPath: 'assets/icon.svg', developmentIndicator: false },
    vite: () => ({
        plugins: [tailwindcss()],
    }),
    outDir: 'dist',
    srcDir: 'src',
    manifest: ({ browser, manifestVersion }) => ({
        name: 'RemindMe Tab',
        version: '2.0.1',
        description: 'Set reminders for tabs so you never lose track of pages you want to revisit.',
        permissions: [
            'alarms',
            'storage',
            'notifications',
            'tabs',
            'activeTab',
            ...(manifestVersion === 3 && (browser === 'chrome' || browser === 'edge')
                ? ['favicon' as const]
                : []),
        ],
        background: {
            service_worker: 'background.js',
            type: 'module',
        },
        action: {
            default_title: 'RemindMe Tab',
            default_popup: 'index.html',
        },
        browser_specific_settings: {
            gecko: {
                id: 'remindme-tab@suvesh',
                data_collection_permissions: {
                    required: ['none'],
                },
            },
        },
    }),
});
