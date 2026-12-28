// Each destination uses the original scene number, including the bridge and the summit.
export const districts = ['Tất cả|All', 'Điện các|Halls', 'Tu luyện|Practice', 'Sơn thủy|Gardens', 'Kỳ cảnh|Wonders'];
export const landmarks = [
  [1, 1, 'Gióng chuông · Qua cổng|Ring the bell · Cross the gate'],
  [2, 1, 'Nội điện · Tông sử|Inner hall · Sect annals'],
  [16, 1, 'Nhật ký · Bài trí · Gảy đàn|Journal · Decorate · Guqin'],
  [4, 2, 'Quạt lửa · Ngắm lò đan|Stoke the fire · Furnaces'],
  [5, 1, 'Đọc sách · Đọc tiếp|Library · Resume reading'],
  [6, 3, 'Triệu hồi thần thú|Summon guardians'],
  [3, 2, 'Tọa thiền · Tĩnh tâm|Meditation · Stillness'],
  [7, 3, 'Dẫn nước · Chăm hoa|Irrigation · Flowers'],
  [8, 2, 'Rèn kiếm · Vẽ kiếm khí|Forge · Trace sword strokes'],
  [9, 3, 'Rót trà · Nghe mưa|Pour tea · Listen to rain'],
  [10, 1, 'Lịch · Thống kê · Thiên tượng|Calendar · Stats · Sky'],
  [11, 3, 'Đổi tranh · Họa Các|Paintings · Gallery'],
  [12, 1, 'Lời nguyện · Thả đèn|Wishes · Float lanterns'],
  [13, 4, 'Xoay gương · Chiếu tinh hà|Mirror · Starlight'],
  [14, 2, 'Khai trận · Trụ ngọc|Awaken ward · Jade pillars'],
  [15, 4, 'Gọi sấm · Dị tượng|Thunder · Visions'],
  [17, 4, 'Vạn Kiếm Quy Tông · Ngự kiếm|Sword ritual · Fly home'],
  [20, 3, 'Lên điện · Về Sơn Môn|Climb to the hall · Gate'],
  [22, 4, 'Khai liên · Ngắm trời|Wake the lotus · Sky'],
  [0, 3, 'Bản đồ · Du hồ · Thăm các núi|Map · Lake tour · Mountain paths'],
];
export const exterior = (id, small = false) => '/return/courts/' + id + (small ? '-s' : '') + '.webp';
export const destination = (id) => id === 0 ? 'wide' : id === 22 ? 'heaven' : id === 20 ? 'crossing' : 'site' + id;
export const simplify = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replaceAll('đ', 'd').replace(/[^a-z0-9]+/g, ' ').trim();

export function directory({ panel, page, tr, siteName, escape, button, scene, actions }) {
  const entries = landmarks.map(([id, group, description]) => ({
    id, group, name: escape(siteName(id)), description: tr(description),
    terms: simplify([siteName(id), tr(description), ...actions(id)].join(' ')),
  }));
  let group = 0, query = '', results = entries;
  const label = tr('Khám phá Tông Môn|Explore the sect');
  const zoom = tr('Xem ngoại cảnh|View exterior');
  function list(restore) {
    const cards = entries.map(({id, name, description}) => `
      <article class="court" data-id="${id}">
        <button data-c="${destination(id)}" ${scene === id ? 'aria-current="location"' : ''}>
          <img alt="" loading="lazy" src="${exterior(id,true)}?v=19.0.0">
          <span>${name}</span><small>${description}</small>
        </button>
        <button class="enlarge" data-preview="${id}" aria-label="${zoom} · ${name}" title="${zoom}">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>
        </button>
      </article>`).join('');
    const hint = tr('Tìm nơi hoặc việc muốn làm…|Search places or activities…');
    page(label, `<div class="directory">
      <div class="finder"><input type="search" aria-label="${hint}" placeholder="${hint}" autocomplete="off">
        ${button('atlas', tr('Sơn đồ|Map'))}</div>
      <div class="regions">${districts.map((name,i)=>'<button data-group="'+i+'">'+tr(name)+'</button>').join('')}</div>
      <div class="matches" role="status"></div>
      <div class="courts">${cards}</div>
      <button class="clearSearch" hidden>${tr('Xóa bộ lọc|Clear filters')}</button>
    </div>`);
    const input = panel.querySelector('input');
    const groups = panel.querySelectorAll('[data-group]');
    const tiles = panel.querySelectorAll('.court');
    const grid = panel.querySelector('.courts');
    const clear = panel.querySelector('.clearSearch');
    input.value = query;
    function filter() {
      query = input.value;
      const words = simplify(query).split(' ');
      groups.forEach((b,i) => b.setAttribute('aria-pressed', i === group));
      results = entries.filter(({group:g, terms},i) => {
        const show = (!group || g === group) && words.every(w => terms.includes(w));
        tiles[i].hidden = !show;
        return show;
      });
      grid.scrollTop = 0;
      clear.hidden = results.length > 0;
      panel.querySelector('.matches').textContent = results.length
        ? results.length + tr(' địa điểm| places') + ' · ' + tr('Chọn ảnh để đến, nhấn góc phải để xem ngoại cảnh.|Select a place to visit, or its top right corner to preview.')
        : tr('Không tìm thấy địa điểm phù hợp.|No matching places.');
    }
    input.oninput = filter;
    input.onkeydown = e => {
      if (e.key === 'Enter' && !e.isComposing && results.length === 1)
        grid.querySelector('.court:not([hidden]) [data-c]').click();
    };
    clear.onclick = () => { group = 0; input.value = ''; filter(); input.focus(); };
    groups.forEach((b,i) => b.onclick = () => { group = i; filter(); });
    panel.querySelectorAll('[data-preview]').forEach(b => b.onclick = () => show(+b.dataset.preview));
    filter();
    if (restore !== undefined) grid.querySelector('[data-preview="'+restore+'"]').focus();
    else if (matchMedia('(pointer:fine)').matches) input.focus();
  }
  function show(id) {
    const i = results.findIndex(e => e.id === id);
    if (i < 0) return list();
    const item = results[i];
    page(siteName(id), `<div class="courtyard">
      <img alt="${item.name}" src="${exterior(id)}?v=19.0.0">
      <div class="courtCaption"><small>${tr(districts[item.group])} · ${i+1} / ${results.length}</small>
        <strong>${item.description}</strong></div>
      <div class="courtActions">
        <button class="list">${tr('Danh sách|List')}</button>
        <button class="prev" aria-label="${tr('Nơi trước|Previous')}" ${results.length<2?'disabled':''}>‹</button>
        <button class="next" aria-label="${tr('Nơi sau|Next')}" ${results.length<2?'disabled':''}>›</button>
        ${button(scene === id ? 'close' : destination(id), scene === id ? tr('Trở lại|Return') : tr('Đến đây|Visit'), 'class="gold"')}
      </div></div>`);
    const box = panel.querySelector('.courtyard');
    const move = step => show(results[(i+step+results.length)%results.length].id);
    box.querySelector('.list').onclick = () => list(id);
    box.querySelector('.prev').onclick = () => move(-1);
    box.querySelector('.next').onclick = () => move(1);
    box.onkeydown = e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        move(e.key === 'ArrowLeft' ? -1 : 1);
      }
    };
    box.querySelector('.gold').focus({preventScroll:true});
  }
  return { list, show };
}
