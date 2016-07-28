/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon} from 'antd';

import TopMenu from '../components/TopMenu';
import LinesSwitch from '../components/LinesSwitch';

import * as fixtureApi from '../apis/fixtureApi';

function getNavData(url,lang){
    return [{
        id: 'calibration',
        url: url + '/calibration',
        name: lang.calibrationRecord
    },{
        id: 'adjustment',
        url: url + '/adjustment',
        name: lang.adjustmentRecord
    },{
        id: 'relatedDimension',
        url: url + '/relatedDimension',
        name: lang.relatedDimension
    },{
        id: 'relatedPart',
        url: url + '/relatedPart',
        name: lang.relatedPart
    }];
}

class FixtureNav extends Component {

    render() {
        const {lang,context,urlParams,routes} = this.props;
        let current = 'calibrations';
        if(routes && routes[2]){
            current = routes[2].path;
        }
        let url = this.getFixtureUrl();
        let data = getNavData(url,lang);
        return (
            <div className='v-two-level-menu'>
                <div className='v-middle-logo'>
                    <Icon type='bars'></Icon>
                </div>
                <div className='v-middle-part'>
                    <LinesSwitch urlParams={urlParams} context={context} routes={routes}></LinesSwitch>
                </div>
                <div className='v-middle-menu'>
                    <div className='v-fixture-middle-menu'>
                        <TopMenu data={data} current={current} context={context}></TopMenu>
                    </div>
                </div>
            </div>
        )
    }

    getFixtureUrl(){
        const {urlParams} = this.props;
        const {shopId,fixtureId} = urlParams;
        let url = '';
        if(shopId && !isNaN(parseInt(shopId))){
            url = `/shops/${shopId}/fixture`;
            if(fixtureId && !isNaN(parseInt(fixtureId))){
                url = url + `/${fixtureId}`;
            }
        }
        return url;
    }
}

export default reduxUtility.connectComponent({
    component: FixtureNav,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});