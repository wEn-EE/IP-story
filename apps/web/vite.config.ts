import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('@douyinfe/semi')) return 'vendor-semi';
          if (id.includes('@xyflow') || id.includes('elkjs')) return 'vendor-graph';
          if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
          if (id.includes('inkjs') || id.includes('minisearch') || id.includes('pinyin-pro') || id.includes('jszip')) {
            return 'vendor-engines';
          }
          if (id.includes('react') || id.includes('motion') || id.includes('lucide-react')) return 'vendor-react';
          return undefined;
        },
      },
    },
  },
  optimizeDeps: {
    exclude: ['@ip-hua/contracts', '@ip-hua/core', '@ip-hua/adapters', '@ip-hua/design-tokens', '@ip-hua/ui'],
    include: ['@douyinfe/semi-ui', '@xyflow/react', 'lucide-react'],
  },
});
