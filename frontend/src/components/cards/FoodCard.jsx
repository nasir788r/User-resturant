import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Clock, Flame } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import Badge from '../ui/Badge';
import FoodPhoto from './FoodPhoto';
import { formatPrice } from '../../utils/currency';

export default function FoodCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    addItem(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="food-card-motion h-full"
    >
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#F97316]/10 bg-[#FAF7F2] shadow-sm transition-all hover:border-[#F97316]/45 hover:shadow-xl hover:shadow-black/20">
        <Link to={`/menu/${product.slug}`} className="relative block h-56 overflow-hidden sm:h-60 lg:h-64" aria-label={`View ${product.name} details`}>
          <FoodPhoto
            product={product}
            className="h-full w-full transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            {product.isVeg !== undefined && (
              <span className={`inline-flex h-6 items-center gap-1.5 rounded-full bg-white/95 px-2 text-[10px] font-semibold ${product.isVeg ? 'text-emerald-800' : 'text-red-800'}`}>
                <span className={`h-2 w-2 rounded-full ${product.isVeg ? 'bg-emerald-600' : 'bg-red-600'}`} />
                {product.isVeg ? 'Veg' : 'Non-veg'}
              </span>
            )}
            {product.isSpicy && (
              <Badge variant="orange" className="!border-[#F97316]/30 !bg-[#171717]/90 !text-[#FDBA74]"><Flame className="h-3 w-3" /> Spicy</Badge>
            )}
          </div>
          {product.category?.name && (
            <span className="absolute bottom-3 left-3 rounded-full bg-[#171717]/85 px-3 py-1 text-xs font-medium text-[#FAF7F2] backdrop-blur">
              {product.category.name}
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="mb-1 flex items-start justify-between gap-2">
            <h2 className="font-serif text-xl leading-tight sm:text-2xl">
              <Link to={`/menu/${product.slug}`} className="text-[#171717] transition-colors hover:text-[#F97316]">
              {product.name}
              </Link>
            </h2>
          </div>
          <p className="mb-3 line-clamp-2 text-sm leading-6 text-[#57534E]">{product.description}</p>

          <div className="mb-4 flex items-center gap-3 text-xs text-[#78716C]">
            {product.prepTime && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#F97316]" />
                {product.prepTime} min
              </span>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#171717]/10 pt-3">
            <div>
              <span className="text-lg font-bold text-[#171717]">
                {formatPrice(product.basePrice, product.currency || 'USD')}
              </span>
              {product.samplePrice && <span className="mt-0.5 block text-[10px] text-[#78716C]">Sample price</span>}
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#F97316] px-4 py-2 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#EA6C0A]"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              {added ? 'Added' : 'Add'}
            </button>
          </div>
          {added && <p className="mt-2 text-right text-xs font-medium text-emerald-800" role="status">{product.name} added to cart.</p>}
        </div>
      </article>
    </motion.div>
  );
}
