/**
 * Created by benyue.liu on 2016/10/31.
 */
const handlers = {
    listMyIssuesSuccess(state, action){
        return action.myIssues;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;