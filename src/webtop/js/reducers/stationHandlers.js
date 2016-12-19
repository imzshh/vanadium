/**
 * Created by Administrator on 2016-7-25.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    listStationsSuccess(state, action) {
        return new DataTable(action.stationGroups);
    },

    signoutSuccess() {
        return new DataTable();
    }
};

export default handlers;