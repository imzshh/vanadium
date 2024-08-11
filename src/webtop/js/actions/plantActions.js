/**
 * Created by benyue.liu on 2017/7/19.
 */
import * as plantApi from '../apis/plantApi';

export function listPlantsRequest(callback) {
    return (dispatch) => {
        plantApi
            .listPlants()
            .then(({ response, body }) => {
                dispatch({
                    type: 'listPlantsSuccess',
                    plants: body.plants,
                });
                callback && callback(null, body.plants);
            })
            .catch((error) => {
                dispatch({
                    type: 'setError',
                    error: error,
                });
                callback && callback(error);
            });
    };
}
