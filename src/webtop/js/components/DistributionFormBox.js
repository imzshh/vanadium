/**
 * Created by Administrator on 2016-7-14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {InputNumber} from 'antd';

class DistributionFormBox extends Component {

    render(){
        const {lang,form,data} = this.props;
        const { getFieldProps } = form;
        let limit = '',amountOfCycles = '';
        if(data){
            limit = data.limit;
            amountOfCycles = data.amountOfCycles;
        }
        return (
            <ul className='v-show-ul'>
                <li>{lang.percentage}:</li>
                <li><InputNumber min={0} max={100} {...getFieldProps('limit',{initialValue: limit})}/></li>
                <li>%</li><br/>
                <li>{lang.samplesCount}:</li>
                <li><InputNumber min={0} {...getFieldProps('amountOfCycles',{initialValue: amountOfCycles})}/></li>
            </ul>
        )
    }
}

export default reduxUtility.connectComponent({
    component: DistributionFormBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});