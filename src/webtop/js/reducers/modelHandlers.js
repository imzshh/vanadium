import DataTable from '../utilities/DataTable';

const handlers = {
    createModelSuccess(state, action) {
        return DataTable.upsert(state, action.model);
    },

    listModelsSuccess(state, action) {
        return new DataTable(action.models);
    },
};

export default handlers;
