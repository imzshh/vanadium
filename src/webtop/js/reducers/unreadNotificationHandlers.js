/**
 * Created by benyue.liu on 2017/4/6.
 */
const handlers = {
    listUnreadNotificationsSuccess(state, action) {
        return action.notifications;
    },
    signoutSuccess() {
        return null;
    },
};
export default handlers;
