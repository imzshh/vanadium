import * as currentUserApi from '../apis/currentUserApi';

export function changeAppState(state) {
    return (dispatch) => {
        dispatch({
            type: 'changeAppState',
            state: state
        });
    };
}

export function loadAppInitialState() {
    return (dispatch, getState) => {
        if (getState().appState.appLoaded) {
            console.warn('App initial state has loaded. Should not load again.')
            return;
        }

        let appState = {};
        currentUserApi.getCurrentUser().then(({response, body}) => {
            let currentUser = body.userProfile;
            if (currentUser && currentUser.id) {
                appState.currentUser = currentUser;
            }
            appState.appLoaded = true;
            dispatch({
                type: 'changeAppState',
                state: appState
            });
        }).catch(error => {
            appState.appLoaded = true;
            dispatch({
                type: 'changeAppState',
                state: appState
            });
        });
    };
}

export function updateCurrentUser(options,suc,err) {
    return dispatch => {
        let appState = {};
        currentUserApi.setCurrentUser(options).then(({response, body}) => {
            let currentUser = body.userProfile;
            if (currentUser && currentUser.id) {
                appState.currentUser = currentUser;
            }
            appState.appLoaded = true;
            dispatch({
                type: 'changeAppState',
                state: appState
            });
            if(suc){
                suc();
            }
        }).catch(error => {
            appState.appLoaded = true;
            dispatch({
                type: 'changeAppState',
                state: appState
            });
            if(err){
                err();
            }
        });
    };
}