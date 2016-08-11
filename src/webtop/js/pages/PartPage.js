/**
 * Created by Administrator on 2016/6/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Icon} from 'antd';

import PartMiddleNav from '../components/PartMiddleNav';
import PartsTree from '../components/PartsTree';

class PartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            isShowPartsTree: false
        }
    }

    render(){
        const {lang,routes} = this.props;
        const {shopId,partId,regionId} = this.props.params;
        const {isShowPartsTree} = this.state;
        let current = '';
        if(routes[2] || (partId && isNaN(parseInt(partId)))){
            current = routes[2] ? routes[2].path : partId;
        }
        let partsTreeHtml = '',pageStyle = 'v-parts-page',contentStyle = '';
        if(isShowPartsTree){
            contentStyle = 'v-parts-right-content';
            pageStyle = 'v-parts-page v-parts-page-catalog-panel-expanded';
            partsTreeHtml = <div className='v-page-left-tree'>
                    <Icon type='cross' onClick={this.handleIconClick.bind(this)}></Icon>
                    <PartsTree shopId={shopId} partId={partId} regionId={regionId} onSelect={this.getPartsTreeNode.bind(this)}></PartsTree>
                </div>;
        }
        return(
            <div>
                <PartMiddleNav routes={routes} current={current} shopId={shopId} partId={partId} regionId={regionId} onPartIdChange={this.changePartIdInLocationUrl.bind(this)} showPartsCascader={isShowPartsTree}
                           onRegionIdChange={this.changeRegionIdInLocationUrl.bind(this)} context={this.context} onShowPartsTree={this.showPartsTreeCard.bind(this)}/>
                <div className={pageStyle}>
                    {partsTreeHtml}
                    <div className={contentStyle}>
                        {this.props.children}
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let isShow = webtop.getLocalStorageItem('partPage_tree');
        if(!isShow || isShow == 'false'){
            isShow = false;
        }else if(isShow == 'true'){
            isShow = true;
        }
        this.setState({
            isShowPartsTree: isShow
        });
        this.initPartsPageRoute();
    }

    initPartsPageRoute(){
        const {shopId,partId,regionId,pointId,reportId} = this.props.params;
        const {routes} = this.props;
        if(routes){
            let url = `/shops/${shopId}/parts`;
            if(partId && !isNaN(parseInt(partId))){
                url = url + `/${partId}`;
                if(regionId && !isNaN(parseInt(regionId))){
                    url = url + `/regions/${regionId}`;
                }
            }
            if(routes.length == 2){
                if(partId && isNaN(parseInt(partId))){
                    url = url + `/${partId}`;
                }
            }else if(routes.length == 3){
                let threeRoutePath = routes[2].path;
                if(threeRoutePath.indexOf('points') != -1){
                    url = url + `/points`;
                    if(pointId){
                        url = url + `/${pointId}`;
                    }
                }else if(threeRoutePath.indexOf('pointChart') != -1){
                    url = url + `/pointChart`;
                    if(reportId){
                        url = url + `/${reportId}`;
                    }
                }else{
                    url = url + `/${threeRoutePath}`;
                }
            }else if(routes.length == 4){
                let threeRoutePath2 = routes[2].path;
                if(threeRoutePath2.indexOf('points') != -1){
                    url = url + `/points/${pointId}/${routes[3].path}`;
                }else{
                    url = url + `/${threeRoutePath2}/${routes[3].path}`;
                }
            }
            this.context.router.push(url);
        }
    }

    handleIconClick(){
        const {isShowPartsTree} = this.state;
        webtop.setLocalStorageItem('partPage_tree','' + !isShowPartsTree);
        this.setState({
            isShowPartsTree: !isShowPartsTree
        });
    }

    showPartsTreeCard(){
        const {isShowPartsTree} = this.state;
        webtop.setLocalStorageItem('partPage_tree',''+ !isShowPartsTree);
        this.setState({
            isShowPartsTree: !isShowPartsTree
        });
    }

    getPartsTreeNode(key){
        if(key[0]){
            let nodes = key[0].split('_');
            if(nodes[0] == 'part'){
                this.changePartIdInLocationUrl(nodes[1]);
            }else if(nodes[0] == 'region'){
                const {regions} = this.props;
                const region = regions.getById(nodes[1]);
                const modelId = region.get('modelId');
                if(modelId){
                    this.changePartIdAndRegionIdInLocationUrl(modelId,nodes[1]);
                }
            }
        }
    }

    changePartIdAndRegionIdInLocationUrl(newPartId,regionId){
        let {shopId,partId} = this.props.params;
        let {routes} = this.props;
        let url = `/shops/${shopId}/parts/${newPartId}/regions/${regionId}`;
        if(routes){
            if(routes.length == 2){
                if(partId && isNaN(parseInt(partId))){
                    url = url + '/' + partId;
                }else{
                    url = url + '/pointChart';
                }
            }else if(routes.length == 3){
                let path = this.getThirdStageRoutes(routes[2].path);
                url = url + '/' + path;
            }else if(routes.length == 4){
                let path2 = this.getThirdStageRoutes(routes[2].path);
                url = url + '/' + path2 + '/' + routes[3].path;
            }
        }
        this.context.router.push(url);
    }

    changePartIdInLocationUrl(id){
        let {shopId,partId} = this.props.params;
        let {routes} = this.props;
        let url = `/shops/${shopId}/parts/${id}`;
        if(routes){
            if(routes.length == 2){
                if(partId && isNaN(parseInt(partId))){
                    url = url + '/' + partId;
                }else{
                    url = url + '/pointChart';
                }
            }else if(routes.length == 3){
                let path = this.getThirdStageRoutes(routes[2].path);
                url = url + '/' + path;
            }else if(routes.length == 4){
                let path2 = this.getThirdStageRoutes(routes[2].path);
                url = url + '/' + path2 + '/' + routes[3].path;
            }
        }
        this.context.router.push(url);
    }

    changeRegionIdInLocationUrl(newPartId,regionId){
        if(regionId){
            let {shopId,partId} = this.props.params;
            let {routes} = this.props;
            let url = `/shops/${shopId}/parts/${newPartId}/regions/${regionId}`;
            if(routes){
                if(routes.length == 2){
                    if(partId && isNaN(parseInt(partId))){
                        url = url + `/${partId}`;
                    }else{
                        url = url + '/pointChart';
                    }
                }else if(routes.length == 3){
                    let path = this.getThirdStageRoutes(routes[2].path);
                    url = url + '/' + path;
                }else if(routes.length == 4){
                    let path2 = this.getThirdStageRoutes(routes[2].path);
                    url = url + '/' + path2 + '/' + routes[3].path;
                }
            }
            this.context.router.push(url);
        }
    }

    getThirdStageRoutes(path){
        let {pointId} = this.props.params;
        if(path.indexOf('points') !== -1){
            path = 'points';
            if(pointId && !isNaN(parseInt(pointId))){
                path = `points/${pointId}`;
            }
            if(pointId && isNaN(parseInt(pointId))){
                path = 'points/' + pointId;
            }
        }else if(path.indexOf('pointChart') !== -1){
            path = 'pointChart';
        }
        return path;
    }
}

PartPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartPage,
    stateProps: [
        'lang',
        'models',
        'regions'
    ],
    actionProps: [
    ]
});