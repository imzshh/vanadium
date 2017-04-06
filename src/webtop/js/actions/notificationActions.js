/**
 * Created by benyue.liu on 2017/4/6.
 */
import * as notificationApi from '../apis/notificationApi';

export function listNotificationsRequest(options,callback) {
    return dispatch => {
        notificationApi.listNotifications(options).then(({response, body}) => {
            let notificationObj = {
                type: 'listAllNotificationsSuccess',
                notifications: body.notifications
            };
            switch (options.state){
                case 0:
                    notificationObj = {
                        type: 'listAllNotificationsSuccess',
                        notifications: body.notifications
                    };
                    break;
                case 1:
                    notificationObj = {
                        type: 'listUnreadNotificationsSuccess',
                        notifications: body.notifications
                    };
                    break;
                case 2:
                    notificationObj = {
                        type: 'listReadNotificationsSuccess',
                        notifications: body.notifications
                    };
                    break;
            }
            dispatch(notificationObj);
            callback && callback();
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
            callback && callback(error);
        });
    };
}