import Link from 'next/link';
import GuideArticle, { type GuideMeta } from '../GuideArticle';

const meta: GuideMeta = {
  slug: 'when-to-buy',
  title: 'When to buy on Amazon: a month-by-month calendar',
  description:
    'The yearly rhythm of Amazon sales: which months tend to bring the best prices on TVs, laptops, appliances, clothing and more, and how to use it.',
  updated: '2026-11-26',
  readMinutes: 7,
};

export const metadata = { title: meta.title, description: meta.description };

const MONTHS: { month: string; text: string }[] = [
  {
    month: 'January',
    text: 'Post-holiday clearance on winter clothing and holiday decorations. Fitness equipment and kitchen gadgets get pushed for New Year resolutions. New TV models are announced at the CES trade show, which starts the slow slide of last year’s models.',
  },
  {
    month: 'February',
    text: 'TVs and soundbars are promoted ahead of the Super Bowl. Presidents’ Day weekend brings sales on mattresses, furniture and large appliances.',
  },
  {
    month: 'March',
    text: 'A quieter month. Winter clothing and outerwear are still being cleared, and some brands hold spring sales on vacuums and home goods.',
  },
  {
    month: 'April',
    text: 'Spring cleaning season: vacuums, robot vacuums and storage. Last year’s TVs often keep dropping as new models reach shelves.',
  },
  {
    month: 'May',
    text: 'Memorial Day weekend (late May) is one of the bigger sale periods for mattresses, appliances, grills and outdoor furniture.',
  },
  {
    month: 'June',
    text: 'Father’s Day deals on tools, grills and gadgets. Some retailers start “early” summer sales ahead of Amazon’s July event, so watch prices on anything you’re planning to buy.',
  },
  {
    month: 'July',
    text: 'Prime Day, Amazon’s biggest summer event, usually lands in July and is for Prime members. Amazon’s own devices (Echo, Kindle, Fire TV, Ring) are typically at or near their lowest prices of the year. Competing stores run their own sales at the same time.',
  },
  {
    month: 'August',
    text: 'Back-to-school: laptops, tablets, backpacks, headphones and dorm basics. Summer goods like fans, pools and patio furniture start to be cleared.',
  },
  {
    month: 'September',
    text: 'Labor Day sales on mattresses and appliances. New phones are usually announced this month, which pushes down prices on previous models and older accessories.',
  },
  {
    month: 'October',
    text: 'In recent years Amazon has held a second Prime members’ event in October (Prime Big Deal Days), which gives an early preview of holiday pricing.',
  },
  {
    month: 'November',
    text: 'Black Friday and Cyber Monday bring the widest range of discounts of the year, especially on TVs, electronics, toys and small kitchen appliances. Many headline prices match, rather than beat, the Prime Day lows, so check the price history before assuming it’s the best of the year.',
  },
  {
    month: 'December',
    text: 'Deals continue until shipping cut-off dates, then shift to after-Christmas clearance. Gift cards received over the holidays meet January’s sales.',
  },
];

export default function WhenToBuyGuide() {
  return (
    <GuideArticle meta={meta}>
      <p>
        Most categories follow a yearly pattern: prices drop around the same events and model launches every year. If you
        know the pattern, you can often save more by waiting a few weeks than by jumping on today&apos;s &ldquo;limited
        time&rdquo; offer. Exact dates move each year, so treat this as a guide to <em>when to start watching</em>, and
        let the price history on each deal tell you when the price is actually low.
      </p>

      <h2>The year at a glance</h2>
      {MONTHS.map(({ month, text }) => (
        <div key={month}>
          <h3>{month}</h3>
          <p>{text}</p>
        </div>
      ))}

      <h2>Three patterns that matter more than the calendar</h2>
      <h3>1. New models push old ones down</h3>
      <p>
        When a new version of a product launches, the previous one usually gets cheaper over the following months. For
        TVs, phones, laptops, headphones and robot vacuums, last year&apos;s model at a lower price is often the best
        value, and the differences are usually small.
      </p>
      <h3>2. Seasonal goods are cheapest out of season</h3>
      <p>
        Coats are cheapest after winter, fans and pools after summer, and grills after Labor Day. If you can buy ahead,
        you pay less.
      </p>
      <h3>3. Big events set the floor</h3>
      <p>
        Prime Day and Black Friday tend to set the lowest prices of the year for popular products. A price that matches
        one of those lows between events is a good deal. A price well above them usually means it&apos;s worth waiting.
      </p>

      <h2>Putting it together</h2>
      <ol>
        <li>Decide what you need and roughly when.</li>
        <li>Check this calendar for the next likely sale for that category.</li>
        <li>
          Open the deal and look at its price history. If today&apos;s price is at or near the lowest tracked price, the
          wait may not be worth it. Our <Link href="/guides/price-history">price history guide</Link> explains how to read
          the chart.
        </li>
      </ol>
    </GuideArticle>
  );
}
