/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,DatePicker,Input,Select,Radio,Form,InputNumber} from 'antd';
import SampleSetControl from './SampleSetControl';
import SizeSettingControl from './SizeSettingControl';
import UpLoadButton from './UpLoadButton';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const Option = Select.Option;
import moment from 'moment';

class MakeReportSetBox extends Component {

    render(){
        const {formConfig,formValues} = this.props;
        const values = formValues || {};
        if(!formConfig){
            return  <div className="v-make-report-set" />;
        }
        const formItemLayout = {
            labelCol: {span: 8},
            wrapperCol: {span: 16},
        };

        return (
            <div className="v-make-report-set">
                <Form horizontal>
                    {
                        formConfig.map(item => {
                            const {controlType,controlProps,id,label,children,itemBefore,itemAfter} = item || {};
                            let ControlType = null;
                            let controlChildren = this.getChildrenOptions(children,controlType);
                            const value = values[id] || controlProps.value;
                            controlProps.value = value;
                            const format = controlProps.format || "YYYY-MM-DD HH:mm:ss";
                            switch (controlType){
                                case 'DatePicker':
                                    ControlType = DatePicker;
                                    controlProps.value = value ? moment(value || '',format) : null;
                                    break;
                                case 'InputNumber':
                                    ControlType = InputNumber;
                                    break;
                                case 'Select':
                                    ControlType = Select;
                                    break;
                                case 'RadioGroup':
                                    ControlType = RadioGroup;
                                    break;
                                case 'Input':
                                    ControlType = Input;
                                    break;
                                case 'UpLoadButton':
                                    ControlType = UpLoadButton;
                                    break;
                            }
                            if(controlType == 'SampleSet'){
                                return <SampleSetControl data={value} key={id} onChange={(e) => this.handleListenFormValueChange(e,item)}/>;
                            }else if(controlType == 'SizeSet'){
                                return <SizeSettingControl data={value} key={id} onChange={(e) => this.handleListenFormValueChange(e,item)}/>
                            }
                            if(!ControlType){
                                return null;
                            }
                            return <FormItem {...formItemLayout} label={label} key={id}>
                                    {itemBefore}
                                {
                                    controlChildren ? <ControlType {...controlProps} onChange={(e) => {this.handleListenFormValueChange(e,item)}}>{controlChildren}</ControlType> :
                                        <ControlType {...controlProps} onChange={(e) => {this.handleListenFormValueChange(e,item)}}/>
                                }
                                {itemAfter}
                            </FormItem>;
                        })
                    }
                </Form>
            </div>
        )
    }

    handleSubmitForm(){

    }

    handleListenFormValueChange(value,item){
        const {formValues,onChange} = this.props;
        const {controlType,controlProps,id} = item || {};
        let currentValue = value;
        switch (controlType){
            case 'DatePicker':
                const format = controlProps.format || "YYYY-MM-DD HH:mm:ss";
                currentValue = value.format(format);
                break;
            case 'InputNumber':
                currentValue = value;
                break;
            case 'Select':
                currentValue = value;
                break;
            case 'RadioGroup':
                currentValue = value.target.value;
                break;
            case 'Input':
                currentValue = value.target.value;
                break;
            case 'UpLoadButton':
                currentValue = value;
                break;
        }
        let values = {
            [id]: currentValue
        };
        if(formValues){
            values = Object.assign({},formValues,values);
        }
        console.log("currentValue",{
            [id]: currentValue
        });
        onChange && onChange(values);
    }

    getChildrenOptions(children,controlType){
        let options = null;
        if(children){
            options = [];
            children.forEach((item,index) => {
                const {value,id,label} = item || {};
                let CurrentComponent = null;
                switch (controlType){
                    case 'RadioGroup':
                        CurrentComponent = RadioButton;
                        break;
                    case 'Select':
                        CurrentComponent = Option;
                        break;
                }
                if(!CurrentComponent){
                    return null;
                }
                options.push(<CurrentComponent value={value} key={id || value || index}>{label}</CurrentComponent>);
            });
        }
        return options;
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