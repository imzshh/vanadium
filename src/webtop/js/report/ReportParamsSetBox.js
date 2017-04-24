/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,DatePicker,Checkbox,Input,Select,Radio,Form,InputNumber,Tabs} from 'antd';
import SampleSetControl from './SampleSetControl';
import SizeSetControl from './SizeSetControl';
import SelectDimensionControl from './SelectDimensionControl';
import TextSetControl from './TextSetControl';
import UpLoadButton from './UpLoadButton';
import GroupControl from './GroupControl';
import StatisticParamsSetControl from './StatisticParamsSetControl';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const Option = Select.Option;
const TabPane = Tabs.TabPane;
import moment from 'moment';

class MakeReportSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            settingTab: 'component'
        };
    }

    render(){
        const {lang} = this.props;
        const {settingTab} = this.state;
        const formItemLayout = {
            labelCol: {span: 8},
            wrapperCol: {span: 16},
        };
        const formItems = this.parseFormConfig();
        return (
            <div className="v-make-report-set">
                <Tabs activeKey={settingTab} onChange={this.handleSwitchSettingTab.bind(this)}>
                    <TabPane key="report" tab={lang.report}>
                        <Form horizontal style={{marginTop: 8}}>
                            <FormItem {...formItemLayout} label={lang.startTime}>
                                <DatePicker />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.endTime}>
                                <DatePicker />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.paperType}>
                                <Select defaultValue={'a4'}>
                                    <Option value={'a4'}>A4</Option>
                                    <Option value={'auto'}>自定义</Option>
                                </Select>
                            </FormItem>
                        </Form>
                    </TabPane>
                    <TabPane key="page" tab={lang.page}>
                        <Form horizontal style={{marginTop: 8}}>
                            <FormItem {...formItemLayout} label={lang.startTime}>
                                <DatePicker />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.endTime}>
                                <DatePicker />
                            </FormItem>
                        </Form>
                    </TabPane>
                    <TabPane key="component" tab={lang.component}>
                        <Form horizontal>
                            {formItems}
                        </Form>
                    </TabPane>
                </Tabs>
            </div>
        )
    }

    handleSwitchSettingTab(key){
        this.setState({
            settingTab: key
        });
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
            case 'RadioGroup':
                currentValue = value.target.value;
                break;
            case 'Input':
                currentValue = value.target.value;
                break;
            case 'Checkbox':
                currentValue = value.target.checked;
                break;
        }
        let values = {
            [id]: currentValue
        };
        if(formValues){
            values = Object.assign({},formValues,values);
        }
        onChange && onChange(values);
    }

    parseFormConfig(){
        const {formConfig,formValues,lang} = this.props;
        const formItems = [];
        const itemGroup = [];
        const values = formValues || {};
        const formItemLayout = {
            labelCol: {span: 8},
            wrapperCol: {span: 16},
        };
        formConfig && formConfig.map(item => {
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
                case 'Checkbox':
                    ControlType = Checkbox;
                    controlProps.checked = value;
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
                case 'TextSet':
                    ControlType = TextSetControl;
                    break;
                case 'SampleSet':
                    ControlType = SampleSetControl;
                    break;
                case 'SizeSet':
                    ControlType = SizeSetControl;
                    break;
                case 'SelectDimension':
                    ControlType = SelectDimensionControl;
                    break;
                case 'StatisticParamsSet':
                    ControlType = StatisticParamsSetControl;
                    break;
            }
            if(!ControlType){
                return null;
            }
            if(controlType == 'SizeSet'){
                formItems.push(<ControlType {...controlProps} key={id} onChange={(e) => this.handleListenFormValueChange(e,item)}/>);
                return null;
            }
            itemGroup.push(<FormItem {...formItemLayout} label={label} key={id}>
                {itemBefore}
                {
                    controlChildren ? <ControlType {...controlProps} onChange={(e) => {this.handleListenFormValueChange(e,item)}}>{controlChildren}</ControlType> :
                        <ControlType {...controlProps} onChange={(e) => {this.handleListenFormValueChange(e,item)}}/>
                }
                {itemAfter}
            </FormItem>);
        });
        if(itemGroup.length){
            formItems.push(<GroupControl title={lang.setting} key="group">{itemGroup}</GroupControl>)
        }
        return formItems;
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