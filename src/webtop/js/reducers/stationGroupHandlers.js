/**
 * Created by benyue.liu on 2017/1/10.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    getStationCatalogSuccess(state, action) {
        return new DataTable(action.stationCatalog.groups);
    },

    signoutSuccess() {
        return new DataTable();
    },
};

export default handlers;
