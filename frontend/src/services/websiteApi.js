import api from './api';

const requests = new Map();
const cache = new Map();
const cacheMs = 60000;

function getContent(resource) {
  const saved = cache.get(resource);
  if (saved && Date.now() - saved.time < cacheMs) return saved.error ? Promise.reject(saved.error) : Promise.resolve(saved.data);
  if (requests.has(resource)) return requests.get(resource);
  const request = api.get(`/website/${resource}`).then(response => {
    cache.set(resource, { data: response.data.data, time: Date.now() });
    return response.data.data;
  }).catch(error => { cache.set(resource, { error, time: Date.now() }); throw error; }).finally(() => requests.delete(resource));
  requests.set(resource, request);
  return request;
}
export const getWebsiteFooter = () => getContent('footer');
export const getWebsiteContact = () => getContent('contact');
export const getWebsitePopup = () => getContent('popup');
