/**
 * Created by benyue.liu on 2017/4/27.
 */
import DataTable from '../utilities/DataTable'

const handlers = {
    detailsDimensionSuccess(state, action) {
        return new DataTable([action.dimension]);
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export  default handlers;