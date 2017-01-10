/**
 * Created by benyue.liu on 2017/1/5.
 */
import DataTable from '../utilities/DataTable';
const handlers = {
    listPartCatalogSuccess(state, action){
        return action.partCatalog.parts;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;