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
        const {lang,shopId,onGetPartId,partId,onGetRegionId,regionId,current} = this.props;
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
            name: lang.overview
        },{
            id: 'pointsChart',
            url: url + 'pointsChart',
            name: lang.monitoringPointsChart
        },{
            id: 'dataDetails',
            url: url + 'dataDetails',
            name: lang.details
        },{
            id: 'allPoints',
            url:  url + 'allPoints',
            name: lang.monitoringPoints
        },{
            id: 'recordSamples',
            url:  url + 'recordSamples',
            name: lang.recordSamples
        },{
            id: 'correlation',
            url:  url + 'correlation',
            name: lang.correlation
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
                    <TopMenu data={data} current={current}></TopMenu>
                </div>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: MiddleNav,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});