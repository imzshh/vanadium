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
        url: url + 'calibration',
        name: lang.calibrationRecord
    },{
        id: 'adjustment',
        url: url + 'adjustment',
        name: lang.adjustmentRecord
    },{
        id: 'relevantPoints',
        url: url + 'relevantPoints',
        name: lang.relevantPoints
    }];
}

class FixtureNav extends Component {

    render() {
        const {lang,context,urlParams,routes,fixtures,onLineIdChange} = this.props;
        console.log('fixtures',fixtures);
        let current = 'calibrations';
        if(routes && routes.length == 2){

        }
        const {shopId} = urlParams;
        let url = `/shops/${shopId}/fixture/`;
        let data = getNavData(url,lang);
        return (
            <div className='v-middle-nav'>
                <div className='v-middle-logo'>
                    <Icon type='bars'></Icon>
                </div>
                <div className='v-middle-part'>
                    <LinesSwitch urlParams={urlParams} onLineIdChange={onLineIdChange}></LinesSwitch>
                </div>
                <div className='v-middle-menu'>
                    <TopMenu data={data} current={current} context={context}></TopMenu>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.props.listFixturesRequest();
    }
}

export default reduxUtility.connectComponent({
    component: FixtureNav,
    stateProps: [
        'lang',
        'fixtures'
    ],
    actionProps: [
        'setError',
        'listFixturesRequest'
    ]
});