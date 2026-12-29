import { getAdminWebsiteContent } from '../services/adminWebsite.client.js';

const validators = {
  footer: data => data && typeof data === 'object' && ['restaurantDescription', 'copyrightText', 'facebookUrl', 'instagramUrl', 'tiktokUrl', 'youtubeUrl'].every(key => Object.hasOwn(data, key)),
  contact: data => data && typeof data === 'object' && ['phone', 'whatsapp', 'email', 'address', 'googleMapsUrl', 'openingTime', 'closingTime', 'workingDays'].every(key => Object.hasOwn(data, key)) && Array.isArray(data.workingDays),
  popup: data => data === null || (typeof data === 'object' && ['id', 'type', 'title', 'description', 'imageUrl', 'buttonText', 'buttonUrl', 'backgroundColor', 'textColor', 'buttonColor', 'startAt', 'expiresAt', 'isActive'].every(key => Object.hasOwn(data, key))),
};

function handler(resource) {
  return async (req, res, next) => {
    try {
      const data = await getAdminWebsiteContent(resource);
      if (!validators[resource](data)) return res.status(502).json({ success: false, message: 'Website content service unavailable' });
      res.json({ success: true, data });
    } catch (error) {
      res.status(error.status || 503).json({ success: false, message: 'Website content service unavailable' });
    }
  };
}

export const getWebsiteFooter = handler('footer');
export const getWebsiteContact = handler('contact');
export const getWebsitePopup = handler('popup');
