/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;
class FeaturesBox extends Component {

    render() {
        const {lang,searchValue} = this.props;
        let regions = null,features = null;
        let model = this.getModel(this.props);
        let selectedRegionId = reduxUtility.getRegionId(this.props);
        let treeNodes = [], keys = [];

        if(model){
            regions = model.get("regions");
            features =  model.get("features");
        }

        let featureNodes = [];
        if (features) {
            if (regions) {
                regions.forEach(region => {
                    if (selectedRegionId && region.get('id') != selectedRegionId) {
                        return;
                    }

                    let dimensionIdsOfRegion = region.get('dimensionIds');

                    featureNodes = [];
                    features.forEach(feature => {
                        let dimensions = feature.get('dimensions');
                        dimensions.forEach(dimension => {
                            if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                                return;
                            }

                            let featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                            if (searchValue && featureName.toUpperCase().indexOf(searchValue) === -1) {
                                return;
                            }

                            let key = 'dimension_' + dimension.get('id') + '_region_' + region.get('id');
                            featureNodes.push(<TreeNode title={featureName} key={key}></TreeNode>);
                        });
                    });

                    let key = "region_" + region.get('id');
                    treeNodes.push(<TreeNode title={region.get('name')} key={key}>{featureNodes}</TreeNode>);
                    keys.push(key);
                });
            }

            if (!selectedRegionId) {
                featureNodes = [];
                features.forEach(feature => {
                    let dimensions = feature.get('dimensions');
                    dimensions.forEach(dimension => {
                        let isInAnyRegion = false;
                        regions.forEach(region => {
                            let dimensionIdsOfRegion = region.get('dimensionIds');
                            if (dimensionIdsOfRegion.indexOf(dimension.get('id')) !== -1) {
                                isInAnyRegion = true;
                            }
                        });
                        if (isInAnyRegion) {
                            return;
                        }

                        let featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                        if (searchValue && featureName.toUpperCase().indexOf(searchValue) === -1) {
                            return;
                        }

                        let key = 'dimension_' + dimension.get('id') + '_no-region';
                        featureNodes.push(<TreeNode title={featureName} key={key}></TreeNode>);
                    });
                });

                treeNodes.push(<TreeNode title={lang.pointsWithoutAnyRegion} key="no-region">{featureNodes}</TreeNode>);
                keys.push("no-region");
            }
        }
        return (
            <Tree defaultExpandAll expandedKeys={keys} onSelect={this.handleFeatureSelect.bind(this)}>
                {treeNodes}
            </Tree>
        )
    }

    componentWillReceiveProps(nextProps) {
        let modelId = reduxUtility.getModelId(nextProps);
        if(!modelId){
            return;
        }
        const {models} = nextProps;
        const model = models.getById(modelId);
        const features = model.get('features');
        if (!features) {
            this.props.getModelDetailRequest({modelId});
        }
    }

    getModel(nowProps){
        let modelId = reduxUtility.getModelId(nowProps);
        if(!modelId){
            return;
        }
        const {models} = nowProps;
        const model = models.getById(modelId);
        return model;
    }

    handleFeatureSelect(key) {
        this.props.onSelected(key);
    }
}

export default reduxUtility.connectComponent({
    component: FeaturesBox,
    stateProps: [
        'appState',
        'lang',
        'models',
        'features',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});
