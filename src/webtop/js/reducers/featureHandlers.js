/**
 * Created by jianglei on 2016/4/27.
 */
import DataTable from '../utilities/DataTable'

const handlers = {
    listModelsSuccess(state, action) {
        return DataTable.upsert(action.model.features);
    }
}
export  default handlers;