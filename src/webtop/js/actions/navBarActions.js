/**
 * Created by benyue.liu on 2016/4/20.
 */
import * as navBarApi from '../apis/navBarApi';

export function listNavBarRequest() {
    return dispatch => {
        navBarApi.listNavBar().then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    return;
                }
                dispatch({
                    type: 'listNavBarSuccess',
                    navBars: body.navBars
                });
            }
        );
    };
}