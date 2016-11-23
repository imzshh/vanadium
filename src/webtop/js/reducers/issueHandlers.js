/**
 * Created by benyue.liu on 2016/10/31.
 */
const handlers = {
    listPendingIssuesSuccess(state, action){
        return action.pendingIssues;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;