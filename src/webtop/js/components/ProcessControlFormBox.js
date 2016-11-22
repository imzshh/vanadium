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
        const { getFieldDecorator } = form;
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
                <li>{lang.groupsCount}:{getFieldDecorator('amountOfGroups',{initialValue: amountOfGroups || null})(<InputNumber style={inputStyle} />)}</li>
                <li>{lang.subGroupCapacity}:{getFieldDecorator('capacityOfGroup',{initialValue: capacityOfGroup || null})(<InputNumber style={inputStyle} />)}</li><br/>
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