/**
 * Created by benyue.liu on 2016/10/8.
 */
const handlers = {
    summaryReportsListReqSuccess(state, action){
        return action.summaryReports;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;