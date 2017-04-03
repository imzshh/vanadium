/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row, Tree, Input,Popover} from 'antd';
const TreeNode = Tree.TreeNode;

class FeaturesMultipleTree extends Component {

    constructor() {
        super();
        this.state = {
            searchValue: null,
            selectedKeys: []
        };
    }

    render() {
        const {model,regionId,lang,style} = this.props;
        const {searchValue,selectedKeys} = this.state;
        let regions = [],dimensions = [],treeNodes = [], keys = [], featureNodes = [];
        if(model){
            regions = model.get('regions');
            dimensions = model.get('dimensions');
        }
        if (dimensions) {
            const dimensionIdsInRegion = [];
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
                        let treeNodeStyle = '';
                        if (searchValue && featureName.toUpperCase().indexOf(searchValue.toUpperCase()) === -1) {
                            treeNodeStyle = 'v-hide-tree';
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
                        dimensionIdsInRegion.push(dimension.get('id'));
                        featureNodes.push(<TreeNode title={titleHtml} key={key} className={treeNodeStyle}></TreeNode>);
                    });

                    let key = "region_" + region.get('id');
                    treeNodes.push(<TreeNode title={region.get('name')} key={key}>{featureNodes}</TreeNode>);
                    keys.push(key);
                });
            }

            if (!regionId) {
                featureNodes = [];
                dimensions.forEach(dimension => {
                    if (dimensionIdsInRegion.indexOf(dimension.get('id')) !== -1) {
                        return;
                    }
                    let featureName = dimension.get('code');
                    let treeNodeStyle = '';
                    if (searchValue && featureName.toUpperCase().indexOf(searchValue.toUpperCase()) === -1) {
                        treeNodeStyle = 'v-hide-tree';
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
                    featureNodes.push(<TreeNode title={titleHtml} key={key} className={treeNodeStyle}></TreeNode>);
                });

                treeNodes.push(<TreeNode title={lang.pointsWithoutAnyRegion} key="no-region">{featureNodes}</TreeNode>);
                keys.push("no-region");
            }
        }
        if(!keys || !keys.length){
            return null;
        }
        let treeHtml = <Tree checkable={true} defaultExpandAll checkedKeys={selectedKeys} autoExpandParent selectedKeys={[]}
                             onCheck={this.handleFeatureCheck.bind(this)}>
            {treeNodes}
        </Tree>;
        return (
            <div style={{backgroundColor: "#ffffff",border: "1px solid #d9d9d9"}}>
                <Input id="largeInput" size="large" placeholder={lang.search} className="v-no-border-radius v-input-only-bottom-border"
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

    componentDidMount(){
        const {parts,listPartsRequest,partId,dimensions,getModelDetailRequest} = this.props;
        if(!parts || !parts.count()){
            listPartsRequest && listPartsRequest();
        }
        if(partId && (!dimensions || !dimensions.count())){
            getModelDetailRequest && getModelDetailRequest({modelId:partId});
        }
    }

    componentWillReceiveProps(nextProps) {
        const {getModelDetailRequest} = this.props;
        if(nextProps.partId != this.props.partId){
            getModelDetailRequest && getModelDetailRequest({modelId:nextProps.partId});
        }
    }

    shouldComponentUpdate(nextProps,nextState){
        const {model,regionId,style} = this.props;
        const {searchValue,selectedKeys} = this.state;
        return nextProps.model != model || nextProps.regionId != regionId ||
            nextProps.style != style || nextState.searchValue != searchValue ||
            nextState.selectedKeys != selectedKeys;
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value,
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
}

export default reduxUtility.connectComponent({
    component: FeaturesMultipleTree,
    stateProps: [
        'appState',
        'lang',
        'models',
        'dimensions',
        'parts'
    ],
    actionProps: [
        'setError',
        'listPartsRequest',
        'getModelDetailRequest'
    ]
});