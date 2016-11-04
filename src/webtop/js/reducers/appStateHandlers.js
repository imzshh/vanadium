/**
 * Created by jianglei on 2016/3/28.
 */
import * as objectUtility from '../utilities/objectUtility';

const handlers = {
    changeAppState(state, action) {
        return objectUtility.assign({}, state, action.state);
    },

    signoutSuccess() {
        return new DataTable();
    }
};

export default handlers;
