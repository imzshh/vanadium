/**
 * Created by benyue.liu on 2016/12/20.
 */
import * as applicationBootDataApi from '../apis/applicationBootDataApi';

export function loadAppInitialBootData(callback) {
    return (dispatch, getState) => {
        if (getState().appState.appLoaded && getState().appState.appLoadedBootData) {
            console.warn('App initial state has loaded. Should not load again.');
            return;
        }
        let appState = (getState() && getState().appState) || {};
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
            }
            appState.appLoaded = true;
            appState.appLoadedBootData = true;
            dispatch({
                type: 'changeAppState',
                state: appState
            });
            callback && callback();
        }).catch(error => {
            appState.appLoaded = true;
            dispatch({
                type: 'changeAppState',
                state: appState
            });
            callback && callback(error);
        });
    };
}
