import { demoBookingDays, demoExperiences, demoSessionCapacity } from './booking-demo-data.js';

const seoul = 'Asia/Seoul';
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: seoul, dateStyle: 'short' });
const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: seoul, hour: '2-digit', minute: '2-digit' });
const isoDay = date => date.toISOString().slice(0, 10);
const utcDay = date => new Date(date + 'T00:00:00Z');
const localize = (lang, ko, ja) => (lang === 'ja' ? ja : ko);
export const formatWon = amount => `₩${Number(amount || 0).toLocaleString('en-US')}`;
const esc = value =>
  String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));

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
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat(lang, { dateStyle: 'full', timeZone: 'UTC' }).format(date)
    : day;
}

export function bookingHasStarted(row) {
  return Date.parse(`${row.date}T${row.time}+09:00`) <= Date.now();
}

export function demoExtraTerms(experience, lang) {
  return experience?.shipping
    ? localize(lang, '추가 재료와 도자기 배송 비용은 발생 시 예약 전에 별도로 안내합니다.', '追加材料や陶器の配送に費用がかかる場合は、予約前に別途ご案内します。')
    : localize(lang, '추가 주문이나 추가 재료 비용은 발생 시 예약 전에 별도로 안내합니다.', '追加注文や追加材料に費用がかかる場合は、予約前に別途ご案内します。');
}

export function demoSlots(experienceId, month, bookings = [], now = Date.now()) {
  if (!Object.hasOwn(demoExperiences, experienceId)) return [];
  const { starts, duration, place: [meeting_place, meeting_place_ja] } = demoExperiences[experienceId];
  const today = utcDay(seoulDay(now));
  const end = utcDay(monthOffset(month, 1));
  const last = new Date(today);
  last.setUTCDate(last.getUTCDate() + demoBookingDays - 1);
  const date = new Date(Math.max(+today, +utcDay(month)));
  const slots = [];

  for (; date < end && date <= last; date.setUTCDate(date.getUTCDate() + 1)) {
    const day = isoDay(date);
    for (const time of starts) {
      const starts_at = `${day}T${time}:00+09:00`;
      const start = Date.parse(starts_at);
      if (start <= now) continue;

      const id = `${experienceId}-${day}-${time.replace(':', '')}`;
      const confirmed = bookings.filter(row => row.slotId === id && row.status === 'confirmed')
        .reduce((sum, row) => sum + row.people, 0);
      slots.push({
        id, starts_at, ends_at: new Date(start + duration * 60000).toISOString(),
        meeting_place, meeting_place_ja, capacity: demoSessionCapacity,
        remaining: Math.max(0, demoSessionCapacity - confirmed),
      });
    }
  }
  return slots;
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
    const status = available
      ? localize(lang, '예약 가능', '予約可')
      : sessions
        ? localize(lang, '마감', '満席')
        : localize(lang, '일정 없음', '開催なし');
    const tag = sessions ? `<span class="booking-day-mark ${available ? 'has-space' : 'is-full'}" aria-hidden="true"></span>` : '';
    return `<button type="button" id="booking-day-${day}" class="booking-day" data-booking-action="day" data-value="${day}"
      aria-label="${esc(formatBookingDay(day, lang))} ${status}" aria-pressed="${date === day}"${sessions ? '' : ' disabled'}>${number}${tag}</button>`;
  });
  return `<div class="booking-days">${weekdays.map(day => `<span class="booking-weekday">${day}</span>`).join('')}
    ${'<span aria-hidden="true"></span>'.repeat(firstDay)}${days.join('')}</div>`;
}

export function bookingCalendar(draft, lang, accountStep, sending, experience) {
  const { month, date, slotId, people, slots, error } = draft;
  const label = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utcDay(month));
  const sessions = slots?.filter(slot => slotDay(slot) === date) ?? [];
  const selected = sessions.find(slot => slot.id === slotId && slot.remaining >= people);
  const tr = (ko, ja) => localize(lang, ko, ja);
  const unitPrice = experience?.price || 0;
  const totalPrice = unitPrice * Number(people || 1);
  const includedText = experience?.included ? experience.included[lang === 'ja' ? 1 : 0] : '';

  const submitLabel = {
    checkout: tr('신청·결제로 계속', '申し込み・お支払いへ'),
    login: tr(`로그인하고 ${formatWon(totalPrice)} 예약 신청`, `ログインして ${formatWon(totalPrice)} で予約申込`),
    profile: tr(`프로필 설정하고 ${formatWon(totalPrice)} 예약 신청`, `プロフィール設定して ${formatWon(totalPrice)} で予約申込`),
    book: tr(`${formatWon(totalPrice)} 예약 신청하기`, `${formatWon(totalPrice)} で予約を申し込む`),
  }[accountStep];

  const times = sessions
    .map(slot => {
      const available = slot.remaining >= people;
      const remaining = slot.capacity ? `${slot.remaining}/${slot.capacity}` : slot.remaining;
      const detail = !slot.remaining
        ? tr('마감', '満席')
        : tr(`잔여 ${remaining}자리`, `残り${slot.remaining}席`);
      return `<button type="button" id="booking-slot-${esc(slot.id)}" class="booking-time" data-booking-action="slot" data-value="${esc(slot.id)}"
        aria-pressed="${slotId === slot.id}"${available ? '' : ' disabled'}>
        <strong>${slotTime(slot.starts_at)}–${slotTime(slot.ends_at)}</strong><span>${detail}</span></button>`;
    })
    .join('');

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
    ${
      error
        ? `<p class="booking-feedback" role="status">${tr('일정을 불러오지 못했어요.', '日程を読み込めませんでした。')}</p><button class="secondary" type="button" data-booking-action="retry">${tr('다시 시도', '再試行')}</button>`
        : !slots
          ? `<p class="booking-feedback" role="status">${tr('일정을 불러오고 있어요.', '日程を読み込んでいます。')}</p>`
          : !slots.length
            ? `<p class="booking-feedback" role="status">${tr('이번 달에 열린 일정이 없어요. 다른 달을 확인해 주세요.', '今月は開催予定がありません。別の月をご確認ください。')}</p>`
            : ''
    }
    ${
      sessions.length
        ? `<div class="booking-sessions">
      <div class="booking-session-heading">
        <h2>${esc(formatBookingDay(date, lang))}</h2>
        <label for="booking-people">${tr(`인원 (최대 ${demoSessionCapacity}명)`, `人数（最大${demoSessionCapacity}名）`)}</label>
        <select id="booking-people" name="people">
          ${Array.from({ length: demoSessionCapacity }, (_, index) => index + 1)
            .map(n => `<option value="${n}"${people === n ? ' selected' : ''}>${tr(`${n}명`, `${n}名`)}</option>`)
            .join('')}
        </select>
      </div>
      ${times}
      ${
        sessions.some(slot => slot.remaining >= people)
          ? ''
          : `<p class="booking-feedback" role="status">${tr('선택한 인원으로 예약 가능한 회차가 없어요. 다른 인원이나 날짜를 선택해 주세요.', '選択した人数で予約できる回がありません。別の人数または日付を選んでください。')}</p>`
      }
    </div>`
        : ''
    }
    ${
      unitPrice
        ? `<div class="panel apply-price-box" aria-live="polite">
      <div class="plan-row"><span>${tr('1인 참가비 × 인원', '1名参加費 × 人数')}</span><strong>${formatWon(unitPrice)} × ${people}${tr('명', '名')}</strong></div>
      ${includedText ? `<div class="plan-row"><span>${tr('기본 포함 항목', '含まれるもの')}</span><strong>${esc(includedText)}</strong></div>` : ''}
      <div class="plan-row apply-total-row"><span>${tr('참가비 합계', '参加費合計')}</span><strong class="apply-total-price">${formatWon(totalPrice)}</strong></div>
    </div>`
        : ''
    }
    <p class="notice" style="margin:0">${esc(demoExtraTerms(experience, lang))}</p>
    <button id="booking-submit" class="primary wide" type="submit"${!selected || sending ? ' disabled' : ''}>${sending ? tr('신청 중…', '申請中…') : submitLabel}</button>
  </form>`;
}

export function paymentPreview(booking, experience, lang) {
  const tr = (ko, ja) => localize(lang, ko, ja);
  const complete = booking.status === 'confirmed';
  const unitPrice = formatWon(booking.unitPrice);
  const total = formatWon(booking.totalPrice);
  return `<section class="screen narrow booking-screen">
    ${complete ? '' : `<button class="back" data-action="back">${tr('일정·인원 변경', '日程・人数を変更')}</button>`}
    <p class="booking-demo-label">${tr('결제 데모', '決済デモ')}</p>
    <h1 aria-live="polite">${complete ? tr('데모 예약이 완료됐어요', 'デモ予約が完了しました') : tr('예약 신청 및 결제', '予約申し込みとお支払い')}</h1>
    <div class="booking-ticket">
      ${complete ? `<span class="booking-status confirmed">${tr('데모 예약 확정', 'デモ予約確定')}</span>` : ''}
      <h2>${esc(tr(...experience.title))}</h2>
      <p>${esc(formatBookingDay(booking.date, lang))} · ${esc(booking.time.slice(0, 5))}–${esc(booking.endTime)} · ${tr(`${booking.people}명`, `${booking.people}名`)}</p>
      <p class="booking-inclusions">${tr('참가비에 포함', '参加費に含まれるもの')} · ${tr('한국인 진행자와 함께하는 체험', '韓国人ホストと一緒に楽しむ体験')}, ${esc(tr(...experience.included))}</p>
    </div>
    <dl class="booking-costs">
      <div><dt>${tr('1인 참가비', '1人あたりの参加費')}</dt><dd>${esc(unitPrice)} × ${booking.people}</dd></div>
      <div><dt>${tr('참가비 합계', '参加費合計')}</dt><dd>${esc(total)}</dd></div>
      <div><dt>${tr('실제 청구 금액', '実際の請求額')}</dt><dd>₩0</dd></div>
    </dl>
    <p class="booking-feedback">${complete ? tr('모의 결제를 완료했어요.', '模擬決済が完了しました。') : esc(demoExtraTerms(experience, lang))}</p>
    ${complete ? `<button class="primary wide" data-go="applications">${tr('신청·예약 내역 보기', '申請・予約履歴を見る')}</button>`
      : `<button class="primary wide" data-booking-action="pay">${tr('신청 및 모의 결제하기', '申し込んで模擬決済する')}</button>`}
  </section>`;
}
