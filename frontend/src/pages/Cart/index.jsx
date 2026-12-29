import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import FoodPhoto from '../../components/cards/FoodPhoto';
import { formatPrice } from '../../utils/currency';

function getLinePrice(item) {
  const addons = item.addons?.reduce((sum, addon) => sum + (Number(addon.price) || 0), 0) || 0;
  return (Number(item.price) || 0) + addons;
}

export default function Cart() {
  const { items, removeItem, updateQuantity, clearCart } = useCart();
  const currencyTotals = items.reduce((totals, item) => {
    const currency = item.product?.currency || 'PKR';
    totals.set(currency, (totals.get(currency) || 0) + getLinePrice(item) * (Number(item.quantity) || 0));
    return totals;
  }, new Map());

  return (
    <main className="min-h-screen bg-[#171717] px-4 pb-16 pt-28 text-[#FAF7F2] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#F97316]">Your selections</p>
            <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Your Cart</h1>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/75 transition-colors hover:border-red-400/60 hover:text-red-300"
            >
              <Trash2 className="h-4 w-4" /> Clear cart
            </button>
          )}
        </header>

        {items.length === 0 ? (
          <section className="rounded-3xl border border-white/10 bg-[#211f1d] px-5 py-16 text-center sm:py-20">
            <ShoppingBag className="mx-auto h-14 w-14 text-[#F97316]" />
            <h2 className="mt-5 text-2xl font-semibold">Your cart is empty</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/60">Explore the menu and add something delicious to get started.</p>
            <Link to="/menu" className="mt-7 inline-flex rounded-full bg-[#F97316] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#EA6C0A]">
              Browse menu
            </Link>
          </section>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <section aria-label="Items in your cart" className="space-y-4">
              {items.map(item => {
                const currency = item.product?.currency || 'PKR';
                const unitPrice = getLinePrice(item);
                return (
                  <article key={item.key} className="grid gap-4 rounded-2xl border border-white/10 bg-[#211f1d] p-4 sm:grid-cols-[132px_minmax(0,1fr)] sm:items-center">
                    <FoodPhoto
                      product={item.product}
                      className="h-32 w-full rounded-xl sm:w-32"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-semibold text-[#FAF7F2]">{item.product?.name || 'Menu item'}</h2>
                          {item.product?.category?.name && <p className="mt-1 text-xs text-white/50">{item.product.category.name}</p>}
                          {item.variant?.name && <p className="mt-1 text-xs text-white/60">{item.variant.name}</p>}
                          {item.addons?.length > 0 && <p className="mt-1 text-xs text-white/60">Extras: {item.addons.map(addon => addon.name).join(', ')}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.product?.name || 'item'} from cart`}
                          className="rounded-full p-2 text-white/55 transition-colors hover:bg-red-400/10 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-full border border-white/15">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            aria-label={`Decrease ${item.product?.name || 'item'} quantity`}
                            className="rounded-l-full p-2.5 text-white/75 transition-colors hover:bg-white/10"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="min-w-10 text-center text-sm font-semibold" aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            aria-label={`Increase ${item.product?.name || 'item'} quantity`}
                            className="rounded-r-full p-2.5 text-white/75 transition-colors hover:bg-white/10"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-[#FDBA74]">{formatPrice(unitPrice * item.quantity, currency)}</p>
                          {item.quantity > 1 && <p className="mt-0.5 text-xs text-white/50">{formatPrice(unitPrice, currency)} each</p>}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="rounded-2xl border border-white/10 bg-[#211f1d] p-5 lg:sticky lg:top-28">
              <h2 className="text-lg font-semibold">Order summary</h2>
              <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
                {[...currencyTotals.entries()].map(([currency, subtotal]) => (
                  <div key={currency} className="flex justify-between gap-4 text-sm">
                    <span className="text-white/65">{currencyTotals.size > 1 ? `Subtotal (${currency})` : 'Subtotal'}</span>
                    <span className="font-semibold">{formatPrice(subtotal, currency)}</span>
                  </div>
                ))}
                <p className="text-xs leading-5 text-white/45">Your order total is recalculated using current restaurant menu prices at checkout.</p>
              </div>
              <Link to="/checkout" className="mt-4 inline-flex w-full justify-center rounded-full bg-[#F97316] px-5 py-3 font-semibold text-white transition-colors hover:bg-[#EA6C0A]">
                Continue to checkout
              </Link>
              <Link to="/menu" className="mt-6 inline-flex w-full justify-center rounded-full bg-[#F97316] px-5 py-3 font-semibold text-white transition-colors hover:bg-[#EA6C0A]">
                Continue browsing
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
