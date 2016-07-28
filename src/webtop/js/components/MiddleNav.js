/**
 * Created by Administrator on 2016/6/15.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon} from 'antd';

import PartsSwitch from '../components/PartsSwitch';
import TopMenu from '../components/TopMenu';

function getNavData(url,lang){
    return [{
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
        id: 'points',
        url:  url + 'points',
        name: lang.monitoring
    },{
        id: 'samples',
        url:  url + 'samples',
        name: lang.sample
    },{
        id: 'correlation',
        url:  url + 'correlation',
        name: lang.correlation
    }];
}

class MiddleNav extends Component {

    render() {
        const {lang,shopId,onPartIdChange,partId,onRegionIdChange,regionId,current,context,showPartsCascader} = this.props;
        let url = `/shops/${shopId}/parts/`;
        if(partId && !isNaN(parseInt(partId))){
            url = `/shops/${shopId}/parts/${partId}/`;
        }
        if(regionId && !isNaN(parseInt(regionId))){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/`;
        }
        let data = getNavData(url,lang);
        let partsSwitchHtml = '';
        if(!showPartsCascader){
            partsSwitchHtml =  <div>
                <div className='v-middle-logo' onClick={this.handleClick.bind(this)}>
                    <Icon type='bars'></Icon>
                </div>
                <div className='v-middle-part'>
                    <PartsSwitch shopId={shopId} partId={partId} regionId={regionId} onPartIdChange={onPartIdChange} onRegionIdChange={onRegionIdChange}></PartsSwitch>
                </div>
            </div>;
        }
        return (
            <div className='v-two-level-menu'>
                {partsSwitchHtml}
                <div className='v-middle-menu'>
                    <div className='v-part-middle-menu'>
                        <TopMenu data={data} current={current} context={context}></TopMenu>
                    </div>
                </div>
            </div>
        )
    }

    handleClick(){
        if(this.props.onShowPartsTree){
            this.props.onShowPartsTree();
        }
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