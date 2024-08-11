/**
 * Created by benyue.liu on 2017/3/20.
 */
import * as webtopUtility from '../utilities/webtopUtility';
export function languageTypeSwitch(type) {
    return (dispatch) => {
        webtopUtility.setLocalStorageItem('languageTypeStorage', type);
        dispatch({
            type: 'switchLanguage',
            langType: type || 'language-chinese',
        });
    };
}
