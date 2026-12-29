import { Router } from 'express';
import { getWebsiteContact, getWebsiteFooter, getWebsitePopup } from '../controllers/website.controller.js';

const router = Router();
router.get('/footer', getWebsiteFooter);
router.get('/contact', getWebsiteContact);
router.get('/popup', getWebsitePopup);
export default router;
