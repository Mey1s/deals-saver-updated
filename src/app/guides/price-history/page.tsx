import Link from 'next/link';
import GuideArticle, { type GuideMeta } from '../GuideArticle';

const meta: GuideMeta = {
  slug: 'price-history',
  title: 'How to read a price history chart (and spot an inflated list price)',
  description:
    'What the "% off" on Amazon is really measured against, how to read a price history chart, and how to decide whether to buy now or wait.',
  updated: '2026-11-26',
  readMinutes: 7,
};

export const metadata = { title: meta.title, description: meta.description };

export default function PriceHistoryGuide() {
  return (
    <GuideArticle meta={meta}>
      <p>
        A big red &ldquo;−45%&rdquo; is designed to make you act fast. But a percentage is only as honest as the number
        it&apos;s compared with. This guide shows you what that number is, how to check it against what the product has
        actually sold for, and how to turn a price chart into a simple buy-or-wait decision.
      </p>

      <h2>What the discount is measured against</h2>
      <p>
        On Amazon, the crossed-out price next to a deal is usually the <strong>list price</strong>: a reference price,
        often the manufacturer&apos;s suggested retail price. Amazon also sometimes shows a <strong>typical price</strong>{' '}
        or a <strong>was price</strong> based on what the item recently sold for. Which one appears depends on the
        product and the offer.
      </p>
      <p>
        The catch is that a list price can sit well above anything the product normally sells for. A blender with a $500
        list price that has sold for around $350 for months isn&apos;t really &ldquo;40% off&rdquo; at $299. Measured
        against its usual price, it&apos;s about 15% off. That can still be a good deal, but it&apos;s a different
        decision.
      </p>

      <h2>Reading the chart, step by step</h2>
      <ol>
        <li>
          <strong>Start with the date range.</strong> Check how long the product has been tracked. A week of history tells
          you very little, while three months shows you its normal price and its usual sale price.
        </li>
        <li>
          <strong>Find the floor.</strong> The lowest point on the chart is the best price seen in that period. On{' '}
          <Link href="/products">our deal pages</Link> it&apos;s labelled <em>Lowest tracked</em>.
        </li>
        <li>
          <strong>Find the normal price.</strong> Look for the level the line spends most of its time at. That&apos;s what
          you&apos;d pay on an ordinary day, and it&apos;s a more honest baseline than the list price.
        </li>
        <li>
          <strong>Compare today with both.</strong> At or near the floor: a strong deal. Halfway between the normal price
          and the floor: a fair deal. At the normal price with a big &ldquo;% off&rdquo; label: the label is doing the work.
        </li>
      </ol>

      <h2>Patterns worth recognising</h2>
      <h3>The one-way step down</h3>
      <p>
        A price drops and stays down for weeks. This usually means a permanent price cut, often because a newer model
        came out. There&apos;s rarely a rush, and it may step down again.
      </p>
      <h3>The short dip</h3>
      <p>
        The price drops for a few days and goes back up. This is a typical promotion, and they tend to repeat. If you
        miss one, the chart tells you roughly how often they come back.
      </p>
      <h3>The rise before the sale</h3>
      <p>
        The price climbs shortly before a big shopping event, then &ldquo;drops&rdquo; back to where it was. The chart
        makes this easy to see: the sale price is just the old normal price.
      </p>
      <h3>The flat line with a big discount</h3>
      <p>
        The price barely moves but the product is always shown at a large discount. The list price is the inflated
        number here, not the deal.
      </p>

      <h2>Things a chart can&apos;t tell you</h2>
      <ul>
        <li>
          <strong>Variants.</strong> Colours, sizes and bundles often have their own prices. Make sure the option you
          select on Amazon is the one the deal is about.
        </li>
        <li>
          <strong>Seller.</strong> The same product can be offered by Amazon and by other sellers at different prices,
          with different return terms. Check the &ldquo;Ships from&rdquo; and &ldquo;Sold by&rdquo; lines before buying.
        </li>
        <li>
          <strong>Coupons.</strong> A clippable coupon on the Amazon page lowers the price at checkout without changing the
          listed price, so the real price can be lower than any chart shows.
        </li>
      </ul>

      <h2>Buy now or wait: a simple rule</h2>
      <p>Before you open a deal, decide the most you&apos;d happily pay. Then:</p>
      <ul>
        <li>
          <strong>Buy</strong> if today&apos;s price is at or within about 5% of the lowest tracked price and below your
          limit.
        </li>
        <li>
          <strong>Wait</strong> if the chart shows regular short dips and today isn&apos;t one, unless you need it now.
        </li>
        <li>
          <strong>Skip</strong> the urgency. A countdown timer or a &ldquo;limited time&rdquo; badge doesn&apos;t change
          what the product has sold for.
        </li>
      </ul>
      <p>
        Big shopping events follow a yearly rhythm, so a well-timed wait is often a few weeks, not months. Our{' '}
        <Link href="/guides/when-to-buy">month-by-month buying calendar</Link> shows when each category tends to drop.
      </p>
    </GuideArticle>
  );
}
