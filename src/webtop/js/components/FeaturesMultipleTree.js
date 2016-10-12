/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import {Row, Tree, Input,Popover} from 'antd';
const TreeNode = Tree.TreeNode;

class FeaturesMultipleTree extends Component {

    constructor() {
        super();
        this.state = {
            searchValue: null,
            expandedKeys: [],
            selectedKeys: []
        };
    }

    render() {
        const {model,regionId,lang,style} = this.props;
        const {searchValue,expandedKeys,selectedKeys} = this.state;
        let regions = [],dimensions = [],treeNodes = [], keys = [], featureNodes = [];
        if(model){
            regions = model.get('regions');
            dimensions = model.get('dimensions');
        }
        if (dimensions) {
            if (regions) {
                regions.forEach(region => {
                    if (regionId && region.get('id') != regionId) {
                        return;
                    }
                    let dimensionIdsOfRegion = region.get('dimensionIds');
                    featureNodes = [];
                    dimensions.forEach(dimension => {
                        if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                            return;
                        }
                        let featureName = dimension.get('code');
                        if (searchValue && featureName.toUpperCase().indexOf(searchValue.toUpperCase()) === -1) {
                            return;
                        }
                        let key = 'dimension_' + dimension.get('id') + '_region_' + region.get('id');
                        let titleHtml = null;
                        if(dimension.get('description')){
                            titleHtml = <Popover content={dimension.get('description')} placement="rightTop" trigger="hover">
                                <p>{featureName}</p>
                            </Popover>;
                        }
                        featureNodes.push(<TreeNode title={titleHtml} key={key}></TreeNode>);
                    });

                    let key = "region_" + region.get('id');
                    treeNodes.push(<TreeNode title={region.get('name')} key={key}>{featureNodes}</TreeNode>);
                    keys.push(key);
                });
            }

            if (!regionId) {
                featureNodes = [];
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

                    let featureName = dimension.get('code');
                    if (searchValue && featureName.toUpperCase().indexOf(searchValue.toUpperCase()) === -1) {
                        return;
                    }
                    let key = 'dimension_' + dimension.get('id') + '_no-region';
                    let titleHtml = null;
                    if(dimension.get('description')){
                        titleHtml = <Popover content={dimension.get('description')} placement="rightTop" trigger="hover">
                            <p>{featureName}</p>
                        </Popover>;
                    }
                    featureNodes.push(<TreeNode title={titleHtml} key={key}></TreeNode>);
                });

                treeNodes.push(<TreeNode title={lang.pointsWithoutAnyRegion} key="no-region">{featureNodes}</TreeNode>);
                keys.push("no-region");
            }
        }
        if(!keys || !keys.length){
            return null;
        }
        let treeHtml = <Tree checkable={true} defaultExpandAll checkedKeys={selectedKeys} autoExpandParent selectedKeys={[]}
                             onCheck={this.handleFeatureCheck.bind(this)} onExpand={this.handleFeatureTreeExpanded.bind(this)}>
            {treeNodes}
        </Tree>;
        return (
            <div>
                <Input id="largeInput" size="large" placeholder={lang.search}
                       onChange={this.handleSearchChanged.bind(this)}/>
                <div style={style}>
                    {treeHtml}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {current} = this.props;
        if(current && current.length){
            this.setState({
                selectedKeys: current
            });
        }
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value,
            selectedKeys: [],
            expandedKeys: []
        });
    }

    handleFeatureCheck(keys){
        this.setState({
            selectedKeys: keys
        });
        const {onPointIdChange} = this.props;
        if(onPointIdChange){
            onPointIdChange(keys);
        }
    }

    handleFeatureTreeExpanded(keys){
        this.setState({
            expandedKeys: keys
        });
    }
}

module.exports = FeaturesMultipleTree;