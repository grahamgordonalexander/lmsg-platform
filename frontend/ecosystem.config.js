module.exports = {
  apps: [
    {
      name: "lmsg-frontend",
      script: "node_modules/.bin/next",
      args: "start",
      cwd: "/var/www/lmsg-platform/frontend",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        NEXT_PUBLIC_API_URL: "https://lmsg-backend.up.railway.app",
        NEXT_PUBLIC_WS_URL: "wss://lmsg-backend.up.railway.app",
      },
    },
  ],
};
