const seoul = 'Asia/Seoul';
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: seoul, dateStyle: 'short' });
const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: seoul, hour: '2-digit', minute: '2-digit' });
const isoDay = date => date.toISOString().slice(0, 10);
const utcDay = date => new Date(date + 'T00:00:00Z');
const localize = (lang, ko, ja) => lang === 'ja' ? ja : ko;
const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

export const seoulDay = (instant = Date.now()) => dayFormat.format(new Date(instant));
export const monthOf = day => day.slice(0, 7) + '-01';

export function monthOffset(month, offset) {
  const date = utcDay(month);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return isoDay(date);
}

export function slotDay(slot) {
  return seoulDay(new Date(slot.starts_at));
}

export function slotTime(instant) {
  return timeFormat.format(new Date(instant));
}

export function formatBookingDay(day, lang) {
  const date = utcDay(day);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat(lang, { dateStyle: 'full', timeZone: 'UTC' }).format(date) : day;
}

export function bookingHasStarted(row) {
  return Date.parse(`${row.date}T${row.time}+09:00`) <= Date.now();
}

export function demoSlots(experienceId, month, bookings) {
  const places = {
    pc: ['홍대입구역 3번 출구 앞', '弘大入口駅 3番出口前'],
    key: ['동대문역 9번 출구 앞', '東大門駅 9番出口前'],
  };
  if (!Object.hasOwn(places, experienceId)) return [];

  const today = utcDay(seoulDay());
  const [meeting_place, meeting_place_ja] = places[experienceId];
  return [1, 3, 5, 8, 12, 17, 23].flatMap((offset, index) => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + offset);
    const day = isoDay(date);
    if (monthOf(day) !== month) return [];
    return [[14, index === 2 ? 1 : 2], [18, index % 2 === 0 ? 0 : 2]].map(([hour, capacity]) => {
      const id = `${experienceId}-${day}-${hour}`;
      const confirmed = bookings.filter(row => row.slotId === id && row.status === 'confirmed')
        .reduce((sum, row) => sum + row.people, 0);
      return {
        id, meeting_place, meeting_place_ja, remaining: capacity - confirmed,
        starts_at: `${day}T${hour}:00:00+09:00`, ends_at: `${day}T${hour + 2}:00:00+09:00`,
      };
    });
  });
}

function renderDays({ month, date, people, slots }, lang) {
  const firstDay = utcDay(month).getUTCDay();
  const end = new Date(utcDay(monthOffset(month, 1)).getTime() - 1).getUTCDate();
  const weekdays = lang === 'ja' ? ['日', '月', '火', '水', '木', '金', '土'] : ['일', '월', '화', '수', '목', '금', '토'];
  const byDay = new Map();
  for (const slot of slots ?? []) {
    const key = slotDay(slot);
    const existing = byDay.get(key) ?? [];
    existing.push(slot);
    byDay.set(key, existing);
  }

  const days = Array.from({ length: end }, (_, index) => {
    const number = index + 1;
    const day = month.slice(0, 8) + String(number).padStart(2, '0');
    const sessions = byDay.get(day);
    const available = sessions?.some(slot => slot.remaining >= people);
    const status = available ? localize(lang, '예약 가능', '予約可')
      : sessions ? localize(lang, '마감', '満席') : localize(lang, '일정 없음', '開催なし');
    const tag = sessions ? `<span class="booking-day-mark ${available ? 'has-space' : 'is-full'}" aria-hidden="true"></span>` : '';
    return `<button type="button" id="booking-day-${day}" class="booking-day" data-booking-action="day" data-value="${day}"
      aria-label="${esc(formatBookingDay(day, lang))} ${status}" aria-pressed="${date === day}"${sessions ? '' : ' disabled'}>${number}${tag}</button>`;
  });
  return `<div class="booking-days">${weekdays.map(day => `<span class="booking-weekday">${day}</span>`).join('')}
    ${'<span aria-hidden="true"></span>'.repeat(firstDay)}${days.join('')}</div>`;
}

export function bookingCalendar(draft, lang, accountStep, sending) {
  const { month, date, slotId, people, slots, error } = draft;
  const label = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utcDay(month));
  const sessions = slots?.filter(slot => slotDay(slot) === date) ?? [];
  const selected = sessions.find(slot => slot.id === slotId && slot.remaining >= people);
  const tr = (ko, ja) => localize(lang, ko, ja);
  const submitLabel = {
    login: tr('로그인하고 예약 신청', 'ログインして予約を申し込む'),
    profile: tr('프로필 설정하고 예약 신청', 'プロフィールを設定して申し込む'),
    book: tr('예약 신청하기', '予約を申し込む'),
  }[accountStep];
  const times = sessions.map(slot => {
    const available = slot.remaining >= people;
    const detail = !slot.remaining ? tr('마감', '満席') : tr(`잔여 ${slot.remaining}명`, `残り${slot.remaining}名`);
    return `<button type="button" id="booking-slot-${esc(slot.id)}" class="booking-time" data-booking-action="slot" data-value="${esc(slot.id)}"
      aria-pressed="${slotId === slot.id}"${available ? '' : ' disabled'}>
      <strong>${slotTime(slot.starts_at)}–${slotTime(slot.ends_at)}</strong><span>${detail}</span></button>`;
  }).join('');
  return `<form id="bookingForm" class="booking-flow">
    <div class="booking-calendar">
      <div class="booking-month">
        <button type="button" id="booking-prev" data-booking-action="month" data-value="-1" aria-label="${tr('이전 달', '前の月')}"${month <= monthOf(seoulDay()) ? ' disabled' : ''}>‹</button>
        <h2 aria-live="polite">${esc(label)}</h2>
        <button type="button" id="booking-next" data-booking-action="month" data-value="1" aria-label="${tr('다음 달', '次の月')}">›</button>
      </div>
      ${renderDays(draft, lang)}
      <p class="booking-legend"><span><i class="booking-day-mark has-space" aria-hidden="true"></i>${tr('예약 가능', '予約可')}</span><span><i class="booking-day-mark is-full" aria-hidden="true"></i>${tr('마감', '満席')}</span></p>
    </div>
    ${error ? `<p class="booking-feedback" role="status">${tr('일정을 불러오지 못했어요.', '日程を読み込めませんでした。')}</p><button class="secondary" type="button" data-booking-action="retry">${tr('다시 시도', '再試行')}</button>`
      : !slots ? `<p class="booking-feedback" role="status">${tr('일정을 불러오고 있어요.', '日程を読み込んでいます。')}</p>`
      : !slots.length ? `<p class="booking-feedback" role="status">${tr('이번 달에 열린 일정이 없어요. 다른 달을 확인해 주세요.', '今月は開催予定がありません。別の月をご確認ください。')}</p>` : ''}
    ${sessions.length ? `<div class="booking-sessions">
      <div class="booking-session-heading"><h2>${esc(formatBookingDay(date, lang))}</h2>
        <label for="booking-people">${tr('인원', '人数')}</label><select id="booking-people" name="people"><option value="1"${people === 1 ? ' selected' : ''}>${tr('1명', '1名')}</option><option value="2"${people === 2 ? ' selected' : ''}>${tr('2명', '2名')}</option></select>
      </div>${times}
      ${sessions.some(slot => slot.remaining >= people) ? '' : `<p class="booking-feedback" role="status">${tr('선택한 인원으로 신청 가능한 시간이 없어요.', '選択した人数で申し込める時間がありません。')}</p>`}
    </div>` : ''}
    <button id="booking-submit" class="primary wide" type="submit"${!selected || sending ? ' disabled' : ''}>${sending ? tr('신청 중…', '申請中…') : submitLabel}</button>
  </form>`;
}

export function paymentPreview(booking, experienceTitle, lang, complete) {
  const tr = (ko, ja) => localize(lang, ko, ja);
  const sampleTotal = new Intl.NumberFormat(lang, { style: 'currency', currency: 'KRW' }).format(15000 * booking.people);
  return `<section class="screen narrow booking-screen">
    <button class="back" data-go="applications">${tr('신청·예약 내역', '申請・予約履歴')}</button>
    <p class="booking-demo-label">${tr('결제 데모', '決済デモ')}</p>
    <h1 aria-live="polite">${complete ? tr('모의 결제 완료', '模擬決済が完了しました') : tr('결제 금액 확인', 'お支払い金額の確認')}</h1>
    <div class="booking-ticket"><span class="booking-status confirmed">${tr('예약 확정', '予約確定')}</span>
      <h2>${esc(experienceTitle)}</h2><p>${esc(formatBookingDay(booking.date, lang))} · ${esc(booking.time.slice(0, 5))} · ${tr(`${booking.people}명`, `${booking.people}名`)}</p>
    </div>
    <dl class="booking-costs">
      ${complete ? '' : `<div><dt>${tr('예시 금액', 'サンプル金額')}</dt><dd>${esc(sampleTotal)}</dd></div>`}
      <div><dt>${tr('실제 청구 금액', '実際の請求額')}</dt><dd>₩0</dd></div>
    </dl>
    <p class="booking-feedback">${tr('활동비는 현장에서 각자 부담해요.', '体験費用は現地で各自お支払いください。')}</p>
    ${complete ? `<button class="primary wide" data-go="applications">${tr('신청·예약 내역 보기', '申請・予約履歴を見る')}</button>`
      : `<button class="primary wide" data-booking-action="pay">${tr('모의 결제하기', '模擬決済を試す')}</button>`}
  </section>`;
}
