/**
 * Created by Administrator on 2016-7-14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {InputNumber} from 'antd';

class SixSigmaFormBox extends Component {

    render(){
        const {lang,form,data} = this.props;
        const { getFieldProps } = form;
        let amountOfCycles = null,limit = null;
        if(data && data.category == 'sixSigma'){
            limit = data.limit;
            amountOfCycles = data.amountOfCycles;
        }
        return (
            <ul className='v-show-ul'>
                <li style={{marginLeft:'22px'}}>{lang.sixSigma}:</li>
                <li><InputNumber min={0} max={100} {...getFieldProps('limit',{initialValue: limit || null})}/>{lang.times}sigma</li>
                <br/>
                <li>{lang.samplesCount}:</li>
                <li><InputNumber min={0} {...getFieldProps('amountOfCycles',{initialValue: amountOfCycles || null})}/></li>
            </ul>
        )
    }
}

export default reduxUtility.connectComponent({
    component: SixSigmaFormBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});