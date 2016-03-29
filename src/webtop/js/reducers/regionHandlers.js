/**
 * Created by jianglei on 2016/3/29.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    listFeaturesByRegionIdSuccess(state, action) {
        return new DataTable(action.listRegionFeatures);
    },
};

export default handlers;
