/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Icon} from 'antd';

import FixtureNav from '../components/FixtureNav';
import FixtureTree from '../components/FixtureTree';

class StationsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            isShowFixturesTree: false
        }
    }

    render(){
        const {params,routes} = this.props;
        const {shopId,stationId} = params;
        const {isShowFixturesTree} = this.state;
        let fixtureTreeHtml = '';
        let subPageClass = '';
        if(isShowFixturesTree){
            subPageClass = 'v-fixture-show-tree';
            fixtureTreeHtml = <div className='v-page-left-tree'>
                    <Icon type='cross' onClick={this.handleIconClick.bind(this)}></Icon>
                    <FixtureTree shopId={shopId} stationId={stationId} onSelect={this.getFixturesTreeNode.bind(this)}></FixtureTree>
                </div>;
        }
        return (
            <div>
                <FixtureNav urlParams={params} context={this.context} routes={routes} showFixtureCascader={isShowFixturesTree}
                            onShowFixturesTree={this.handleShowFixturesTree.bind(this)}/>
                <div className={subPageClass}>
                    {fixtureTreeHtml}
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillMount(){
        let isShow = webtop.getLocalStorageItem('fixturePage_tree');
        if(!isShow || isShow == 'false'){
            isShow = false;
        }else if(isShow == 'true'){
            isShow = true;
        }
        this.setState({
            isShowFixturesTree: isShow
        });
        this.initStationsPageRoute();
    }

    initStationsPageRoute(){
        const {shopId,stationId,fixtureId,stationReportId} = this.props.params;
        const {routes} = this.props;
        if(routes){
            let url = `/shops/${shopId}/stations`;
            if(routes.length == 2){
                if(stationId){
                    url = url + `/${stationId}`;
                }
            }else if(routes.length == 3){
                let threeRoutePath = routes[2].path;
                if(threeRoutePath.indexOf('stationFixturesReport') != -1){
                    url = url + `/${stationId}/stationFixturesReport`;
                    if(stationReportId && !isNaN(parseInt(stationReportId))){
                        url = url + `/${stationReportId}`;
                    }
                }else if(threeRoutePath.indexOf('fixtures') != -1){
                    url = url + `/${stationId}/fixtures`;
                    if(fixtureId){
                        url = url + `/${fixtureId}`;
                    }
                }
            }else if(routes.length == 4){
                let threeRoutePath2 = routes[2].path;
                if(threeRoutePath2.indexOf('fixtures') != -1){
                    url = url + `/${stationId}/fixtures/${fixtureId}/${routes[3].path}`;
                }
            }
            this.context.router.push(url);
        }
    }

    handleIconClick(){
        const {isShowFixturesTree} = this.state;
        webtop.setLocalStorageItem('fixturePage_tree','' + !isShowFixturesTree);
        this.setState({
            isShowFixturesTree: !isShowFixturesTree
        });
    }

    handleShowFixturesTree(){
        const {isShowFixturesTree} = this.state;
        webtop.setLocalStorageItem('fixturePage_tree',''+ !isShowFixturesTree);
        this.setState({
            isShowFixturesTree: !isShowFixturesTree
        });
    }

    getFixturesTreeNode(key){
        if(key[0]){
            let nodes = key[0].split('_');
            if(nodes[0] == 'productStation'){
                this.changeStationIdInLocationUrl(nodes[1]);
            }
        }
    }

    changeStationIdInLocationUrl(id){
        let {shopId,stationId,fixtureId} = this.props.params;
        if(stationId == id){
            return;
        }
        let {routes} = this.props;
        let url = `/shops/${shopId}/stations/${id}`;
        if(routes){
            if(routes.length == 2){
                if(stationId && isNaN(parseInt(stationId))){
                    url = url + `/${stationId}`;
                }else{
                    url = url + `/stationFixturesReport`;
                }
            }else if(routes.length == 3){
                if(routes[2].path.indexOf('fixtures') != -1){
                    if(fixtureId && isNaN(parseInt(fixtureId))){
                        url = url + `/fixtures/${fixtureId}`;
                    }else{
                        url = url + `/fixtures/calibrations`;
                    }
                }else if(routes[2].path.indexOf('stationFixturesReport') != -1){
                    url = url + `/stationFixturesReport`;
                }else{
                    url = url + `/${routes[2].path}`;
                }
            }else if(routes.length == 4){
                url = url + `/fixtures/${routes[3].path}`;
            }
        }
        this.context.router.push(url);
    }
}


StationsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: StationsPage,
    stateProps: [
        'lang'
    ],
    actionProps: []
});