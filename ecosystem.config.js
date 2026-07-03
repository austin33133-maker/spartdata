module.exports = {
  apps: [
    {
      name: "spartdata-web",
      script: ".next/standalone/server.js",
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3002,
        HOSTNAME: "0.0.0.0",
        NEXT_PUBLIC_API_BASE_URL: "https://www.spartdata.com/v1",
        NEXT_PUBLIC_SITE_URL: "https://www.spartdata.com",
      },
    },
  ],
};
