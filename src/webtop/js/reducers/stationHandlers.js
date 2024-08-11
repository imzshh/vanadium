/**
 * Created by Administrator on 2016-7-25.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    getStationCatalogSuccess(state, action) {
        return new DataTable(action.stationCatalog.stations);
    },

    listFixturesSuccess(state, action) {
        return DataTable.upsert(state, {
            id: action.stationId,
            fixtures: action.fixtures,
        });
    },

    signoutSuccess() {
        return new DataTable();
    },
};

export default handlers;
