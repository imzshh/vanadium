/**
 * Created by benyue.liu on 2017/3/20.
 */

export function languageTypeSwitch(type) {
    return dispatch => {
        dispatch({
            type: type || 'language-chinese'
        });
    };
}