import { defineConfig, type Plugin } from 'vitest/config'

/** Dev middleware exposing the data server (terrain proxy + airports) on the
 *  same origin as the client, so the preview needs a single process. The
 *  standalone Express server (server/index.mjs) mounts the same handlers. */
function dataServer(): Plugin {
  return {
    name: 'openhorizon-data-server',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        import('./server/handlers.mjs')
          .then((h) => h.route(req.url ?? '', res, req.method, req))
          .then((handled) => {
            if (!handled) next()
          })
          .catch(next)
      })
    },
  }
}

export default defineConfig({
  plugins: [dataServer()],
  build: {
    rollupOptions: {
      output: {
        // The 3D engine is a large, rarely-changing dependency: its own chunk is
        // cached across app updates, and the app's entry chunk stays small.
        manualChunks: { three: ['three'] },
      },
    },
    // Each chunk (engine ~530 kB, app ~740 kB) is expected; warn if either grows past this.
    chunkSizeWarningLimit: 850,
  },
  server: {
    // autoPort: the harness assigns a free port via PORT (5173 may be
    // held by another project's dev server); 5173 stays the fallback.
    port: Number(process.env.PORT) || 5173,
    strictPort: true,
    // Hardware calibration can pin the running page while source work continues.
    hmr: process.env.OPENHORIZON_HMR !== '0',
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    // Two workers keep CPU-heavy geometry from overloading the runner while
    // still letting long synchronous mesh and cloud-shadow cases make progress.
    maxWorkers: 2,
    // Installed-aircraft and fleet geometry cases exceed the 30 s default on
    // constrained machines; their synchronous work cannot yield to the timeout.
    testTimeout: 120_000,
  },
})
