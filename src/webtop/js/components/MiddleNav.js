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
        let url = `/shops/${shopId}/parts/`;
        if(partId && !isNaN(parseInt(partId))){
            url = `/shops/${shopId}/parts/${partId}/`;
        }
        if(regionId && !isNaN(parseInt(regionId))){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/`;
        }
        let data = [{
            id: 'overView',
            url: url + 'overView',
            name: '零件概览'
        },{
            id: 'dataDetails',
            url: url + 'dataDetails',
            name: '数据详情'
        },{
            id: 'allPoints',
            url:  url + 'allPoints',
            name: '所有测点'
        },{
            id: 'pointsChart',
            url: url + 'pointsChart',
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
                    <TopMenu data={data}></TopMenu>
                </div>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: MiddleNav,
    stateProps: [
    ],
    actionProps: [
    ]
});