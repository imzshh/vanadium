/**
 * Created by benyue.liu on 2017/1/5.
 */
import DataTable from '../utilities/DataTable';
const handlers = {
    listPartCatalogSuccess(state, action) {
        return new DataTable(action.partCatalog.parts);
    },

    getModelDetailSuccess(state, action) {
        return DataTable.upsert(state, action.model);
    },

    signoutSuccess() {
        return new DataTable();
    },
};
export default handlers;
