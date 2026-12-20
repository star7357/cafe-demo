import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The port is fixed because orders are saved per address.
// Another port would look like an empty cafe.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
})
