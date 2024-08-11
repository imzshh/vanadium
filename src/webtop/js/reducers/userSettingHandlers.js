/**
 * Created by jianglei on 2016-04-29.
 */
import DataTable from '../utilities/DataTable';
const handlers = {
    listUserSettingSuccess(state, action) {
        return new DataTable(action.userSettings, { idColumnName: 'name' });
    },

    signoutSuccess() {
        return new DataTable();
    },
};
export default handlers;
