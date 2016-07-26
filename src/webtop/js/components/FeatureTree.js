/**
 * Created by jianglei on 2016/4/20.
 */
import React, {Component, PropTypes} from 'react';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;
class FeatureTree extends Component {

    constructor() {
        super();
        this.state = {
            searchValue: null,
            expandedKeys: [],
            expandedFlag: false
        };
    }

    render() {
        const {model,current,regionId,lang} = this.props;
        const {searchValue,expandedKeys,expandedFlag} = this.state;
        let regions = [],features = [],treeNodes = [], selectedKeys = [],keys = [], featureNodes = [];

        if(model){
            regions = model.get('regions');
            features = model.get('features');
        }
        if (features) {
            if (regions) {
                regions.forEach(region => {
                    if (regionId && region.get('id') != regionId) {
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

                            let featureName = feature.get('name');
                            if(dimension.get('code')){
                                featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                            }
                            if (searchValue && featureName.toUpperCase().indexOf(searchValue.toUpperCase()) === -1) {
                                return;
                            }
                            let key = 'dimension_' + dimension.get('id') + '_region_' + region.get('id');
                            featureNodes.push(<TreeNode title={featureName} key={key}></TreeNode>);
                            selectedKeys.push(key);
                        });
                    });

                    let key = "region_" + region.get('id');
                    treeNodes.push(<TreeNode title={region.get('name')} key={key}>{featureNodes}</TreeNode>);
                    keys.push(key);
                });
            }

            if (!regionId) {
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

                        let featureName = feature.get('name');
                        if(dimension.get('code')){
                            featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                        }
                        if (searchValue && featureName.toUpperCase().indexOf(searchValue.toUpperCase()) === -1) {
                            return;
                        }
                        let key = 'dimension_' + dimension.get('id') + '_no-region';
                        featureNodes.push(<TreeNode title={featureName} key={key}></TreeNode>);
                        selectedKeys.push(key);
                    });
                });

                treeNodes.push(<TreeNode title={lang.pointsWithoutAnyRegion} key="no-region">{featureNodes}</TreeNode>);
                keys.push("no-region");
            }
        }

        if(expandedFlag && !searchValue){
            keys = expandedKeys;
        }

        let selectedKey = selectedKeys[0];
        selectedKeys.forEach(item => {
            if(item){
                let array = item.split('_');
                if(array[1] == current){
                    selectedKey = item;
                    return false;
                }
            }
        });

        return (
            <div>
                <div className='v-points-input'>
                    <Input id="largeInput" size="large" placeholder="搜索"
                            onChange={this.handleSearchChanged.bind(this)}/>
                </div>
                <div className='v-featurn-list'>
                    <Tree expandedKeys={keys} autoExpandParent selectedKeys={[selectedKey]} onSelect={this.handleFeatureSelect.bind(this)}
                          onExpand={this.handleFeatureTreeExpanded.bind(this)}>
                        {treeNodes}
                    </Tree>
                </div>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        const {model,regionId,isUrlChange,pointId} = nextProps;
        let isUpdate = model != this.props.model ||
                    regionId != this.props.regionId;
        if(isUpdate){
            let regions = [],features = [];
            if(model){
                regions = model.get('regions');
                features = model.get('features');
            }
            if(isUrlChange){
                const pointIdKeys = this.getFirstPointId(regions,features,regionId);
                if(pointIdKeys && pointIdKeys.length){
                    this.props.onCurrentNodeChanged(pointIdKeys);
                }
            }else{
                if(pointId && !isNaN(parseInt(pointId))){
                    let key = 'dimension_' + pointId;
                    this.props.onCurrentNodeChanged([key]);
                }
            }
        }
    }

    handleSearchChanged(e) {
        this.setState({searchValue: e.target.value});
    }

    handleFeatureSelect(key) {
        this.props.onCurrentNodeChanged(key);
    }

    handleFeatureTreeExpanded(keys){
        this.setState({
            expandedKeys: keys,
            expandedFlag: true
        });
    }

    getFirstPointId(regions,features,regionId){
        let pointIdKeys = [];
        if (features) {
            if (regions) {
                regions.forEach(region => {
                    if (regionId && region.get('id') != regionId) {
                        return;
                    }
                    let dimensionIdsOfRegion = region.get('dimensionIds');
                    features.forEach(feature => {
                        let dimensions = feature.get('dimensions');
                        dimensions.forEach(dimension => {
                            if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                                return;
                            }
                            let key = 'dimension_' + dimension.get('id') + '_region_' + region.get('id');
                            if(!pointIdKeys.length){
                                pointIdKeys.push(key);
                            }
                        });
                    });
                });
            }

            if (!regionId) {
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
                        let key = 'dimension_' + dimension.get('id') + '_no-region';
                        if(!pointIdKeys.length){
                            pointIdKeys.push(key);
                        }
                    });
                });
            }
        }
        return pointIdKeys;
    }
}

module.exports = FeatureTree;