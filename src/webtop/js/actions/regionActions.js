/**
 * Created by jianglei on 2016/3/29.
 */
import * as regionApi from '../apis/regionApi';

export function listFeaturesByRegionIdRequest(type = 'region', id = 0) {
    return dispatch => {
        regionApi.listRegionFeatures(type, id).then(({response, body}) => {
            const err = body.error;
            if (err) {
                dispatch({
                    type: 'setErrorMessage',
                    error: body.error,
                });
                return;
            }
            dispatch({
                type: 'listRegionsAndPointsSuccess',
                regionFeatures: body.listRegionFeatures
            });
        });
    };
}
