import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// import { visualizer } from 'rollup-plugin-visualizer'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // plugins: [visualizer()],
  server: {
    host: '0.0.0.0',  // Bind to all network interfaces
    port: 5445,        // Port you specified
    // open: false,        // Automatically open the browser when the server starts
  },
})
