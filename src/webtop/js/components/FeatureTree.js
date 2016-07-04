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
            pointIdSelectedIsUpdate: false,
            expandedFlag: false
        };
    }

    render() {
        const {model,selectedKey,selectedRegionId} = this.props;
        let regions = [], features = [];
        let {searchValue,expandedKeys,expandedFlag} = this.state;
        if (searchValue) {
            searchValue = searchValue.toUpperCase();
        }
        if(model){
            regions = model.get('regions');
            features = model.get('features');
        }
       let {treeNodes,keys,selectedKeys} = this.getPointsListData(regions,features,selectedRegionId);

        let subExpandedKeys = keys;
        if(expandedFlag && !searchValue){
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

    componentWillMount(){
        const {model,selectedKey,selectedRegionId} = this.props;
        let regions = [], features = [], key = [];
        if(model){
            regions = model.get('regions');
            features = model.get('features');
        }
        const {selectedKeys} = this.getPointsListData(regions,features,selectedRegionId);
        if(selectedKeys[0] && !selectedKey){
            key.push(selectedKeys[0]);
            this.props.onCurrentNodeChanged(key);
        }
    }

    componentWillUpdate(nextProps){
        const {model,selectedRegionId,partId} = nextProps;
        let isUpdate = partId != this.props.partId ||
                    selectedRegionId != this.props.selectedRegionId;
        if(!isUpdate){
            return;
        }
        let regions = [], features = [], key = [];
        if(model){
            regions = model.get('regions');
            features = model.get('features');
        }
        const {selectedKeys} = this.getPointsListData(regions,features,selectedRegionId);
        if(selectedKeys[0]){
            key.push(selectedKeys[0]);
            nextProps.onCurrentNodeChanged(key);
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

    getPointsListData(regions,features,selectedRegionId){
        const {lang} = this.props;
        const {searchValue} = this.state;
        let treeNodes = [], selectedKeys = [],keys = [], featureNodes = [];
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
        return {
            treeNodes: treeNodes,
            keys: keys,
            selectedKeys: selectedKeys

        };
    }
}

module.exports = FeatureTree;