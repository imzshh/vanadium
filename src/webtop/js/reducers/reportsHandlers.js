/**
 * Created by benyue.liu on 2016/9/13.
 */
const handlers = {
    reportsListReqSuccess(state, action) {
        return action.reports;
    },

    signoutSuccess() {
        return null;
    },
};
export default handlers;
