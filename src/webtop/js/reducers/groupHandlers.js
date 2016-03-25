import DataTable from '../utilities/DataTable';

const handlers = {
    listGroupsSuccess(state, action) {
        return new DataTable(action.groups);
    },
};

export default handlers;
