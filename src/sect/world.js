const db = require('../config/db');
const brands = require('../config/brand');
const { getTodayString } = require('../utils/dateUtils');
const { ranks, rankIndex } = require('../utils/progress');
const { marks, beasts, seeds, offices, sites, vistas, tier } = require('./catalog');
const DAY = 86400000;
const freshBeast = () => ({ form: 0, food: 0 });
function vault() {
  return { 0: freshBeast(), 1: freshBeast(), 2: freshBeast() };
}
function initial() {
  return {
    name: brands.vi.name,
    news: 'Cùng tu một đạo, cùng dựng sơn môn.',
    treasury: 180,
    xp: 0,
    buildings: sites.map(() => 1),
    ward: 1,
    keeper: 0,
    stable: vault(),
    festival: 0,
    version: 0,
  };
}
function member() {
  return {
    stones: 180,
    qi: 40,
    merit: 10,
    herbs: 2,
    plants: [null, null, null],
    relic: [0, 0, 0, 0],
    chests: 0,
    donated: 0,
    den: 1,
    pets: vault(),
    pet: 1,
    vista: 0,
    unlocked: [0],
    music: false,
    sound: true,
    light: false,
    focus: 0,
    record: 0,
    seen: 0,
    version: 0,
  };
}
function check(test, msg = 'Lựa chọn không hợp lệ.', status = 400) {
  if (!test) throw Object.assign(new Error(msg), { status });
}
function validIndex(i, arr) {
  check(Number.isInteger(i) && i >= 0 && i < arr.length);
  return i;
}
function clean(value, max, empty = false) {
  check(
    typeof value === 'string' && value.trim().length <= max && (empty || value.trim()),
    'Hãy kiểm tra độ dài nội dung.',
  );
  return value.trim();
}
function take(p, key, n) {
  check(Number.isSafeInteger(n) && n > 0 && p[key] >= n, 'Chưa đủ tài nguyên.');
  p[key] -= n;
}
function role(u) {
  return u.office ?? (u.is_admin ? 0 : 8);
}
function capabilities(u) {
  return {
    admin: u.is_admin,
    manage: u.is_admin || role(u) <= 1,
    call: u.is_admin || role(u) === 0 || u.guardian,
  };
}
async function first(tx, q, args = []) {
  return (await tx.query(q, args)).rows[0];
}
function prefixDate(today, days) {
  return new Date(Date.parse(today) - days * DAY).toISOString().slice(0, 10);
}

// Lock the mountain first, then its member. All spending and grants commit together.
async function run(user, zone, input = {}, brief = false) {
  const { tr, brand } = require('../i18n').getLanguage(user.language);
  let output;
  await db.transaction(async (tx) => {
    const row = await first(tx, 'SELECT data FROM mountain WHERE id=1 FOR UPDATE');
    const world = { ...initial(), ...row.data };
    const id = user.id;
    await tx.query('INSERT INTO disciples(uid) VALUES ($1) ON CONFLICT DO NOTHING', [id]);
    const u = await first(
      tx,
      `SELECT u.username,u.is_admin,u.auth_version,u.real_clock_start,u.clock_start,
    d.office,d.guardian,d.listed,d.data FROM users u JOIN disciples d ON d.uid=u.id
    WHERE u.id=$1 FOR UPDATE OF d`,
      [id],
    );
    check(u && u.auth_version === user.auth_version, 'Hãy đăng nhập lại.', 401);
    const p = { ...member(), ...u.data };
    const rights = capabilities(u);
    const prior = JSON.stringify(p);
    const listedBefore = u.listed;
    const before = JSON.stringify(world);
    const now = Date.now();
    const today = getTodayString(zone);
    const { act = 'visit', index: i } = input;
    if (act !== 'visit') {
      check(
        input.account === id && input.version === p.version,
        'Dữ liệu vừa thay đổi. Hãy mở lại bảng này.',
        409,
      );
      if (['call', 'feedGuard', 'evolveGuard', 'build', 'ward', 'edit', 'office'].includes(act))
        check(input.worldVersion === world.version, 'Tông môn vừa được cập nhật. Hãy thử lại.', 409);
    }
    const rank = u.clock_start
      ? Math.max(0, rankIndex(Math.floor((now - new Date(u.clock_start).getTime()) / DAY)))
      : 0;
    const real = u.real_clock_start
      ? Math.min(
          rank,
          Math.max(0, rankIndex(Math.floor((now - new Date(u.real_clock_start).getTime()) / DAY))),
        )
      : 0;
    if (act === 'check') {
      const result = await first(
        tx,
        `INSERT INTO entries(user_id,date,had_leakage,failure_level)
      VALUES ($1,$2,false,0) ON CONFLICT DO NOTHING RETURNING date`,
        [id, today],
      );
      check(result, 'Hôm nay đã có ghi chép. Hãy mở Nhật ký để kiểm tra.');
    }
    const rows = (
      await tx.query(
        `SELECT date, had_leakage, failure_level, trim(coalesce(note,''))<>'' AND note <> 'Tự động ghi nhận' AS written
    FROM entries WHERE user_id=$1 AND date <= $2 ORDER BY date DESC`,
        [id, today],
      )
    ).rows;
    const current = rows[0]?.date === today ? rows[0] : null;
    const pure = (e) => !!e && !e.had_leakage && !e.failure_level;
    let streak = 0;
    for (const e of rows) {
      if (!pure(e) || e.date !== prefixDate(today, streak + (current ? 0 : 1))) break;
      streak++;
    }
    const codes = (
      await tx.query(
        `SELECT token FROM cultivation_awards WHERE uid=$1 AND (token LIKE 'once:%' OR token LIKE $2)`,
        [id, today + ':%'],
      )
    ).rows.map((r) => r.token);
    const rewards = [];
    async function earn(code, ok, label, give, once = false) {
      const key = (once ? 'once' : today) + ':' + code;
      if (!ok || codes.includes(key)) return;
      const inserted = await first(
        tx,
        'INSERT INTO cultivation_awards(uid,token) VALUES ($1,$2) ON CONFLICT DO NOTHING RETURNING token',
        [id, key],
      );
      if (!inserted) return;
      codes.push(key);
      rewards.push(label);
      give();
      world.xp += 2;
    }
    const done = (code) => codes.includes(today + ':' + code);
    await earn('login', true, tr('Vào môn · +10 linh thạch'), () => (p.stones += 10));
    await earn('pure', pure(current), tr('Thanh tịnh · +50 linh thạch'), () => (p.stones += 50));
    await earn('write', current?.written, tr('Nhật ký · +10 công đức'), () => (p.merit += 10));
    for (const [n, value] of [
      [7, 500],
      [30, 3000],
      [100, 0],
    ]) {
      await earn(
        'chain' + n,
        streak >= n,
        n + tr(' ngày · ') + (value ? '+' + value + tr(' linh thạch') : tr('Ấn Bách Nhật')),
        () => {
          if (value) p.stones += value;
          else p.relic[3] = 1;
        },
        true,
      );
    }
    for (let r = 1; r <= real; r++)
      await earn('rank' + r, true, tr(ranks[r].title) + tr(' · +1 rương'), () => p.chests++, true);
    p.record = Math.max(p.record, rank);
    let event = null,
      notice = '';
    const guard = () => check(rights.call, tr('Bạn chưa có quyền điều khiển thần thú.'), 403);
    const manage = () => check(rights.manage, tr('Chỉ ban quản lý tông môn có quyền này.'), 403);
    const admin = () => check(rights.admin, tr('Chỉ quản trị viên được bổ nhiệm.'), 403);
    const boost = () => marks.findLastIndex((m) => world.xp >= m) + 1;
    switch (act) {
      case 'visit':
      case 'check':
        break;
      case 'edit':
        manage();
        // Saving an announcement from an English tab must not rename the shared sect.
        if (world.name !== brands.vi.name || input.name !== brands.en.name)
          world.name = clean(input.name, 42);
        world.news = clean(input.news, 280, true);
        notice = tr('Đã lưu lời nhắn của tông môn.');
        break;
      case 'office': {
        admin();
        const target = input.uid;
        check(Number.isSafeInteger(target) && target > 0 && typeof input.guardian === 'boolean');
        validIndex(i, offices);
        const other = await first(tx, 'SELECT id FROM users WHERE id=$1', [target]);
        check(other, tr('Thành viên không còn tồn tại.'));
        await tx.query(
          `INSERT INTO disciples(uid,office,guardian) VALUES($1,$2,$3)
        ON CONFLICT(uid) DO UPDATE SET office=$2,guardian=$3`,
          [target, i, input.guardian],
        );
        if (target === id) {
          u.office = i;
          u.guardian = input.guardian;
        }
        world.appointments = (world.appointments || 0) + 1;
        notice = tr('Đã cập nhật chức vị và quyền hộ sơn.');
        break;
      }
      case 'share':
        check(typeof input.yes === 'boolean');
        u.listed = input.yes;
        await tx.query('UPDATE disciples SET listed=$2 WHERE uid=$1', [id, u.listed]);
        notice = u.listed ? tr('Đã tham gia bảng công đức.') : tr('Đã ẩn thành tích.');
        break;
      case 'prefs':
        check(['music', 'sound', 'light'].includes(input.key) && typeof input.yes === 'boolean');
        p[input.key] = input.yes;
        break;
      case 'give':
        check([10, 50, 100, 500].includes(i));
        take(p, 'stones', i);
        p.donated += i;
        p.merit += i / 10;
        world.treasury += i;
        world.xp += i;
        notice = tr('Đã góp ') + i + tr(' linh thạch.');
        break;
      case 'build': {
        manage();
        validIndex(i, sites);
        const level = world.buildings[i];
        check(level < 10, tr('Đã đạt cấp tối đa.'));
        take(world, 'treasury', 40 * level);
        world.buildings[i]++;
        world.xp += 30 * level;
        notice = tr('Đã nâng cấp ') + tr(sites[i]) + '.';
        break;
      }
      case 'ward':
        manage();
        check(world.ward < 10);
        take(world, 'treasury', 60 * world.ward);
        world.xp += 40 * world.ward;
        world.ward++;
        event = { kind: 'ward' };
        break;
      case 'den':
        check(p.den < 10);
        take(p, 'stones', 30 * p.den);
        p.den++;
        notice = tr('Động phủ đã lên cấp ') + p.den;
        break;
      case 'vista':
        validIndex(i, vistas);
        if (!p.unlocked.includes(i)) {
          take(p, 'merit', i * 10);
          p.unlocked.push(i);
        }
        p.vista = i;
        notice = tr('Đã đổi cảnh quan.');
        break;
      case 'plant': {
        validIndex(i, p.plants);
        const seed = validIndex(input.seed, seeds);
        check(!p.plants[i], tr('Ô đất đã gieo hạt.'));
        take(p, 'stones', seeds[seed][1]);
        p.plants[i] = { seed, ready: now + seeds[seed][2] * 1000 };
        notice = tr('Đã gieo ') + tr(seeds[seed][0]) + '.';
        break;
      }
      case 'harvest': {
        validIndex(i, p.plants);
        const plant = p.plants[i];
        check(plant && plant.ready <= now, tr('Linh dược chưa chín.'));
        const count = seeds[plant.seed][3] + Math.floor((world.buildings[6] - 1) / 2);
        p.herbs += count;
        p.qi += count * 5;
        p.plants[i] = null;
        notice = tr('Thu hoạch ') + count + tr(' linh dược và ') + count * 5 + tr(' linh khí.');
        break;
      }
      case 'forge':
        validIndex(i, p.relic);
        check(p.relic[i] < 10 && (i !== 3 || p.relic[3] > 0), tr('Cần đạt mốc 100 ngày.'));
        take(p, 'stones', 20 * (p.relic[i] + 1));
        take(p, 'herbs', 1);
        p.relic[i]++;
        notice = tr('Luyện khí thành công.');
        break;
      case 'chest':
        take(p, 'chests', 1);
        p.stones += 80;
        p.herbs += 3;
        p.qi += 20;
        notice = tr('Mở rương · 80 linh thạch, 3 linh dược, 20 linh khí.');
        break;
      case 'focus':
        check(!done('still'), tr('Hôm nay đã hoàn thành.'));
        if (!p.focus) p.focus = now;
        break;
      case 'finish':
        check(
          !done('still') && p.focus && now - p.focus >= 60000,
          tr('Chưa đủ một phút hoặc đã nhận thưởng.'),
        );
        p.focus = 0;
        await earn('still', true, tr('Tĩnh tâm · +20 linh khí'), () => (p.qi += 20));
        break;
      case 'mission': {
        check(
          done('pure') && done('write') && done('still') && !done('task'),
          tr('Chưa đủ điều kiện hoặc đã nhận.'),
        );
        const reward =
          20 + world.ward * 2 + p.den + world.buildings[10] + p.relic.reduce((a, b) => a + b, 0);
        await earn('task', true, tr('Nhật khóa · +') + reward + tr(' linh thạch'), () => {
          p.stones += reward;
          p.merit += 5;
        });
        break;
      }
      case 'unlock':
      case 'call':
      case 'feedGuard':
      case 'evolveGuard':
      case 'tame':
      case 'pet':
      case 'feed':
      case 'evolve': {
        validIndex(i, beasts);
        const common = ['unlock', 'call', 'feedGuard', 'evolveGuard'].includes(act);
        if (common && act !== 'feedGuard') guard();
        const list = common ? world.stable : p.pets;
        const animal = list[i];
        if (act === 'unlock' || act === 'tame') {
          check(!animal, tr('Đã mở khóa thần thú.'));
          if (common) {
            manage();
            take(world, 'treasury', beasts[i].price);
          } else take(p, 'stones', beasts[i].price);
          list[i] = freshBeast();
          notice = tr('Đã mở khóa ') + tr(beasts[i].name);
          break;
        }
        check(animal, tr('Hãy mở khóa thần thú trước.'));
        const max = [3, 8, 15][animal.form];
        if (act === 'call') {
          world.keeper = i;
          world.summon = now;
          event = { kind: 'summon', id: i };
        }
        if (act === 'pet') {
          p.pet = i;
          notice = tr(beasts[i].name) + tr(' đã về động phủ.');
        }
        if (act === 'feed' || act === 'feedGuard') {
          check(animal.food < max, tr('Đã đủ độ trưởng thành.'));
          take(p, 'herbs', 1);
          animal.food++;
          if (common) world.xp += 5;
          notice = tr(beasts[i].name) + tr(' đã nhận linh dược.');
        }
        if (act === 'evolve' || act === 'evolveGuard') {
          check(animal.form < 2 && animal.food >= max, tr('Chưa đủ độ trưởng thành.'));
          take(p, 'qi', (animal.form + 1) * 20);
          animal.form++;
          animal.food = 0;
          if (common) {
            world.xp += 50;
            if (world.keeper === i) world.summon = now;
          }
          notice = tr(beasts[i].name) + tr(' đã tiến hóa!');
          event = { kind: 'evolve', id: i, personal: !common };
        }
        break;
      }
      case 'ritual':
        check(rank > 0, tr('Hãy đạt tầng tiếp theo.'));
        event = { kind: 'rank', id: rank };
        p.seen = Math.max(rank, p.seen);
        break;
      default:
        check(false);
    }
    // Use a common civil day to test overlapping 30-day records. Never return names.
    if (
      act === 'check' ||
      (act === 'visit' &&
        (!world.checked || now - world.checked > 60000 || (input.fresh === true && brief)))
    ) {
      const commonDay = getTodayString();
      const united = await first(
        tx,
        `SELECT count(*)::int AS n FROM (
      SELECT user_id FROM entries WHERE date BETWEEN $1 AND $2 AND had_leakage=false AND coalesce(failure_level,0)=0
      GROUP BY user_id HAVING count(*)=30) t`,
        [prefixDate(commonDay, 29), commonDay],
      );
      if (united.n >= 10 && world.festivalDay !== commonDay) {
        world.festivalDay = commonDay;
        world.festival = now + DAY;
        world.xp += 300;
        const animal = world.stable[world.keeper];
        if (animal.form < 2) {
          animal.form++;
          animal.food = 0;
        }
      }
      world.checked = now;
    }
    if (!brief && p.record > p.seen && !event) {
      event = { kind: 'rank', id: p.record };
      p.seen = p.record;
    }
    if (before !== JSON.stringify(world) || !row.data.name) {
      if (before !== JSON.stringify({ ...world, checked: row.data.checked }) || !row.data.name)
        world.version++;
      await tx.query('UPDATE mountain SET data=$1 WHERE id=1', [JSON.stringify(world)]);
    }
    if (JSON.stringify(p) !== prior || listedBefore !== u.listed || u.data.version === undefined) {
      p.version++;
      await tx.query('UPDATE disciples SET data=$2 WHERE uid=$1', [id, JSON.stringify(p)]);
    }
    if (brief) return;
    output = {
      world: {
        ...world,
        name: world.name === brands.vi.name ? brand.name : world.name,
        level: boost(),
      },
      me: {
        ...p,
        account: id,
        name: u.username,
        listed: u.listed,
        role: role(u),
        rights: capabilities(u),
        face: user.counter_face,
        kiln: user.counter_kiln,
        clock: u.clock_start,
        rank,
        real,
        streak,
        today,
        hasEntry: !!current,
        completed: codes.filter((k) => k.startsWith(today + ':')).map((k) => k.split(':')[1]),
        badges: codes.filter((k) => k.startsWith('once:chain')).map((k) => Number(k.slice(10))),
      },
      rewards,
      event,
      notice,
      now,
    };
  });
  return output;
}
module.exports = { run };
