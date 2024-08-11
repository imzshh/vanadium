/**
 * Created by benyue.liu on 2017/7/19.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    listPartCatalogSuccess(state, action) {
        return new DataTable(action.partCatalog.plants);
    },

    listPlantsSuccess(state, action) {
        return new DataTable(action.plants);
    },

    signoutSuccess() {
        return new DataTable();
    },
};
export default handlers;
