/**
 * Created by benyue.liu on 2016/12/20.
 */
import * as applicationBootDataApi from '../apis/applicationBootDataApi';

export function loadAppInitialBootData() {
    return (dispatch, getState) => {
        let appState = (getState() && getState().appState) || {};
        if (getState().appState.appLoaded) {
            console.warn('App initial state has loaded. Should not load again.');
            return;
        }
        applicationBootDataApi.getApplicationBootData().then(({response, body}) => {
            const appBootData = body.applicationBootData;
            let currentUser = appBootData.userProfile;
            if (currentUser && currentUser.id) {
                appState.currentUser = currentUser;
            }
            if(appBootData.userSettings){
                appState.userSettings = appBootData.userSettings;
            }
            if(appBootData.license){
                appState.license = appBootData.license;
                appState.license.isLite = false;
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
