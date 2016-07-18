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
                <li>分组数量:<InputNumber style={inputStyle} {...getFieldProps('amountOfGroups',{initialValue: amountOfGroups})}/></li>
                <li>子组样本容量:<InputNumber style={inputStyle} {...getFieldProps('capacityOfGroup',{initialValue: capacityOfGroup})}/></li><br/>
                <li>控制模式:</li>
                <li>
                    <Select style={{width: 200}} {...getFieldProps('controlMode',{initialValue: controlMode})}>
                        <Option value='X-R'>平均值-极差</Option>
                        <Option value='X-S'>平均值-标准差</Option>
                        <Option value='X-MR'>单值-移动极差</Option>
                    </Select>
                </li><br/>
                <li>上下限设置:</li>
                <li>
                    <Select style={{width: 200}} {...getFieldProps('limitType',{initialValue: limitType})}>
                        <Option key='auto' value='auto'>自动计算</Option>
                        <Option key='specified' value='specified'>指定上下限</Option>
                    </Select>
                </li><br/>
                <li>上限:<InputNumber style={inputStyle} disabled={upperOrLowerDisabled} {...getFieldProps('upperLimit',{initialValue: upperLimit})}/></li>
                <li>下限:<InputNumber style={inputStyle} disabled={upperOrLowerDisabled} {...getFieldProps('lowerLimit',{initialValue: lowerLimit})}/></li><br/>
                <li><Checkbox style={radioStyle} {...getFieldProps('outOfStd')}>单点远离中心线超过</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('limit',{initialValue: outOfStdLimit})}/>个标准差</li><br/>
                <li><Checkbox style={radioStyle} {...getFieldProps('oneSide')}>连续</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('oneSideBacktracking',{initialValue: oneSideBacktracking})}/>点位于中心线一侧</li><br/>
                <li><Checkbox style={radioStyle} {...getFieldProps('monotonic')}>连续</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('monotonicBacktracking',{initialValue: monotonicBacktracking})}/>点上升或下降</li><br/>
                <li><Checkbox style={radioStyle} {...getFieldProps('alternate')}>连续</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('alternateBacktracking',{initialValue: alternateBacktracking})}/>点交替上下变化</li><br/>
                <li>
                    <Checkbox style={radioStyle} {...getFieldProps('oneSideAndOutOfTwoStd')}>连续</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('oneSideAndOutOfTwoStdBacktracking',{initialValue: oneSideAndOutOfTwoStdBacktracking})}/>个点中的
                    <InputNumber style={inputStyle} {...getFieldProps('oneSideAndOutOfTwoStdRecurrence',{initialValue: oneSideAndOutOfTwoStdRecurrence})}/>个点距中心线的距离超过2个标准差（同一侧）
                </li><br/>
                <li>
                    <Checkbox style={radioStyle} {...getFieldProps('oneSideAndOutOfOneStd')}>连续</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('oneSideAndOutOfOneStdBacktracking',{initialValue: oneSideAndOutOfOneStdBacktracking})}/>个点中的
                    <InputNumber style={inputStyle} {...getFieldProps('oneSideAndOutOfOneStdRecurrence',{initialValue: oneSideAndOutOfOneStdRecurrence})}/>个点距中心线的距离超过1个标准差（同一侧）
                </li><br/>
                <li>
                    <Checkbox style={radioStyle} {...getFieldProps('inOneStd')}>连续</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('inOneStdRecurrence',{initialValue: inOneStdRecurrence})}/>个点排列在中心线1个标准差范围内（任一侧）
                </li><br/>
                <li>
                    <Checkbox style={radioStyle} {...getFieldProps('outOfOneStd')}>连续</Checkbox>
                    <InputNumber style={inputStyle} {...getFieldProps('outOfOneStdRecurrence',{initialValue: outOfOneStdRecurrence})}/>个点距中心线的距离大于1个标准差（任一侧）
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