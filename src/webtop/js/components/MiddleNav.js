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
        return (
            <div className='v-middle-nav'>
                <div className='v-middle-logo'>
                    <Icon type="setting"></Icon>
                </div>
                <div className='v-middle-part'>
                    <PartsSwitch shopId={shopId} partId={partId} regionId={regionId} onGetPartId={onGetPartId} onGetRegionId={onGetRegionId}></PartsSwitch>
                </div>
                <div className='v-middle-menu'>
                    <TopMenu data></TopMenu>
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