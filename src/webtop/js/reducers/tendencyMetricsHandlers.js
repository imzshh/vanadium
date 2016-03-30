/**
 * Created by jianglei on 2016/3/30.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    listTendencyMetricsSuccess(state, action) {
        return new DataTable(action.tendencyMetrics);
    },
};

export default handlers;
