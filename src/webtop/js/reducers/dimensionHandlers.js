/**
 * Created by benyue.liu on 2017/4/27.
 */
const handlers = {
    detailsDimensionSuccess(state, action) {
        const dimensionObj = Object.assign({}, state);
        if (action.dimensionId) {
            dimensionObj['dimension_' + action.dimensionId] = action.dimension;
        }
        return dimensionObj;
    },

    signoutSuccess() {
        return null;
    },
};
export default handlers;
