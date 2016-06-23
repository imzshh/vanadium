/**
 * Created by jianglei on 2016/4/20.
 */
import React, {Component, PropTypes} from 'react';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;
class FeatureTree extends Component {
    render() {
        const {regions, features, lang, selectedRegionId} = this.props;
        let treeNodes = [], keys = [];

        let {searchValue} = this.state;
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
                    });
                });

                treeNodes.push(<TreeNode title={lang.pointsWithoutAnyRegion} key="no-region">{featureNodes}</TreeNode>);
                keys.push("no-region");
            }
        }
        return (
        <div>
            <div className='v-points-input'>
                <Input id="largeInput" size="large" placeholder="搜索"
                        onChange={this.handleSearchChanged.bind(this)}/>
            </div>
            <div className='v-featurn-list'>
                <Tree defaultExpandAll expandedKeys={keys} onSelect={this.handleFeatureSelect.bind(this)}>
                    {treeNodes}
                </Tree>
            </div>
        </div>
    )
    }

    constructor() {
        super();
        this.state = {searchValue: null};
    }

    handleSearchChanged(e) {
        this.setState({searchValue: e.target.value});
    }

    handleFeatureSelect(key) {
        this.props.onCurrentNodeChanged(key);
    }
}

module.exports = FeatureTree;