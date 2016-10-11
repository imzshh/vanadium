/**
 * Created by jianglei on 2016/4/20.
 */
import React, {Component, PropTypes} from 'react';
import {Row, Tree, Input,Popover} from 'antd';
const TreeNode = Tree.TreeNode;
class FeatureTree extends Component {

    constructor() {
        super();
        this.state = {
            searchValue: null,
            expandedKeys: [],
            selectedKey: '',
            expandedFlag: false
        };
    }

    render() {
        const {model,regionId,lang} = this.props;
        const {searchValue,expandedKeys,expandedFlag,selectedKey} = this.state;
        let regions = [],dimensions = [],treeNodes = [], selectedKeys = [],keys = [], featureNodes = [];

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
                        } else {
                            titleHtml = featureName;
                        }
                        featureNodes.push(<TreeNode title={titleHtml} key={key}></TreeNode>);
                        selectedKeys.push(key);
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
                    } else {
                        titleHtml = featureName;
                    }
                    featureNodes.push(<TreeNode title={titleHtml} key={key}></TreeNode>);
                    selectedKeys.push(key);
                });

                treeNodes.push(<TreeNode title={lang.pointsWithoutAnyRegion} key="no-region">{featureNodes}</TreeNode>);
                keys.push("no-region");
            }
        }

        if(expandedFlag && !searchValue){
            keys = expandedKeys;
        }

        let key = '',isContinue = true;
        selectedKeys.forEach(item => {
            if(selectedKey && item.indexOf(selectedKey) != -1 && isContinue){
                key = item;
                isContinue = false;
            }
        });

        return (
            <div>
                <div className='v-points-input'>
                    <Input id="largeInput" size="large" placeholder="搜索"
                            onChange={this.handleSearchChanged.bind(this)}/>
                </div>
                <div className='v-featurn-list'>
                    <Tree expandedKeys={keys} autoExpandParent selectedKeys={[key]} onSelect={this.handleFeatureSelect.bind(this)}
                          onExpand={this.handleFeatureTreeExpanded.bind(this)}>
                        {treeNodes}
                    </Tree>
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {pointId} = this.props;
        if(pointId){
            this.setState({
                selectedKey: 'dimension_'+pointId
            });
        }
    }

    componentDidMount(){
       this.getDimensionIdPushUrl(this.props);
    }

    componentWillReceiveProps(nextProps){
        const {model,regionId,isUrlChange,pointId} = nextProps;
        let isUpdate = model != this.props.model ||
                    regionId != this.props.regionId;
        if(isUpdate){
            this.getDimensionIdPushUrl(nextProps);
        }
    }

    getDimensionIdPushUrl(nowProps){
        const {model,regionId,isUrlChange,pointId} = nowProps;
        let regions = [],dimensions = [];
        if(model){
            regions = model.get('regions');
            dimensions = model.get('dimensions');
        }
        if(isUrlChange){
            const pointIdKeys = this.getFirstPointId(regions,dimensions,regionId);
            if(pointIdKeys && pointIdKeys.length){
                this.props.onCurrentNodeChanged(pointIdKeys);
            }
        }else{
            if(pointId){
                let key = 'dimension_' + pointId;
                this.props.onCurrentNodeChanged([key]);
            }
        }
    }

    handleSearchChanged(e) {
        this.setState({searchValue: e.target.value});
    }

    handleFeatureSelect(key) {
        this.setState({
            selectedKey: key[0]
        });
        this.props.onCurrentNodeChanged(key);
    }

    handleFeatureTreeExpanded(keys){
        this.setState({
            expandedKeys: keys,
            expandedFlag: true
        });
    }

    getFirstPointId(regions,dimensions,regionId){
        let pointIdKeys = [];
        if (dimensions) {
            if (regions) {
                regions.forEach(region => {
                    if (regionId && region.get('id') != regionId) {
                        return;
                    }
                    let dimensionIdsOfRegion = region.get('dimensionIds');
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
            }

            if (!regionId) {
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
            }
        }
        return pointIdKeys;
    }
}

module.exports = FeatureTree;