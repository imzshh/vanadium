/**
 * Created by benyue.liu on 2017/5/3.
 */
import DataTable from '../utilities/DataTable';
const handlers = {
    listReportsTemplateRequestSuccess(state, action){
        return new DataTable(action.reportsTemplate);
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;