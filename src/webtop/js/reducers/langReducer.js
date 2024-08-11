import langZhCN from '../lang/zh-cn';
import langEnUs from '../lang/en-us';

export function lang(state, action) {
    switch (action.type) {
        case 'switchLanguage':
            return getLanguageData(state, action.langType);
        default:
            return state || langZhCN;
    }
}

function getLanguageData(state, langType) {
    switch (langType) {
        case 'language-chinese':
            return langZhCN;
        case 'language-english':
            return langEnUs;
        default:
            return state || langZhCN;
    }
}
