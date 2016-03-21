export function isUndefined(obj) {
  return typeof obj === 'undefined';
}

export function isFunction(obj) {
  return typeof obj === 'function';
}

export function isArray(obj) {
  return obj instanceof Array;
}