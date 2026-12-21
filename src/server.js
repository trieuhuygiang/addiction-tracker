const db = require('./config/db');
const { autoTrack } = require('./utils/progress');
async function start() {
  await db.open();
  const app = require('./app');
  const host = process.env.HOST || (db.local ? '127.0.0.1' : '0.0.0.0');
  const server = app.listen(Number(process.env.PORT || 3001), host, (err) => {
    if (err) {
      console.error(err.message);
      stop();
      process.exitCode = 1;
      return;
    }
    console.log(app.locals.brand.name + ' · ' + (db.local ? 'PGlite' : 'PostgreSQL'));
    console.log('http://' + (host === '0.0.0.0' ? 'localhost' : host) + ':' + server.address().port);
  });
  const timer =
    process.env.AUTO_TRACK === 'true' &&
    setInterval(() => {
      autoTrack().catch((e) => console.error(e.message));
    }, 60000);
  async function stop() {
    clearInterval(timer);
    server.close(async () => {
      await db.close();
      process.exit(process.exitCode || 0);
    });
  }
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}
start().catch(async (e) => {
  console.error(e.message);
  await db.close();
  process.exit(1);
});
