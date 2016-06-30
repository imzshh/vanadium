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
        const {regions, features, lang, selectedRegionId,selectedKey,url,context,routeKey} = this.props;
        let treeNodes = [], keys = [];
        let selectedKeys = [];
        let {searchValue,expandedKeys,expandedFlag} = this.state;
        if (searchValue) {
            searchValue = searchValue.toUpperCase();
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

                            let featureName = feature.get('name');
                            if(dimension.get('code')){
                                featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                            }
                            if (searchValue && featureName.toUpperCase().indexOf(searchValue) === -1) {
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

                        let featureName = feature.get('name');
                        if(dimension.get('code')){
                            featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                        }
                        if (searchValue && featureName.toUpperCase().indexOf(searchValue) === -1) {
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
        let subExpandedKeys = keys;
        if(expandedKeys.length && expandedFlag && !searchValue){
            subExpandedKeys = expandedKeys;
        }
        let subKey = selectedKeys[0];
        selectedKeys.forEach(item => {
            if(item){
                let array = item.split('_');
                if(array[1] == selectedKey){
                    subKey = item;
                    return false;
                }
            }
        });
        if(!selectedKey){
            if(selectedKeys[0]){
                let id = (selectedKeys[0].split('_'))[1];
                let path = url + id + '/' + routeKey;
                context.push(path);
            }
        }
        return (
        <div>
            <div className='v-points-input'>
                <Input id="largeInput" size="large" placeholder="搜索"
                        onChange={this.handleSearchChanged.bind(this)}/>
            </div>
            <div className='v-featurn-list'>
                <Tree expandedKeys={subExpandedKeys} selectedKeys={[subKey]} onSelect={this.handleFeatureSelect.bind(this)}
                      onExpand={this.handleFeatureTreeExpanded.bind(this)}>
                    {treeNodes}
                </Tree>
            </div>
        </div>
    )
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
}

module.exports = FeatureTree;