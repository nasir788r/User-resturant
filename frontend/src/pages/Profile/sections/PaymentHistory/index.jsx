import { formatPrice } from '../../../../utils/currency';

export default function PaymentHistory({ orderPayments, reservationPayments }) {
  return (
    <div className="mt-7 grid gap-6 sm:grid-cols-2">
      {[
        ['Food order payments', orderPayments, payment => `Order · ${payment.order.status}`],
        ['Reservation payments', reservationPayments, payment => `Reservation · ${payment.reservation.status}`],
      ].map(([title, payments, description]) => (
        <section key={title}>
          <h3 className="font-semibold">{title}</h3>
          {payments.length ? <ul className="mt-3 space-y-2">{payments.slice(0, 5).map(payment => <li key={payment.id} className="flex justify-between gap-3 text-sm"><span className="text-white/60">{description(payment)} · {payment.status}</span><span>{formatPrice(payment.amount, 'PKR')}</span></li>)}</ul> : <p className="mt-2 text-sm text-white/50">No payment history yet.</p>}
        </section>
      ))}
    </div>
  );
}
