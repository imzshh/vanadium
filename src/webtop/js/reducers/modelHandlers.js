import DataTable from '../utilities/DataTable';

const handlers = {
    createModelSuccess(state, action) {
        return DataTable.upsert(state, action.model);
    },

    listModelsSuccess(state, action) {
        return new DataTable(action.models);
    },

    getModelSuccess(state, action) {
        return DataTable.upsert(state, action.model);
    },

    listGroupsSuccess(state, action){
        let models = [];
        action.groups.forEach(group=> {
            models = models.concat(group.models);
        });
        return new DataTable(models);
    },
};

export default handlers;
