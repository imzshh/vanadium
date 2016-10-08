/**
 * Created by jianglei on 2016/3/30.
 */

const handlers = {
    listReportChartDataSuccess(state, action) {
        return action.reportChartData;
    },

    signoutSuccess() {
        return new DataTable();
    }

};

export default handlers;
