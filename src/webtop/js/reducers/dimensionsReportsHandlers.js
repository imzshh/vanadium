/**
 * Created by benyue.liu on 2016/10/8.
 */
const handlers = {
    dimensionsReportsListReqSuccess(state, action){
        return action.dimensionsReports;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;