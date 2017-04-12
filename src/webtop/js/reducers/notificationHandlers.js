/**
 * Created by benyue.liu on 2017/4/6.
 */
import DataTable from '../utilities/DataTable';
const handlers = {
    listAllNotificationsSuccess(state, action){
        return action.notifications;
    },
    signoutSuccess() {
        return null;
    }
};
export default handlers;