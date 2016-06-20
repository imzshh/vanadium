/**
 * Created by Administrator on 2016/6/15.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon} from 'antd';

import PartsSwitch from '../components/PartsSwitch';
import TopMenu from '../components/TopMenu';

class MiddleNav extends Component {
    render() {
        const {shopId,onGetPartId,partId,onGetRegionId,regionId} = this.props;
        let data = [{
            id: 22,
            url: '/launchpad',
            name: '零件概览'
        },{
            id: 33,
            url: '/launchpad',
            name: '数据详情'
        },{
            id: 23,
            url: '/launchpad',
            name: '所有测点'
        },{
            id: 343,
            url: '/launchpad',
            name: '测点图'
        }];
        return (
            <div className='v-middle-nav'>
                <div className='v-middle-logo'>
                    <Icon type="setting"></Icon>
                </div>
                <div className='v-middle-part'>
                    <PartsSwitch shopId={shopId} partId={partId} regionId={regionId} onGetPartId={onGetPartId} onGetRegionId={onGetRegionId}></PartsSwitch>
                </div>
                <div className='v-middle-menu'>
                    <TopMenu data={data} onMenuId={this.getMenuId.bind(this)}></TopMenu>
                </div>
            </div>
        )
    }

    getMenuId(id){
        if(this.props.onGetMenuId){
            this.props.onGetMenuId(id);
        }
    }
}

export default reduxUtility.connectComponent({
    component: MiddleNav,
    stateProps: [
    ],
    actionProps: [
    ]
});