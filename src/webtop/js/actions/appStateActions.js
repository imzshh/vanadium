/**
 * Created by jianglei on 2016/3/28.
 */

export function changeAppState(state) {
    return (dispatch) => {
        dispatch({
            type: 'changeAppState',
            state: state
        });
    };
}
