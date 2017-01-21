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
        const {lang,routes,params,parts} = this.props;
        const {partId,regionId} = this.props.params;
        const {isShowPartsTree} = this.state;
        let current = '';
        if(routes[2] || partId){
            current = routes[2] ? routes[2].path : partId;
        }
        let partsTreeHtml = '',pageStyle = 'v-parts-page',contentStyle = '';
        if(isShowPartsTree){
            contentStyle = 'v-parts-right-content';
            pageStyle = 'v-parts-page v-parts-page-catalog-panel-expanded';
            partsTreeHtml = <div className='v-page-left-tree'>
                    <Icon type='cross' onClick={this.handleIconClick.bind(this)}></Icon>
                    <PartsTree partId={partId} regionId={regionId} onSelect={this.getPartsTreeNode.bind(this)}></PartsTree>
                </div>;
        }
        if(!parts || !parts.count()){
            return null;
        }
        return(
            <div>
                <PartMiddleNav routes={routes} current={current} params={params} onPartIdChange={this.changePartIdInLocationUrl.bind(this)} showPartsCascader={isShowPartsTree}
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
    }

    componentDidMount(){
        const {parts,listPartsRequest} = this.props;
        if(!parts || !parts.count()){
            listPartsRequest();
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
                    this.changeRegionIdInLocationUrl(modelId,nodes[1]);
                }
            }
        }
    }

    changePartIdInLocationUrl(id){
        const {routes,parts,appState,lang} = this.props;
        let url = `/parts/${id}`;
        const navList = webtop.getPartsSubNav({appState,parts,partId:id,url: url + '/',lang});
        if(routes){
            if(routes.length == 2){
                if(navList && navList.length){
                    url = url + `/${navList[0].id}`;
                }
            }else if(routes.length == 3){
                let path = this.getCurrentRoutePath(routes[2].path);
                if(path){
                    url = url + '/' + path;
                }
            }else if(routes.length == 4){
                let path2 = this.getCurrentRoutePath(routes[2].path);
                let path3 = this.getCurrentRoutePath(routes[3].path);
                if(path2){
                    url = url + '/' + path2;
                    if(path3){
                        url = url + '/' + path3;
                    }
                }
            }
        }
        this.context.router.push(url);
    }

    changeRegionIdInLocationUrl(newPartId,regionId){
        if(regionId){
            const {routes,parts,appState,lang} = this.props;
            let url = `/parts/${newPartId}/regions/${regionId}`;
            const navList = webtop.getPartsSubNav({appState,parts,partId:newPartId,url: url + '/',lang});
            if(routes){
                if(routes.length == 2){
                    if(navList && navList.length){
                        url = url + `/${navList[0].id}`;
                    }
                }else if(routes.length == 3){
                    let path = this.getCurrentRoutePath(routes[2].path);
                    if(path){
                        url = url + '/' + path;
                    }
                }else if(routes.length == 4){
                    let path2 = this.getCurrentRoutePath(routes[2].path);
                    let path3 = this.getCurrentRoutePath(routes[3].path);
                    if(path2){
                        url = url + '/' + path2;
                        if(path3){
                            url = url + '/' + path3;
                        }
                    }
                }
            }
            this.context.router.push(url);
        }
    }

    getCurrentRoutePath(path){
        let newPath = path;
        if(!newPath){
            return newPath;
        }
        if(newPath.indexOf('/') != -1){
            const pathList = path.split('/');
            newPath = pathList[0];
        }else if(newPath.indexOf(':') != -1){
            newPath = '';
        }
        return newPath;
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
        'parts',
        'regions'
    ],
    actionProps: [
        'listPartsRequest'
    ]
});