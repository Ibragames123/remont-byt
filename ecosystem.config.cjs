// PM2: один экземпляр приложения (счётчик заявок в файле и лимит от спама
// в памяти процесса рассчитаны на единственный процесс).
module.exports = {
  apps: [
    {
      name: "remont-byt",
      script: "node_modules/.bin/next",
      args: "start -H 0.0.0.0 -p 3000",
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: "3000",
      },
    },
  ],
};
