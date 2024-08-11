/**
 * Created by benyue.liu on 2016/12/20.
 */
import * as applicationBootDataApi from '../apis/applicationBootDataApi';

export function loadAppInitialBootData(option, callback) {
    if (!option) {
        option = {};
    }

    return (dispatch, getState) => {
        let appState = (getState() && getState().appState) || {};

        if (!option.forceLoad && appState.appLoaded) {
            console.warn('App initial state has loaded. Should not load again.');
            return;
        }

        applicationBootDataApi
            .getApplicationBootData()
            .then(({ response, body }) => {
                const appBootData = body.applicationBootData;
                let currentUser = appBootData.userProfile;
                if (currentUser) {
                    if (currentUser.account === 'guest' && location.href.indexOf('/#/widgets') === -1) {
                        // guest 用户只能看报告
                        currentUser = null;
                        appState.currentUser = null;
                        appState.userSettings = null;
                    } else if (currentUser.id) {
                        appState.currentUser = currentUser;
                    }
                }

                if (appBootData.userSettings) {
                    appState.userSettings = appBootData.userSettings;
                }
                if (appBootData.license) {
                    appState.license = appBootData.license;
                }

                appState.applicationSettings = appBootData.applicationSettings;
                appState.webApplicationBaseUrl = appBootData.webApplicationBaseUrl;
                appState.signinUrl = appBootData.signinUrl;

                // 表示是否企业版。如果为true，表示是私有部署的企业版，否则表示云服务版本。
                appState.isEnterpriseVersion = appBootData.isEnterpriseVersion;

                // 表示系统是否已经完成初始化。如果没有完成初始化，则应该跳转到初始化界面进行初始化。
                appState.systemInitialized = appBootData.systemInitialized;

                appState.appLoaded = true;
                dispatch({
                    type: 'changeAppState',
                    state: appState,
                });
                callback && callback();
            })
            .catch((error) => {
                appState.appLoaded = true;
                dispatch({
                    type: 'changeAppState',
                    state: appState,
                });
                callback && callback(error);
            });
    };
}
