import langZhCN from '../lang/zh-cn';
import english from '../lang/english';

export function lang(state, action) {
  switch(action.type) {
    case 'language-chinese':
      return langZhCN;
    case 'language-english':
      return english;
    default:
      return state || langZhCN;
  }
}