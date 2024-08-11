/**
 * Created by benyue.liu on 2016/11/18.
 */
const handlers = {
    listRepositoriesSuccess(state, action) {
        return action.repositories;
    },

    signoutSuccess() {
        return null;
    },
};
export default handlers;
