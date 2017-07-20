/**
 * Created by benyue.liu on 2017/7/19.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    listProjectsSuccess(state, action){
        return new DataTable(action.projects);
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;