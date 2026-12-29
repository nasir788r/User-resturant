import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock3, Flame, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import Badge from '../../components/ui/Badge';
import FoodPhoto from '../../components/cards/FoodPhoto';
import api from '../../services/api';
import { formatPrice } from '../../utils/currency';

export default function DishDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setProduct(null);
    setSelectedAddons([]);
    setQuantity(1);
    setAdded(false);

    api.get(`/products/${encodeURIComponent(slug)}`)
      .then(response => {
        if (!response.data?.success || !response.data?.product) {
          throw new Error('Dish details are unavailable.');
        }
        if (!active) return;
        const dish = response.data.product;
        setProduct(dish);
        setSelectedVariant(dish.variants?.find(variant => variant.isDefault) || dish.variants?.[0] || null);
      })
      .catch(requestError => {
        if (active) setError(requestError.message || 'We could not load this dish.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [slug]);

  const toggleAddon = (addon) => {
    setSelectedAddons(current => (
      current.some(item => item.id === addon.id)
        ? current.filter(item => item.id !== addon.id)
        : [...current, addon]
    ));
    setAdded(false);
  };

  const price = Number(selectedVariant?.price ?? product?.basePrice ?? 0)
    + selectedAddons.reduce((sum, addon) => sum + Number(addon.price), 0);

  const handleAddToCart = () => {
    addItem(product, quantity, selectedVariant, selectedAddons);
    setAdded(true);
  };

  if (loading) {
    return (
      <div className="min-h-[65vh] bg-[#FAF7F2] px-4 py-28">
        <div className="mx-auto grid max-w-6xl animate-pulse gap-8 md:grid-cols-2">
          <div className="h-80 rounded-3xl bg-[#171717]/10 sm:h-[480px]" />
          <div className="space-y-5 py-5">
            <div className="h-5 w-32 rounded bg-[#171717]/10" />
            <div className="h-10 w-3/4 rounded bg-[#171717]/10" />
            <div className="h-24 rounded bg-[#171717]/10" />
            <div className="h-12 w-full rounded bg-[#171717]/10" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#FAF7F2] px-4 pt-20 text-center">
        <h1 className="text-2xl font-bold text-[#171717]">Dish unavailable</h1>
        <p className="mt-3 max-w-md text-[#78716C]">{error || 'We could not find this dish.'}</p>
        <Link to="/menu" className="mt-6 rounded-full bg-[#F97316] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#EA6C0A]">
          Back to menu
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-clip bg-[#FAF7F2] pt-20">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Link to="/menu" className="mb-6 inline-flex items-center gap-2 font-medium text-[#78716C] transition-colors hover:text-[#F97316]">
          <ArrowLeft className="h-4 w-4" /> Back to menu
        </Link>

        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid overflow-hidden rounded-3xl border border-[#171717]/5 bg-white shadow-sm md:grid-cols-2"
        >
          <div className="relative min-h-[300px] bg-[#171717]/5 sm:min-h-[440px]">
            <FoodPhoto product={product} className="absolute inset-0 h-full w-full" />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              {product.category?.name && <Badge variant="dark">{product.category.name}</Badge>}
              {product.isVeg && <Badge variant="green">Vegetarian</Badge>}
              {product.isSpicy && <Badge variant="orange"><Flame className="mr-1 h-3 w-3" />Spicy</Badge>}
            </div>
          </div>

          <div className="p-5 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#78716C]">
              {product.prepTime && (
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="h-4 w-4" /> Ready in about {product.prepTime} min
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-bold text-[#171717] sm:text-4xl">{product.name}</h1>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-[#78716C]">
              {product.description || 'More details about this dish are not available yet.'}
            </p>

            {product.variants?.length > 0 && (
              <fieldset className="mt-7">
                <legend className="mb-3 font-semibold text-[#171717]">Choose an option</legend>
                <div className="space-y-2">
                  {product.variants.map(variant => (
                    <label key={variant.id} className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition-colors ${selectedVariant?.id === variant.id ? 'border-[#F97316] bg-[#F97316]/5' : 'border-[#171717]/10 hover:border-[#F97316]/50'}`}>
                      <span className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="dish-variant"
                          checked={selectedVariant?.id === variant.id}
                          onChange={() => { setSelectedVariant(variant); setAdded(false); }}
                          className="accent-[#F97316]"
                        />
                        <span className="font-medium text-[#171717]">{variant.name}</span>
                      </span>
                      <span className="font-semibold text-[#171717]">{formatPrice(variant.price, product.currency || 'USD')}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {product.addons?.length > 0 && (
              <fieldset className="mt-7">
                <legend className="mb-3 font-semibold text-[#171717]">Add something extra</legend>
                <div className="space-y-2">
                  {product.addons.map(addon => (
                    <label key={addon.id} className="flex cursor-pointer items-center justify-between rounded-xl border border-[#171717]/10 p-3 transition-colors hover:border-[#F97316]/50">
                      <span className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={selectedAddons.some(item => item.id === addon.id)}
                          onChange={() => toggleAddon(addon)}
                          className="h-4 w-4 accent-[#F97316]"
                        />
                        <span className="text-sm font-medium text-[#171717]">{addon.name}{addon.isRequired ? ' (required)' : ''}</span>
                      </span>
                      <span className="text-sm font-semibold text-[#171717]">+{formatPrice(addon.price, product.currency || 'USD')}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}


            <div className="mt-8 border-t border-[#171717]/10 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-2xl font-bold text-[#171717]">{formatPrice(price, product.currency || 'USD')}</span>
                <div className="inline-flex items-center rounded-full border border-[#171717]/10">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(current => Math.max(1, current - 1))} className="rounded-l-full p-3 text-[#171717] transition-colors hover:bg-[#FAF7F2]">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-10 text-center font-semibold text-[#171717]" aria-live="polite">{quantity}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(current => Math.min(20, current + 1))} className="rounded-r-full p-3 text-[#171717] transition-colors hover:bg-[#FAF7F2]">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <button type="button" onClick={handleAddToCart} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F97316] px-6 py-3.5 font-semibold text-white transition-colors hover:bg-[#EA6C0A]">
                <ShoppingCart className="h-4 w-4" /> Add to cart · {formatPrice(price * quantity, product.currency || 'USD')}
              </button>
              {product.samplePrice && <p className="mt-2 text-center text-xs text-[#78716C]">Editable sample price in PKR; confirm current pricing with the restaurant.</p>}
              {added && <p className="mt-3 text-center text-sm font-medium text-emerald-700" role="status">{quantity} {quantity === 1 ? 'item' : 'items'} added to your cart.</p>}
            </div>
          </div>
        </motion.article>
      </div>
    </div>
  );
}
