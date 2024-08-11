import DataTable from '../utilities/DataTable';

const handlers = {
    listGroupsSuccess(state, action) {
        return new DataTable(action.groups);
    },

    signoutSuccess() {
        return new DataTable();
    },
};

export default handlers;
