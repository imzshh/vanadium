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
        const { lang, appState, routes, parts, plants, current, context, showPartsCascader } = this.props;
        const { partId } = this.props.params;
        const url = `/parts/${partId}/`;
        const data = webtop.getPartsSubNav({appState,parts, plants,partId,url,lang});
        let selectKey = current;
        if(data && data.length){
            selectKey = current || data[0].id;
            data.forEach(item => {
                if(current.indexOf(item.id) != -1){
                    selectKey = item.id;
                }
            });
        }

        return (
            <div className='v-second-nav'>
                {
                    !showPartsCascader &&
                    <div>
                        <div className='v-second-logo' onClick={this.handleClick.bind(this)}>
                            <Icon type='bars'></Icon>
                        </div>
                        <div className='v-second-switch'>
                            <PartsSwitch partId={partId} isInit={true} onPartChange={this.handleGetPartInfo.bind(this)}/>
                        </div>
                    </div>
                }
                <div className='v-second-menu'>
                    <NavMenu data={data} current={selectKey} routes={routes} routeLevel={2} context={context}></NavMenu>
                </div>
            </div>
        )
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
        'plants',
        'appState'
    ],
    actionProps: [
    ]
});