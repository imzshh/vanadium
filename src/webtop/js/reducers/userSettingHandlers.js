/**
 * Created by jianglei on 2016-04-29.
 */
import DataTable from '../utilities/DataTable';
const handlers = {
    listUserSettingSuccess(state, action){
        console.log(action.userSettings)
        return new DataTable(action.userSettings, {idColumnName: 'key'});
    }
}
export default handlers;
