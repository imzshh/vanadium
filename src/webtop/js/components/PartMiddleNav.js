/**
 * Created by Administrator on 2016/6/15.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Icon} from 'antd';

import PartsSwitch from '../components/PartsSwitch';
import NavMenu from '../components/NavMenu';

class PartMiddleNav extends Component {

    render() {
        const {lang,appState,routes,parts,params,current,context,showPartsCascader} = this.props;
        const {partId} = params;
        const url = this.getUrl();
        const data = webtop.getPartsSubNav({appState,parts,partId,url,lang});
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
                        <PartsSwitch partId={partId} isInit={true} onPartChange={this.handleGetPartInfo.bind(this)}/>
                    </div>
                </div>
                <div className='v-middle-menu'>
                    <NavMenu data={data} current={selectKey} routes={routes} routeLevel={2} context={context}></NavMenu>
                </div>
            </div>
        )
    }

    getUrl(){
        const {partId} = this.props.params;
        let url = `/parts/`;
        if(partId){
            url = `/parts/${partId}/`;
        }
        return url;
    }

    handleClick(){
        const {onShowPartsTree} = this.props;
        onShowPartsTree && onShowPartsTree();
    }

    handleGetPartInfo(part){
        const { onPartChange } = this.props;
        onPartChange && onPartChange(part);
    }
}

export default reduxUtility.connectComponent({
    component: PartMiddleNav,
    stateProps: [
        'lang',
        'parts',
        'appState'
    ],
    actionProps: [
    ]
});