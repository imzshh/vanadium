/**
 * Created by benyue.liu on 2017/7/19.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    listPartCatalogSuccess(state, action) {
        return new DataTable(action.partCatalog.projects);
    },

    listProjectsSuccess(state, action) {
        return new DataTable(action.projects);
    },

    signoutSuccess() {
        return new DataTable();
    },
};
export default handlers;
