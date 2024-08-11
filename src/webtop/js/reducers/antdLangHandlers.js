/**
 * Created by benyue.liu on 2017/4/21.
 */
import enUS from 'antd/lib/locale-provider/en_US';

export function antdLang(state, action) {
    switch (action.type) {
        case 'switchLanguage':
            return getAntdLanguageData(state, action.langType);
        default:
            return state || 'zh-cn';
    }
}

function getAntdLanguageData(state, langType) {
    switch (langType) {
        case 'language-chinese':
            return 'zh-cn';
        case 'language-english':
            return enUS;
        default:
            return state || 'zh-cn';
    }
}
