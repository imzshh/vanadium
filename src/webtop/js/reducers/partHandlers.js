/**
 * Created by benyue.liu on 2017/1/5.
 */
const handlers = {
    listPartsSuccess(state, action){
        return action.partGroups;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;