/**
 * Created by jianglei on 2016/4/27.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    getModelDetailSuccess(state, action) {
        console.log('dimensionsHandler.getModelDetailSuccess');
        return DataTable.upsert(state, action.model.dimensions);
    },

    signoutSuccess() {
        return new DataTable();
    },
};
export default handlers;
