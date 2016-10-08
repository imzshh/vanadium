/**
 * Created by jianglei on 2016/4/15.
 */
const handlers = {
    getQualificationRate(state, action){
        return action.qualificationRate;
    },

    signoutSuccess() {
        return new DataTable();
    }
};

export default handlers;
