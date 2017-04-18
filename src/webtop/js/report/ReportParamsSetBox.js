/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,DatePicker,Input,Select,Radio,Form,InputNumber} from 'antd';
import SampleSetControl from './SampleSetControl';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const Option = Select.Option;
import moment from 'moment';

class MakeReportSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {

        };
    }

    render(){
        const {formConfig} = this.props;
        const values = this.state || {};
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
                            }
                            if(controlType == 'SampleSet'){
                                return <SampleSetControl data={value} key={id} onChange={(e) => this.handleListenFormValueChange(e,item)}/>;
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

    componentWillMount(){
        const {formValues} = this.props;
        this.parseConfig(formValues);
    }

    componentWillReceiveProps(nextProps){
        const {formValues} = nextProps;
        if(formValues != this.props.formValues){
            this.parseConfig(formValues);
        }
    }

    handleSubmitForm(){

    }

    handleListenFormValueChange(value,item){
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
        }
        console.log("currentValue",{
            [id]: currentValue
        });
        this.setState({
            [id]: currentValue
        });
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

    parseConfig(formValues){
        if(!formValues){
            return null;
        }
        this.setState(formValues);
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