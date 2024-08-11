/**
 * Created by benyue.liu on 2016/10/8.
 */
const handlers = {
    stationsReportsListReqSuccess(state, action) {
        return action.stationsReports;
    },

    signoutSuccess() {
        return null;
    },
};
export default handlers;
