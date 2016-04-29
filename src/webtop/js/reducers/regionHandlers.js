/**
 * Created by jianglei on 2016/4/27.
 */
import DataTable from '../utilities/DataTable';
const handlers = {
    listGroupsSuccess(state, action){
        let models = [], regions = [];
        action.groups.forEach(group=> {
            models = models.concat(group.models);
        });
        models.forEach(model=> {
            regions = regions.concat(model.regions);
        });
        return new DataTable(regions);
    },
}
export  default handlers;