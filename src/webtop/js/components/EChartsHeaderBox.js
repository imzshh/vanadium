/**
 * Created by benyue.liu on 2017/4/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import {Button,message,Select,Icon,Modal,Table} from 'antd';

class EChartsHeaderBox extends Component {

    render(){
        const {lang,data} = this.props;
        return (
            <div className="v-report-header">
                <div>
                    <label className="v-title-font">KKKKKK</label>
                    <span>sadhflk</span>
                </div>
                <div>
                    <label className="v-title-font">GGGGGG</label>
                    <span>asads</span>
                </div>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: EChartsHeaderBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});