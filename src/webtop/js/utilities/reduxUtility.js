import {connect} from 'react-redux';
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

export function getModelId(storeProps){
    const {partCatalogCurrentNode} = storeProps.appState;
    if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
      return;
    }
    const {regions} = storeProps;
    let modelId = null;
    let regionId = null;
    if (partCatalogCurrentNode.type === 'part') {
      modelId = partCatalogCurrentNode.id;
    } else if (partCatalogCurrentNode.type == 'region') {
      regionId = partCatalogCurrentNode.id;
      const region = regions.getById(regionId);
      modelId = region.get('modelId');
    }
    return modelId;
}

export function getRegionId(storeProps){
    const {partCatalogCurrentNode} = storeProps.appState;
    if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
        return;
    }
    const {regions} = storeProps;
    let regionId = null;
    if (partCatalogCurrentNode.type == 'region') {
        regionId = partCatalogCurrentNode.id;
    }
    return regionId;
}


