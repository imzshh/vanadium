/**
 * Created by Administrator on 2016-7-25.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    listFixturesSuccess(state, action) {
        return new DataTable(action.fixtures);
    },

    signoutSuccess() {
        return new DataTable();
    },
};

export default handlers;
