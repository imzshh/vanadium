/**
 * Created by Administrator on 2016-7-14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {InputNumber,Select,Checkbox} from 'antd';

const Option = Select.Option;

class ProcessControlFormBox extends Component {

    render(){
        const {lang,form,data} = this.props;
        const { getFieldProps } = form;
        let limitType = 'auto',lowerLimit = null,upperLimit = null,controlMode = 'X-R',amountOfGroups = null,capacityOfGroup = null,
            outOfStdLimit = null,oneSideBacktracking = null,monotonicBacktracking = null,alternateBacktracking = null,
            oneSideAndOutOfTwoStdRecurrence = null,oneSideAndOutOfTwoStdBacktracking = null,oneSideAndOutOfOneStdRecurrence = null,
            oneSideAndOutOfOneStdBacktracking = null,inOneStdRecurrence = null,outOfOneStdRecurrence = null;
        if(data && data.category == 'processControl'){
            limitType = data.limitType;
            lowerLimit = data.lowerLimit;
            upperLimit = data.upperLimit;
            controlMode = data.controlMode;
            amountOfGroups = data.amountOfGroups;
            capacityOfGroup = data.capacityOfGroup;
            if(data.controlSetting.outOfStd){
                outOfStdLimit = data.controlSetting.outOfStd.limit;
            }
            if(data.controlSetting.oneSide){
                oneSideBacktracking = data.controlSetting.oneSide.backtracking;
            }
            if(data.controlSetting.monotonic){
                monotonicBacktracking = data.controlSetting.monotonic.backtracking;
            }
            if(data.controlSetting.alternate){
                alternateBacktracking = data.controlSetting.alternate.backtracking;
            }
            if(data.controlSetting.oneSideAndOutOfTwoStd){
                oneSideAndOutOfTwoStdRecurrence = data.controlSetting.oneSideAndOutOfTwoStd.recurrence;
                oneSideAndOutOfTwoStdBacktracking = data.controlSetting.oneSideAndOutOfTwoStd.backtracking;
            }
            if(data.controlSetting.oneSideAndOutOfOneStd){
                oneSideAndOutOfOneStdRecurrence = data.controlSetting.oneSideAndOutOfOneStd.recurrence;
                oneSideAndOutOfOneStdBacktracking = data.controlSetting.oneSideAndOutOfOneStd.backtracking;
            }
            if(data.controlSetting.inOneStd){
                inOneStdRecurrence = data.controlSetting.inOneStd.recurrence;
            }
            if(data.controlSetting.outOfOneStd){
                outOfOneStdRecurrence = data.controlSetting.outOfOneStd.recurrence;
            }
        }
        const radioStyle = {
            height: '30px',
            lineHeight: '30px',
            marginRight: '0px'
        };
        const inputStyle = {
            margin: '5px 5px'
        };

        let limit_type = form.getFieldValue('limitType');
        if(!limit_type){
            limit_type = limitType;
        }
        let upperOrLowerDisabled = false;
        if(limit_type == 'auto'){
            upperOrLowerDisabled = true;
        }
        return (
            <ul className='v-process-ul'>
                <li>{lang.groupsCount}:<InputNumber style={inputStyle} {...getFieldProps('amountOfGroups',{initialValue: amountOfGroups || null})}/></li>
                <li>{lang.subGroupCapacity}:<InputNumber style={inputStyle} {...getFieldProps('capacityOfGroup',{initialValue: capacityOfGroup || null})}/></li><br/>
                <li>{lang.controlModel}:</li>
                <li>
                    <Select style={{width: 200}} {...getFieldProps('controlMode',{initialValue: controlMode || 'X-R'})}>
                        <Option value='X-R'>{lang.averageAndRange}</Option>
                        <Option value='X-S'>{lang.averageAndStandardDeviation}</Option>
                        <Option value='X-MR'>{lang.individualMovingRange}</Option>
                    </Select>
                </li><br/>
                <li>{lang.upperLimitAndLowerLimitSet}:</li>
                <li>
                    <Select style={{width: 200}} {...getFieldProps('limitType',{initialValue: limitType || 'auto'})}>
                        <Option key='auto' value='auto'>{lang.autoCalculate}</Option>
                        <Option key='specified' value='specified'>{lang.appointUpperLimitAndLowerLimit}</Option>
                    </Select>
                </li><br/>
                <li>{lang.upperLimit}:<InputNumber style={inputStyle} disabled={upperOrLowerDisabled} {...getFieldProps('upperLimit',{initialValue: upperLimit || null})}/></li>
                <li>{lang.lowerLimit}:<InputNumber style={inputStyle} disabled={upperOrLowerDisabled} {...getFieldProps('lowerLimit',{initialValue: lowerLimit || null})}/></li><br/>
                <li><Checkbox style={radioStyle} {...getFieldProps('outOfStd')}>{lang.singlePointAwayFromTheCenterLine}{lang.exceed}</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('limit',{initialValue: outOfStdLimit || null})}/>{lang.pcs}{lang.standardDeviation}</li><br/>
                <li><Checkbox style={radioStyle} {...getFieldProps('oneSide')}>{lang.continuous}</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('oneSideBacktracking',{initialValue: oneSideBacktracking || null})}/>{lang.pointAtTheCenterLineOnOneSide}</li><br/>
                <li><Checkbox style={radioStyle} {...getFieldProps('monotonic')}>{lang.continuous}</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('monotonicBacktracking',{initialValue: monotonicBacktracking || null})}/>{lang.pointRiseOrDecline}</li><br/>
                <li><Checkbox style={radioStyle} {...getFieldProps('alternate')}>{lang.continuous}</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('alternateBacktracking',{initialValue: alternateBacktracking || null})}/>{lang.pointUpAndDownAlternately}</li><br/>
                <li>
                    <Checkbox style={radioStyle} {...getFieldProps('oneSideAndOutOfTwoStd')}>{lang.continuous}</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('oneSideAndOutOfTwoStdBacktracking',{initialValue: oneSideAndOutOfTwoStdBacktracking || null})}/>{lang.pcs}{lang.inThePoints}
                    <InputNumber style={inputStyle} {...getFieldProps('oneSideAndOutOfTwoStdRecurrence',{initialValue: oneSideAndOutOfTwoStdRecurrence || null})}/>{lang.pcs}{lang.distanceOfPointsAndCenterLine}{lang.exceed}2{lang.pcs}{lang.standardDeviation}（{lang.sameSide}）
                </li><br/>
                <li>
                    <Checkbox style={radioStyle} {...getFieldProps('oneSideAndOutOfOneStd')}>{lang.continuous}</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('oneSideAndOutOfOneStdBacktracking',{initialValue: oneSideAndOutOfOneStdBacktracking || null})}/>{lang.pcs}{lang.inThePoints}
                    <InputNumber style={inputStyle} {...getFieldProps('oneSideAndOutOfOneStdRecurrence',{initialValue: oneSideAndOutOfOneStdRecurrence || null})}/>{lang.pcs}{lang.distanceOfPointsAndCenterLine}{lang.exceed}1{lang.pcs}{lang.standardDeviation}（{lang.sameSide}）
                </li><br/>
                <li>
                    <Checkbox style={radioStyle} {...getFieldProps('inOneStd')}>{lang.continuous}</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('inOneStdRecurrence',{initialValue: inOneStdRecurrence || null})}/>{lang.pcs}{lang.pointsAreArrangedInTheCenterLine}1{lang.pcs}{lang.standardDeviation}{lang.confineTo}（{lang.eitherSide}）
                </li><br/>
                <li>
                    <Checkbox style={radioStyle} {...getFieldProps('outOfOneStd')}>{lang.continuous}</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('outOfOneStdRecurrence',{initialValue: outOfOneStdRecurrence || null})}/>{lang.pcs}{lang.distanceOfPointsAndCenterLine}{lang.greaterThan}1{lang.pcs}{lang.standardDeviation}（{lang.eitherSide}）
                </li>
            </ul>
        )
    }
}

export default reduxUtility.connectComponent({
    component: ProcessControlFormBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});