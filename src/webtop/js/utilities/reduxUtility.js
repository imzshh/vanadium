import { connect } from 'react-redux';
import * as typeUtility from './typeUtility';
let actions = require('../actions/index');

export function connectComponent(options) {
    let mapStateToProps = function (state) {
        let props = {};
        options.stateProps.forEach(function (eachStateProp) {
            if (typeUtility.isUndefined(eachStateProp)) {
                return;
            }
            props[eachStateProp] = state[eachStateProp];
        });
        return props;
    };

    let actionProps = {};
    options.actionProps.forEach(function (eachActionProp) {
        if (typeUtility.isUndefined(actions[eachActionProp])) {
            console.error("Warning: Undefined actionProp '" + eachActionProp + "' used in component '" + typeUtility.getFunctionName(options.component) + "'");
            return;
        }
        actionProps[eachActionProp] = actions[eachActionProp];
    });

    return connect(mapStateToProps, actionProps)(options.component);
}

export function getModelDetailsByModelId(modelId, props, callback) {
    if (modelId) {
        const { parts, getModelDetailRequest } = props || {};
        const model = parts && parts.getById(modelId);
        const dimensions = model && model.get('dimensions');
        if (dimensions) {
            callback && callback();
        } else {
            getModelDetailRequest({ modelId }, callback);
        }
    }
}

export function getFixturesByStationId(stationId, props) {
    if (stationId) {
        const { stations, listFixturesRequest } = props || {};
        const model = stations && stations.getById(stationId);
        const fixtures = model && model.get('fixtures');
        !fixtures && listFixturesRequest(stationId);
    }
}
