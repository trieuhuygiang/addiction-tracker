const { ranks, seconds, rankIndex } = require('./progressMath');

// One row for every existing realm, keyed by the completed 24-hour milestone.
// Each row adds to the collection from previous realms.
const legendary = require('../legendary.json');
const digitFonts = require('../digit-fonts.json');
const milestones = [
  // Days, site themes, clock faces, dial colours
  [
    0,
    ['classic', 'bamboo'],
    ['chu-tuoc', 'thanh-truc', 'son-thuy', 'truc-lam', 'circle'],
    ['ancient', 'forest', 'golden', 'sunset', 'sakura', 'blood', 'emberfox',
      'spirit', 'peacock', 'frost', 'aurora', 'galaxy', 'rainbow'],
  ],
  [2, [], ['thanh-lien', 'ngoc-bich']],
  [4, ['peony'], ['dao-hoa', 'anh-dao', 'tien-hac-tieu']],
  [7, [], ['phong-van', 'hong-phong', 'than-loc-truong'], ['modern']],
  [10, ['lights'], ['dia-hoa', 'dang-hoa']],
  [14, [], ['hai-chau', 'long-mon', 'bach-trach-kinh'], ['ocean']],
  [18, ['jade'], ['ngoc-diep', 'da-huynh', 'huyen-vu-thuan']],
  [23, [], ['tuyet-mai', 'tuyet-lang']],
  [30, ['fox'], ['cuu-vi', 'ho-ly', 'cuu-vi-tan']],
  [40, ['snow'], ['bach-ho', 'tuyet-ho', 'bach-ho-kich'], ['minimal']],
  [55, [], ['bang-phach', 'bang-son']],
  [70, ['tortoise'], ['huyen-vu', 'thuy-dieu', 'ky-lan-nhu-y']],
  [90, ['sun'], ['kim-o', 'nhat-thuc', 'kim-o-luan'], ['fire']],
  [110, [], ['kim-quyen', 'kim-que', 'ty-huu-dinh']],
  [130, [], ['khong-tuoc', 'thuy-vu', 'thien-lang-nhan']],
  [150, ['violet'], ['tu-ngoc', 'tu-diep'], ['neon']],
  [180, [], ['bach-hac', 'hai-nguyet', 'de-thinh-chung']],
  [210, ['moon'], ['hao-nguyet', 'linh-trach', 'chu-tuoc-phien']],
  [240, [], ['than-loc', 'tien-son', 'con-bang-kich']],
  [270, ['vermilion'], ['huyet-nguyet', 'hong-phien']],
  [300, [], ['co-chung', 'nguyet-khuyet', 'phuong-vu-cung']],
  [330, ['kunpeng'], ['con-bang', 'van-kinh', 'ung-long-chuy']],
  [365, ['stars'], ['tinh-ha', 'tinh-van', 'thanh-long-dao']],
  [420, [], ['ky-lan', 'tu-lien']],
  [500, ['thunder'], ['tu-loi', 'dung-nham', 'hong-hoang-ho']],
  [600, [], ['thien-thach', 'thien-nghi', 'nhat-nguyet-thap']],
  [730, ['dragon'], ['thanh-long', 'ngoc-long', 'long-phung-kiem']],
  [850, [], ['van-kiem', 'kiem-tran']],
  [1000, ['phoenix'], ['phuong-hoang', 'thien-cung', 'van-khuyet', 'tinh-khai', 'tu-tuong-kiem']],
];
const rewards = milestones.map(([days, site, clock, color = []], i) => {
  if (days !== ranks[i].days) throw Error('Mốc mở khóa không khớp với cảnh giới.');
  const extra = Object.keys(legendary).filter((id) => legendary[id] === days);
  return { days, site, clock: [...clock, ...extra], color };
});
function requirements(group) {
  return Object.fromEntries(rewards.flatMap((row, i) => row[group].map((id) => [id, i])));
}
const gates = {
  site: requirements('site'),
  clock: requirements('clock'),
  color: requirements('color'),
};
function tier(user) {
  return user.is_admin
    ? ranks.length - 1
    : rankIndex(Math.floor(seconds(user.clock_start) / 86400));
}

// Derive effective settings without discarding preferences from another realm.
function effective(user) {
  const level = tier(user);
  return {
    ...user,
    tier: level,
    site_theme: gates.site[user.site_theme] <= level ? user.site_theme : 'classic',
    counter_face: user.counter_face === 'circle' ? 'circle' : 'kiln',
    counter_kiln:
      user.counter_kiln !== 'circle' && gates.clock[user.counter_kiln] <= level
        ? user.counter_kiln
        : 'chu-tuoc',
    counter_theme: gates.color[user.counter_theme] <= level ? user.counter_theme : 'ancient',
    counter_font: Object.hasOwn(digitFonts, user.counter_font) ? user.counter_font : 'be-vietnam',
  };
}

module.exports = { rewards, gates, tier, effective };
