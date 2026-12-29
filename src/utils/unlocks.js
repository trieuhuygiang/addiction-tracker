const db = require('../config/db');
const { rewards, gates, tier, effective } = require('./rewards');

// Validate against the locked row, including changes from other sessions.
// An omitted design only toggles the face. Never copy a fallback into storage.
// Digits take their colour from the colour gates; an omitted part keeps its stored value.
async function save(user, group, id, face) {
  const gate = gates[group === 'digits' ? 'color' : group];
  return db.transaction(async (tx) => {
    const {
      rows: [row],
    } = await tx.query(
      'SELECT id,is_admin,clock_start FROM users WHERE id=$1 AND auth_version=$2 FOR UPDATE',
      [user.id, user.auth_version],
    );
    if (!row) return { status: 401 };
    if (id !== undefined && !(gate[id] <= tier(row)))
      return { status: 403, required: gate[id] };
    const updates = {
      site: 'site_theme=$2',
      color: 'counter_theme=$2',
      digits: 'counter_theme=COALESCE($2,counter_theme),counter_font=COALESCE($3,counter_font)',
      clock: 'counter_kiln=COALESCE($2,counter_kiln),counter_face=$3',
    };
    const params =
      group === 'clock' || group === 'digits' ? [user.id, id ?? null, face ?? null] : [user.id, id];
    const {
      rows: [saved],
    } = await tx.query(
      'UPDATE users SET ' +
        updates[group] +
        ' WHERE id=$1 RETURNING id,is_admin,clock_start,counter_kiln,counter_face,counter_theme,counter_font,site_theme',
      params,
    );
    return { status: 200, user: effective(saved) };
  });
}
module.exports = { rewards, gates, tier, effective, save };
