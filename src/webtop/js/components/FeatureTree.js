/**
 * Created by jianglei on 2016/4/20.
 */
import React, {Component, PropTypes} from 'react';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;
class FeatureTree extends Component {
    render() {
        const {regionFeatures, onCurrentNodeChanged, lang} = this.props;
        let treeNodes = [], keys = [];
        if (regionFeatures) {
            regionFeatures[0].forEach(regionFeature => {
                const regionId = regionFeature.get('region').get('id');
                const regionname = regionFeature.get('region').get('name');
                const features = regionFeature.get('features');
                let featureNodes = [];
                features.forEach(feature=> {
                    let dimensions = feature.get('dimensions');
                    dimensions.forEach(dimension=> {
                        let featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                        let key = 'feature-' + dimension.get('id');
                        if (!this.state.searchValue || featureName.indexOf(this.state.searchValue) >= 0) {
                            featureNodes.push(<TreeNode title={featureName} key={key}></TreeNode>);
                        }
                    });
                });
                const key = 'region-' + regionId;
                treeNodes.push(<TreeNode title={regionname} key={key}>{featureNodes}</TreeNode>);
                keys.push(key);
            });
        }

        return (
            <div>
                <Row><Input id="largeInput" size="large" placeholder="搜索"
                            onChange={this.handleSearchChanged.bind(this)}/></Row>
                < Tree defaultExpandAll expandedKeys={keys} onSelect={this.handleFeatureSelect.bind(this)}>
                    {treeNodes}
                </Tree>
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