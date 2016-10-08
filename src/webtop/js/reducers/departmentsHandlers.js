/**
 * Created by benyue.liu on 2016/4/29.
 */
const handlers = {
    departmentsListReqSuccess(state, action){
        return  action.departmentsList;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;