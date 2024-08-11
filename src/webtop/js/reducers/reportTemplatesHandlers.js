/**
 * Created by benyue.liu on 2017/5/3.
 */
import DataTable from '../utilities/DataTable';
const handlers = {
    listReportTemplatesRequestSuccess(state, action) {
        return new DataTable(action.reportTemplates);
    },

    signoutSuccess() {
        return new DataTable();
    },
};
export default handlers;
