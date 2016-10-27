/**
 * Created by benyue.liu on 2016/10/27.
 */
const handlers = {
    listIssueTypesOrReasonsSuccess(state, action){
        return action.issueTypesOrReasons;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;