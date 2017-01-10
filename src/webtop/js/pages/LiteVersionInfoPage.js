/**
 * Created by benyue.liu on 2017/1/10.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Input,message} from 'antd';

class LiteVersionInfoPage extends Component {

    render(){

        const {lang} = this.props;
        return(
            <div className="v-lite-info-page">
                <div className="v-first-title">
                    {lang.enterpriseEditionFeatures}
                </div>
                <div className="v-second-title">
                    {lang.updatedVersionAndUse}
                </div>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: LiteVersionInfoPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
    ]
});