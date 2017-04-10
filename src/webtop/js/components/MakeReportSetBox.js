/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import SampleSetForm from './reportSetComponents/SampleSetForm';
import {Button,message,Select,Icon,Modal,Table} from 'antd';

class MakeReportSetBox extends Component {

    render(){
        const {lang} = this.props;
        return (
            <div className="v-make-report-set">
                <SampleSetForm data={{}}/>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: MakeReportSetBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});