/**
 * Created by Administrator on 2016/6/15.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Icon} from 'antd';

import PartsSwitch from '../components/PartsSwitch';
import NavMenu from '../components/NavMenu';

class PartMiddleNav extends Component {

    render() {
        const {lang,appState,routes,groups,params,onPartIdChange,onRegionIdChange,current,context,showPartsCascader} = this.props;
        const {shopId,partId,regionId} = params;
        const url = this.getUrl();
        const data = webtop.getPartsSubNav({appState,groups,partId,url,lang});
        let selectKey = current;
        if(data && data.length){
            selectKey = current || data[0].id;
            data.forEach(item => {
                if(current.indexOf(item.id) != -1){
                    selectKey = item.id;
                }
            });
        }
        let partsSwitchStyle = 'v-hide-div';
        if(!showPartsCascader){
            partsSwitchStyle =  '';
        }
        return (
            <div className='v-two-level-menu'>
                <div className={partsSwitchStyle}>
                    <div className='v-middle-logo' onClick={this.handleClick.bind(this)}>
                        <a>
                            <Icon type='bars'></Icon>
                        </a>
                    </div>
                    <div className='v-middle-part'>
                        <PartsSwitch shopId={shopId} partId={partId} regionId={regionId} isInit={true} onPartIdChange={onPartIdChange} onRegionIdChange={onRegionIdChange}></PartsSwitch>
                    </div>
                </div>
                <div className='v-middle-menu'>
                    <NavMenu data={data} current={selectKey} routes={routes} routeLevel={2} context={context}></NavMenu>
                </div>
            </div>
        )
    }

    getUrl(){
        const {shopId,partId,regionId} = this.props.params;
        let url = `/shops/${shopId}/parts/`;
        if(partId){
            url = `/shops/${shopId}/parts/${partId}/`;
        }
        if(regionId){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/`;
        }
        return url;
    }

    handleClick(){
        const {onShowPartsTree} = this.props;
        if(onShowPartsTree){
            onShowPartsTree();
        }
    }
}

export default reduxUtility.connectComponent({
    component: PartMiddleNav,
    stateProps: [
        'lang',
        'groups',
        'appState'
    ],
    actionProps: [
    ]
});