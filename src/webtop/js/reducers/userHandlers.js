/**
 * Created by benyue.liu on 2016/4/27.
 */
import DataTable from '../utilities/DataTable';

const handlers = {
    listUsersSuccess(state, action) {
        return new DataTable(action.users);
    },

    signoutSuccess() {
        return new DataTable();
    },

    getUserSystemPermissionsSuccess(state, action) {
        console.log('handle getUserSystemPermissionsRequest', action);
        return DataTable.upsert(state, { id: action.userId, systemPermissions: action.permissions });
    },
};
export default handlers;
