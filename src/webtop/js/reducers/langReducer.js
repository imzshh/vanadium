import langZhCN from '../lang/zh-cn';

export function lang(state, action) {
  switch(action.type) {
    case 'switchLang':
      return langZhCN;
    default:
      return state || langZhCN;
  }
}
