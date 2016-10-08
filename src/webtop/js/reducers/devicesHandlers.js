/**
 * Created by benyue.liu on 2016/5/10.
 */
const handlers = {
    devicesListReqSuccess(state, action){
        return action.devicesList;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;