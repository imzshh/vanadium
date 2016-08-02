/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Icon} from 'antd';

import FixtureNav from '../components/FixtureNav';
import FixtureTree from '../components/FixtureTree';
import FixturesMenu from '../components/FixturesMenu';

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
        let fixtureTreeHtml = <div>
            <div className="v-fixtureId-menu">
                <FixturesMenu urlParams={params} context={this.context} routes={routes}></FixturesMenu>
            </div>
            {this.props.children}
        </div>;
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
                {fixtureTreeHtml}
                <div className={subPageClass}>
                    <div className="v-fixtureId-menu">
                        <FixturesMenu urlParams={params} context={this.context} routes={routes}></FixturesMenu>
                    </div>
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
                this.changeFixtureIdInLocationUrl(nodes[1]);
            }
        }
    }

    changeFixtureIdInLocationUrl(id){
        let {shopId,stationId} = this.props.params;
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
                    url = url + `/fixtureChart`;
                }
            }else if(routes.length == 3){
                url = url + `/${routes[2].path}`;
            }else if(routes.length == 4){
                url = url + `/${routes[2].path}/${routes[3].path}`;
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