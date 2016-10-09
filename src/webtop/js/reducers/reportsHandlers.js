/**
 * Created by benyue.liu on 2016/9/13.
 */
const handlers = {
    reportsListReqSuccess(state, action){
        return action.reports;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;