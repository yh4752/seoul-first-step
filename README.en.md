# Seoul First Step

**Take your first step into everyday Seoul.**

Seoul First Step helps Japanese travelers book small-group activities with a Korean host. It is designed for short trips, whether it is a traveler’s first time in Seoul or a return visit.

**DigiMan Hackathon · Team 5** · [Demo in Japanese](https://seoul-first-step.vercel.app/?preview=1&lang=ja#discover) · [한국어](README.md) · [日本語](README.ja.md)

## Why we built it

Finding a place on a map does not always make it easy to walk in. We felt that ourselves in Japan when we found Ramen Jiro but hesitated because we did not know how to order.

We asked six Japanese people who had lived in Seoul for at least three months about their favorite memories. Five recalled moments with other people, including meeting friends, getting help from someone nearby, or being looked after at a shop they visited regularly. That small survey inspired us to design activities that let short-stay travelers share everyday moments with locals.

## What travelers can do

Share a meal at a neighborhood restaurant, order snacks at a market, or make a key ring in a workshop. **At a Hongdae PC café, the host shows you how to order ramyeon from your seat, then joins your team for a game.**

1. Check what the activity includes, how it works, and which languages the host uses.
2. Pick a date and time in Seoul time and request a booking for one to four people.
3. Once the booking is confirmed, check the meeting point and join the Korean host.

## Who it is for

We focus on Japanese travelers who plan their own short trips, want to try something local, and hesitate because they are unsure how it works or have no one to go with. We plan to start by recruiting Korean hosts who live in Seoul and can guide guests in Japanese.

Japan accounted for about 2.86 million visits to Seoul in 2025. If 20% of those visits involve interest in local activities, and 25% of that group hesitate over how to participate or who to go with, the **Fermi estimate is about 143,000 visits per year**. Both percentages are planning assumptions. [Seoul’s 2025 tourism annual report](https://ms.smc.seoul.kr/attach/record/SEOUL/appendix/a11/A0071544.pdf?time=20260616143608)

## Pilot and business model

| Item | Plan |
| --- | --- |
| Pilot | Three sessions a week for the first eight weeks. Track bookings, cancellations, and traffic from Japanese-language search and accommodation partnerships |
| Sample price | **KRW 29,000 per person** for the Hongdae PC café, including 90 minutes of PC time, one bowl of ramyeon, and host guidance. The pilot price draws on published prices at a Hongdae venue |
| KRW 100 million annual scenario | 76 paid spots per week × KRW 28,656.25 average payment × 48 weeks = **KRW 104,538,000** |
| Required reach | About 72,960 qualifying trips per year would need to see the experience page, assuming 5% purchase one spot |
| Platform revenue | **KRW 20,907,600** before operating costs, assuming a 20% commission |

The KRW 100 million target is **annual booking volume after refunds** once operations scale. We plan to add sessions based on the pilot results. At scale, we aim to fill 76 of 128 weekly spots across 32 sessions, or about 59%.

## What is built

The app supports browsing, saving, and viewing experiences in Korean and Japanese. Supabase handles email authentication, schedule queries, booking requests, approvals, cancellations, and capacity checks. Some chat and community content, along with preview ratings, is illustrative. The [booking and payment demo](https://seoul-first-step.vercel.app/?preview=1&lang=ja#discover) charges **KRW 0**.

Run this from the repository root with Python 3 available.

```bash
npm run dev:web
```

[Local demo](http://127.0.0.1:8080/?preview=1&lang=ja#discover) · [Development and operations setup in Korean](README.md#supabase-설정과-운영)
