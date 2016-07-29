/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Icon} from 'antd';

import FixtureNav from '../components/FixtureNav';
import FixtureTree from '../components/FixtureTree';

class FixturePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            isShowFixturesTree: false
        }
    }

    render(){
        const {params,routes} = this.props;
        const {shopId,fixtureId} = params;
        const {isShowFixturesTree} = this.state;
        let fixtureTreeHtml = <div>{this.props.children}</div>;
        if(isShowFixturesTree){
            fixtureTreeHtml = <div>
                <div className='v-page-left-tree'>
                    <Icon type='cross' onClick={this.handleIconClick.bind(this)}></Icon>
                    <FixtureTree shopId={shopId} fixtureId={fixtureId} onSelect={this.getFixturesTreeNode.bind(this)}></FixtureTree>
                </div>
                <div className='v-fixture-show-tree'>
                    {this.props.children}
                </div>
            </div>;
        }
        return (
            <div>
                <FixtureNav urlParams={params} context={this.context} routes={routes} showFixtureCascader={isShowFixturesTree}
                            onShowFixturesTree={this.handleShowFixturesTree.bind(this)}/>
                {fixtureTreeHtml}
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
        // const {shopId,fixtureId} = this.props.params;
        // if(!fixtureId){
        //     let url = `/shops/${shopId}/fixtures`;
        //     this.context.router.push(url);
        // }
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
            if(nodes[0] == 'fixture'){
                this.changeFixtureIdInLocationUrl(nodes[1]);
            }
        }
    }

    changeFixtureIdInLocationUrl(id){
        let {shopId,fixtureId} = this.props.params;
        let {routes} = this.props;
        let url = `/shops/${shopId}/fixtures/${id}`;
        if(routes[2]){
            url = url + `/${routes[2].path}`;
        }
        this.context.router.push(url);
    }
}


FixturePage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: FixturePage,
    stateProps: [
        'lang'
    ],
    actionProps: []
});