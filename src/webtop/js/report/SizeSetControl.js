/**
 * Created by benyue.liu on 2017/4/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import GroupControl from './GroupControl';
import {InputNumber,Form,message} from 'antd';
const FormItem = Form.Item;

class SizeSetControl extends Component {

    render(){
        const {lang,data,size} = this.props;
        const {top,left,width,height} = data || {};
        const formItemLayout = {
            labelCol: {span: 8},
            wrapperCol: {span: 16},
        };
        return (
            <GroupControl title={lang.size}>
                <FormItem {...formItemLayout} label="Top">
                    <InputNumber step={1} value={top} onChange={(value) => this.handleListenSizeChange({top: value})}/>
                </FormItem>
                <FormItem {...formItemLayout} label="Left">
                    <InputNumber step={1} value={left} onChange={(value) => this.handleListenSizeChange({left: value})}/>
                </FormItem>
                <FormItem {...formItemLayout} label="Width">
                    <InputNumber min={0} step={1} value={width} onChange={(value) => this.handleListenSizeChange({width: value})}/>
                </FormItem>
                <FormItem {...formItemLayout} label="Height">
                    <InputNumber min={0} step={1} value={height} onChange={(value) => this.handleListenSizeChange({height: value})}/>
                </FormItem>
            </GroupControl>
        )
    }

    handleListenSizeChange(value){
        const {onChange,data} = this.props;
        let currentValue = value;
        if(data){
            currentValue = Object.assign({},data,value);
        }
        onChange && onChange(currentValue);
    }
}

export default reduxUtility.connectComponent({
    component: SizeSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});