import { Router } from 'express';
import { getProducts, getProductBySlug, getCategories } from '../controllers/product.controller.js';
import { validateQuery } from '../middleware/validate.js';
import { productQuerySchema } from '../validators/product.js';

const router = Router();

router.get('/', validateQuery(productQuerySchema), getProducts);
router.get('/:slug', getProductBySlug);

export default router;
