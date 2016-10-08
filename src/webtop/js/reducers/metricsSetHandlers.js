/**
 * Created by jianglei on 2016/3/30.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    listMetricsSuccess(state, action) {
        console.log(action)
        return action.metrics;
    }
};

export default handlers;
