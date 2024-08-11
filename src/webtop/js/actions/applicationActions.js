import * as currentUserApi from '../apis/currentUserApi';

export function changeAppState(state) {
    return (dispatch) => {
        dispatch({
            type: 'changeAppState',
            state: state,
        });
    };
}

export function updateCurrentUser(options, suc, err) {
    return (dispatch, getState) => {
        let appState = (getState() && getState().appState) || {};
        currentUserApi
            .setCurrentUser(options)
            .then(({ response, body }) => {
                let currentUser = body.userProfile;
                if (currentUser && currentUser.id) {
                    appState.currentUser = currentUser;
                }
                dispatch({
                    type: 'changeAppState',
                    state: appState,
                });
                if (suc) {
                    suc();
                }
            })
            .catch((error) => {
                dispatch({
                    type: 'changeAppState',
                    state: appState,
                });
                if (err) {
                    err(error);
                }
            });
    };
}
