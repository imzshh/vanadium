/**
 * Created by Administrator on 2016-7-14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
import * as typeUtility from '../utilities/typeUtility.js';
import {InputNumber,Select,Checkbox} from 'antd';

const Option = Select.Option;

class ProcessControlFormBox extends Component {

    render(){
        const {lang,form,data} = this.props;
        const { getFieldDecorator } = form;
        let limitType = 'auto',lowerLimit = null,upperLimit = null,controlMode = 'X-R',amountOfGroups = null,capacityOfGroup = null,
            outOfStdLimit = null,oneSideBacktracking = null,monotonicBacktracking = null,alternateBacktracking = null,
            oneSideAndOutOfTwoStdRecurrence = null,oneSideAndOutOfTwoStdBacktracking = null,oneSideAndOutOfOneStdRecurrence = null,
            oneSideAndOutOfOneStdBacktracking = null,inOneStdRecurrence = null,outOfOneStdRecurrence = null;
        if(data && data.category == 'processControl'){
            let detail = data.detail || {};
            if (typeUtility.isString(data.detail)) {
                detail = jsonUtility.parse(data.detail);
            }
            limitType = detail.limitType;
            lowerLimit = detail.lowerLimit;
            upperLimit = detail.upperLimit;
            controlMode = detail.controlMode;
            amountOfGroups = detail.amountOfGroups;
            capacityOfGroup = detail.capacityOfGroup;
            if(detail.controlSetting){
                const {outOfStd,oneSide,monotonic,alternate,oneSideAndOutOfTwoStd,oneSideAndOutOfOneStd,
                    inOneStd,outOfOneStd} = detail.controlSetting || {};
                if(outOfStd){
                    outOfStdLimit = outOfStd.limit;
                }
                if(oneSide){
                    oneSideBacktracking = oneSide.backtracking;
                }
                if(monotonic){
                    monotonicBacktracking = monotonic.backtracking;
                }
                if(alternate){
                    alternateBacktracking = alternate.backtracking;
                }
                if(oneSideAndOutOfTwoStd){
                    oneSideAndOutOfTwoStdRecurrence = oneSideAndOutOfTwoStd.recurrence;
                    oneSideAndOutOfTwoStdBacktracking = oneSideAndOutOfTwoStd.backtracking;
                }
                if(oneSideAndOutOfOneStd){
                    oneSideAndOutOfOneStdRecurrence = oneSideAndOutOfOneStd.recurrence;
                    oneSideAndOutOfOneStdBacktracking = oneSideAndOutOfOneStd.backtracking;
                }
                if(inOneStd){
                    inOneStdRecurrence = inOneStd.recurrence;
                }
                if(outOfOneStd){
                    outOfOneStdRecurrence = outOfOneStd.recurrence;
                }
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
                <li>{lang.groupsCount}:{getFieldDecorator('amountOfGroups',{initialValue: amountOfGroups || 20})(<InputNumber style={inputStyle} />)}</li>
                <li>{lang.subGroupCapacity}:{getFieldDecorator('capacityOfGroup',{initialValue: capacityOfGroup || 10})(<InputNumber style={inputStyle} />)}</li><br/>
                <li>{lang.controlModel}:</li>
                <li>
                    {getFieldDecorator('controlMode',{initialValue: controlMode || 'X-R'})(
                        <Select style={{width: 200}}>
                            <Option value='X-R'>{lang.averageAndRange}</Option>
                            <Option value='X-S'>{lang.averageAndStandardDeviation}</Option>
                            <Option value='X-MR'>{lang.individualMovingRange}</Option>
                        </Select>
                    )}
                </li><br/>
                <li>{lang.upperLimitAndLowerLimitSet}:</li>
                <li>
                    {getFieldDecorator('limitType',{initialValue: limitType || 'auto'})(
                        <Select style={{width: 200}}>
                            <Option key='auto' value='auto'>{lang.autoCalculate}</Option>
                            <Option key='specified' value='specified'>{lang.appointUpperLimitAndLowerLimit}</Option>
                        </Select>
                    )}
                </li><br/>
                <li>{lang.upperLimit}:{getFieldDecorator('upperLimit',{initialValue: upperLimit || null})(<InputNumber style={inputStyle} disabled={upperOrLowerDisabled} />)}</li>
                <li>{lang.lowerLimit}:{getFieldDecorator('lowerLimit',{initialValue: lowerLimit || null})(<InputNumber style={inputStyle} disabled={upperOrLowerDisabled} />)}</li><br/>
                <li>{getFieldDecorator('outOfStd')(<Checkbox style={radioStyle} >{lang.singlePointAwayFromTheCenterLine}{lang.exceed}</Checkbox>)}
                    {getFieldDecorator('limit',{initialValue: outOfStdLimit || null})(<InputNumber style={inputStyle} />)}{lang.pcs}{lang.standardDeviation}</li><br/>
                <li>{getFieldDecorator('oneSide')(<Checkbox style={radioStyle} >{lang.continuous}</Checkbox>)}
                    {getFieldDecorator('oneSideBacktracking',{initialValue: oneSideBacktracking || null})(<InputNumber style={inputStyle} />)}{lang.pointAtTheCenterLineOnOneSide}</li><br/>
                <li>{getFieldDecorator('monotonic')(<Checkbox style={radioStyle} >{lang.continuous}</Checkbox>)}
                    {getFieldDecorator('monotonicBacktracking',{initialValue: monotonicBacktracking || null})(<InputNumber style={inputStyle} />)}{lang.pointRiseOrDecline}</li><br/>
                <li>{getFieldDecorator('alternate')(<Checkbox style={radioStyle} >{lang.continuous}</Checkbox>)}
                    {getFieldDecorator('alternateBacktracking',{initialValue: alternateBacktracking || null})(<InputNumber style={inputStyle} />)}{lang.pointUpAndDownAlternately}</li><br/>
                <li>
                    {getFieldDecorator('oneSideAndOutOfTwoStd')(<Checkbox style={radioStyle} >{lang.continuous}</Checkbox>)}
                    {getFieldDecorator('oneSideAndOutOfTwoStdBacktracking',{initialValue: oneSideAndOutOfTwoStdBacktracking || null})(<InputNumber style={inputStyle} />)}{lang.pcs}{lang.inThePoints}
                    {getFieldDecorator('oneSideAndOutOfTwoStdRecurrence',{initialValue: oneSideAndOutOfTwoStdRecurrence || null})(<InputNumber style={inputStyle} />)}{lang.pcs}{lang.distanceOfPointsAndCenterLine}{lang.exceed}2{lang.pcs}{lang.standardDeviation}（{lang.sameSide}）
                </li><br/>
                <li>
                    {getFieldDecorator('oneSideAndOutOfOneStd')(<Checkbox style={radioStyle}>{lang.continuous}</Checkbox>)}
                    {getFieldDecorator('oneSideAndOutOfOneStdBacktracking',{initialValue: oneSideAndOutOfOneStdBacktracking || null})(<InputNumber style={inputStyle} />)}{lang.pcs}{lang.inThePoints}
                    {getFieldDecorator('oneSideAndOutOfOneStdRecurrence',{initialValue: oneSideAndOutOfOneStdRecurrence || null})(<InputNumber style={inputStyle} />)}{lang.pcs}{lang.distanceOfPointsAndCenterLine}{lang.exceed}1{lang.pcs}{lang.standardDeviation}（{lang.sameSide}）
                </li><br/>
                <li>
                    {getFieldDecorator('inOneStd')(<Checkbox style={radioStyle} >{lang.continuous}</Checkbox>)}
                    {getFieldDecorator('inOneStdRecurrence',{initialValue: inOneStdRecurrence || null})(<InputNumber style={inputStyle} />)}{lang.pcs}{lang.pointsAreArrangedInTheCenterLine}1{lang.pcs}{lang.standardDeviation}{lang.confineTo}（{lang.eitherSide}）
                </li><br/>
                <li>
                    {getFieldDecorator('outOfOneStd')(<Checkbox style={radioStyle} >{lang.continuous}</Checkbox>)}
                    {getFieldDecorator('outOfOneStdRecurrence',{initialValue: outOfOneStdRecurrence || null})(<InputNumber style={inputStyle} />)}{lang.pcs}{lang.distanceOfPointsAndCenterLine}{lang.greaterThan}1{lang.pcs}{lang.standardDeviation}（{lang.eitherSide}）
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