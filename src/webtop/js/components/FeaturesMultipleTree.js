/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;

class FeaturesMultipleTree extends Component {

    constructor() {
        super();
        this.state = {
            searchValue: null,
            expandedKeys: [],
            expandedFlag: false
        };
    }

    render() {
        const {model,current,regionId,lang,height} = this.props;
        const {searchValue,expandedKeys,expandedFlag} = this.state;
        let regions = [],features = [],treeNodes = [], keys = [], featureNodes = [];
        if(model){
            regions = model.get('regions');
            features = model.get('features');
        }
        let treeHeight = '400px';
        if(height){
            treeHeight = height;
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
                    });
                });

                treeNodes.push(<TreeNode title={lang.pointsWithoutAnyRegion} key="no-region">{featureNodes}</TreeNode>);
                keys.push("no-region");
            }
        }

        if(expandedFlag && !searchValue){
            keys = expandedKeys;
        }
        let checkedKeys = [];
        if(current && current.length){
            checkedKeys = current;
        }
        return (
            <div>
                <Input id="largeInput" size="large" placeholder="搜索"
                       onChange={this.handleSearchChanged.bind(this)}/>
                <div style={{height:treeHeight,overflow:'auto'}}>
                    <Tree checkable={true} expandedKeys={keys} checkedKeys={checkedKeys} autoExpandParent selectedKeys={[]}
                          onCheck={this.handleFeatureCheck.bind(this)} onExpand={this.handleFeatureTreeExpanded.bind(this)}>
                        {treeNodes}
                    </Tree>
                </div>
            </div>
        )
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value
        });
    }

    handleFeatureCheck(key){
        if(this.props.onPointIdChange){
            this.props.onPointIdChange(key);
        }
    }

    handleFeatureTreeExpanded(keys){
        this.setState({
            expandedKeys: keys,
            expandedFlag: true
        });
    }
}

module.exports = FeaturesMultipleTree;