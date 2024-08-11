import DataTable from '../utilities/DataTable';
function enumGroups(groups) {
    let models = [];
    groups &&
        groups.forEach((group) => {
            if (group.models) {
                models = models.concat(group.models);
            }

            if (group.subItems) {
                group.subItems.forEach((subItem) => {
                    if (subItem.type == 'DCASModel') {
                        models.push(subItem);
                    }
                });
            }

            if (group.subGroups) {
                enumGroups(group.subGroups);
            }
        });
    return models;
}

const handlers = {
    createModelSuccess(state, action) {
        return DataTable.upsert(state, action.model);
    },

    getModelDetailSuccess(state, action) {
        return DataTable.upsert(state, action.model);
    },

    listGroupsSuccess(state, action) {
        let models = enumGroups(action.groups) || [];
        return new DataTable(models);
    },

    listPartsSuccess(state, action) {
        let models = enumGroups(action.groups) || [];
        return new DataTable(models);
    },

    signoutSuccess() {
        return new DataTable();
    },
};

export default handlers;
