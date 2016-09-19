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
        };
        this.fixtureNodeId = null;
    }

    render(){
        const {params,routes,fixtures} = this.props;
        if (!fixtures || !fixtures.count()) {
            return null;
        }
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
                            onShowFixturesTree={this.handleShowFixturesTree.bind(this)} onGetStationId={this.handleStationIdChange.bind(this)}/>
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
        const {fixtures, listFixturesRequest} = this.props;
        if (!fixtures || !fixtures.count()) {
            listFixturesRequest();
        }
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
                    if(stationReportId){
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
                }else if(threeRoutePath2.indexOf('stationFixturesReport') != -1){
                    let fourRoutePath = routes[3].path;
                    if(fourRoutePath.indexOf('edit') != -1){
                        url = url + `/${stationId}/stationFixturesReport/${stationReportId}/edit`;
                    }else if(fourRoutePath == 'new'){
                        url = url + `/${stationId}/stationFixturesReport/new`;
                    }else{
                        url = url + `/${stationId}/stationFixturesReport/${stationReportId}`;
                    }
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
        const {fixtures} = this.props;
        const {shopId} = this.props.params;
        if(key[0]){
            let nodes = key[0].split('_');
            if(nodes[0] == 'productStation'){
                this.fixtureNodeId = null;
                const newParams = {
                    shopId: shopId,
                    stationId: nodes[1]
                };
                this.loopShops(newParams,fixtures);
                this.changeStationIdInLocationUrl(nodes[1]);
            }
        }
    }

    handleStationIdChange(stationId){
        const {fixtures} = this.props;
        const {shopId} = this.props.params;
        if(stationId){
            this.fixtureNodeId = null;
            const newParams = {
                shopId: shopId,
                stationId: stationId
            };
            this.loopShops(newParams,fixtures);
            this.changeStationIdInLocationUrl(stationId);
        }
    }

    loopShops(params,fixtures){
        const {shopId,stationId} = params;
        if (!fixtures || !fixtures.count()) {
            return null;
        }
        fixtures.map(fixture => {
            const subGroups = fixture.get('subGroups');
            let type = fixture.get('type');
            if(type == 'shop' && fixture.get('id') == shopId){
                this.getFixtureIds(subGroups,stationId);
            }
            this.loopShops(params,subGroups);
        });
    };

    getFixtureIds(array,stationId){
        if(!array){
            return [];
        }
        array.forEach(item => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            if(type == 'productStation' && item.get('id') != stationId){
                return;
            }
            if(type == 'fixture' && !this.fixtureNodeId){
                this.fixtureNodeId = item.get('id');
            }
            if(subGroups && type != 'fixture'){
                this.getFixtureIds(subGroups,stationId);
            }
        });
    }

    changeStationIdInLocationUrl(id){
        let {shopId,stationId} = this.props.params;
        if(stationId == id){
            return;
        }
        let {routes} = this.props;
        let url = `/shops/${shopId}/stations/${id}`;
        if(routes.length == 2){
            url = url + `/stationFixturesReport`;
        }else if(routes.length == 3){
            if(routes[2].path.indexOf('fixtures') != -1){
                if(this.fixtureNodeId){
                    url = url + `/fixtures/${this.fixtureNodeId}`;
                }else{
                    url = url + `/fixtures`;
                }
            }else if(routes[2].path.indexOf('stationFixturesReport') != -1){
                url = url + `/stationFixturesReport`;
            }else{
                url = url + `/${routes[2].path}`;
            }
        }else if(routes.length == 4){
            if(routes[2].path.indexOf('fixtures') != -1){
                if(this.fixtureNodeId){
                    url = url + `/fixtures/${this.fixtureNodeId}/${routes[3].path}`;
                }else{
                    url = url + `/fixtures`;
                }
            }else if(routes[2].path.indexOf('stationFixturesReport') != -1){
                if(routes[3].path == 'new'){
                    url = url + `/stationFixturesReport/new`;
                }else{
                    url = url + `/stationFixturesReport`;
                }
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
        'lang',
        'fixtures'
    ],
    actionProps: [
        'listFixturesRequest'
    ]
});