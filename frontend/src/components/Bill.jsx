import { money } from '../utils.js';

function Row({ label, value, className = '' }) {
  return <div className={`flex justify-between py-0.5 ${className}`}><span>{label}</span><span>{value}</span></div>;
}

export default function Bill({ bill }) {
  return (
    <div className="text-sm text-stone-600">
      <Row label="Item total" value={money(bill.item_total)} />
      {bill.discount > 0 && <Row label={`Coupon ${bill.coupon_code}`} value={'-' + money(bill.discount)} className="text-green-600" />}
      <Row label="Restaurant packaging" value={money(bill.packaging)} />
      <Row label={`Delivery fee (${bill.distance_km} km)`} value={money(bill.delivery_fee)} />
      {bill.delivery_waived > 0 && <Row label="Free delivery saving" value={money(bill.delivery_waived)} className="text-green-600" />}
      <Row label="Platform fee" value={money(bill.platform_fee)} />
      <Row label="Handling fee" value={money(bill.handling_fee)} />
      {bill.small_order_fee > 0 && <Row label="Small order fee" value={money(bill.small_order_fee)} />}
      <Row label="GST on food (5%)" value={money(bill.gst_food)} />
      <Row label="GST on fees (18%)" value={money(bill.gst_service)} />
      {bill.tip > 0 && <Row label="Delivery tip" value={money(bill.tip)} />}
      {bill.round_off !== 0 && <Row label="Round off" value={money(bill.round_off)} />}
      <Row label="To pay" value={money(bill.total)} className="mt-2 border-t border-dashed pt-2 text-base font-extrabold text-stone-900" />
    </div>
  );
}
