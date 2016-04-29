export function isUndefined(obj) {
  return typeof obj === 'undefined';
}

export function isFunction(obj) {
  return typeof obj === 'function';
}

export function isArray(obj) {
  return obj instanceof Array;
}

export function getFunctionName(fn) {
  if (fn.name) {
    return fn.name;
  }

  let ret = fn.toString();
  ret = ret.substr('function '.length);
  ret = ret.substr(0, ret.indexOf('('));
  return ret;
}