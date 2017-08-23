/**
 * Created by jianglei on 2016/4/20.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import LoadingControl from "LoadingControl";
import { Tree, Input, Popover } from 'antd';
const TreeNode = Tree.TreeNode;

class FeatureTree extends Component {

    constructor(props) {
        super(props);
        const { pointId } = props;
        this.state = {
            searchValue: null,
            selectedKey: pointId ? 'dimension_' + pointId : ''
        };
    }

    render() {
        const { parts, partId, regionId, lang, loading } = this.props;
        const { searchValue, selectedKey } = this.state;
        let regions = [],dimensions = [],treeNodes = [], selectedKeys = [],keys = [], featureNodes = [];

        const model = parts && partId && parts.getById(partId);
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
                        dimensionIdsInRegion.push(dimension.get('id'));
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
                    if (dimensionIdsInRegion.indexOf(dimension.get('id')) !== -1) {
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

        if(!keys || !keys.length){
            return null;
        }

        let key = selectedKey,isContinue = true;
        selectedKeys.forEach(item => {
            if(selectedKey && item.indexOf(selectedKey) != -1 && isContinue){
                key = item;
                isContinue = false;
            }
        });

        return (
            <div>
                <div className='v-points-input'>
                    <Input id="largeInput" size="large" placeholder={lang.search} className="v-input-no-left-right-border"
                            onChange={this.handleSearchChanged.bind(this)}/>
                </div>
                <div className='v-featurn-list'>
                    {
                        loading ? <LoadingControl isLoading={loading}/> :
                        <Tree defaultExpandAll autoExpandParent selectedKeys={[key]} onSelect={this.handleFeatureSelect.bind(this)}>
                            {treeNodes}
                        </Tree>
                    }
                </div>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        const { pointId } = nextProps;
        if(pointId != this.props.pointId){
            this.setState({
                selectedKey: pointId && 'dimension_' + pointId
            }); 
        }
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value
        });
    }

    handleFeatureSelect(key) {
        const {onCurrentNodeChanged} = this.props;
        onCurrentNodeChanged && onCurrentNodeChanged(key);
    }
}

export default reduxUtility.connectComponent({
    component: FeatureTree,
    stateProps: [
        'parts',
        'lang'
    ],
    actionProps: [

    ]
});