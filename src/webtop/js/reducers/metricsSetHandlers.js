/**
 * Created by jianglei on 2016/3/30.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    listMetricsSuccess(state, action) {
        return action.metrics;
    },

    signoutSuccess() {
        return new DataTable();
    }
};

export default handlers;
