/**
 * Created by jianglei on 2019/7/7.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    targetListReqSuccess(state, action) {
        return DataTable.upsert(state, action.targetsList);
    },

    signoutSuccess() {
        return new DataTable();
    },
};
export default handlers;
