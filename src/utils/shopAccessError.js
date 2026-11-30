const unavailableMessage = 'This shop is currently unavailable.';

// apiManager normalizes Axios failures before the shop lookup receives them.
export const isShopUnavailable = error => [
  error?.message,
  error?.details?.message,
  error?.response?.data?.message,
].some(message => typeof message === 'string' && (
  message === unavailableMessage || message.startsWith('SHOP_UNAVAILABLE:')
));

export const getShopErrorPath = error => isShopUnavailable(error)
  ? '/error?reason=shop-unavailable'
  : '/error';
