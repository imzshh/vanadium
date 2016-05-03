/**
 * Created by jianglei on 2016/4/27.
 */
import DataTable from '../utilities/DataTable';
const handlers = {
    getParetoDataSuccess(state, action){
        return action.paretoData;
    }
}
export default handlers;