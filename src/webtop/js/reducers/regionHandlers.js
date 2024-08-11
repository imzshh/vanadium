/**
 * Created by jianglei on 2016/4/27.
 */
import DataTable from '../utilities/DataTable';
const handlers = {
    listGroupsSuccess(state, action) {
        let regions = [];
        function enumGroups(groups) {
            groups.forEach((group) => {
                if (group.models) {
                    group.models.forEach((model) => {
                        model.regions.forEach((region) => {
                            region.modelId = model.id;
                        });
                        regions = regions.concat(model.regions);
                    });
                }

                if (group.subGroups) {
                    enumGroups(group.subGroups);
                }
            });
        }

        enumGroups(action.groups);
        return new DataTable(regions);
    },

    signoutSuccess() {
        return new DataTable();
    },
};
export default handlers;
