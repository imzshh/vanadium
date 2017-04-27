/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,DatePicker,Checkbox,Input,Select,Radio,Form,InputNumber,Tabs} from 'antd';
import BaseLineSetControl from './BaseLineSetControl';
import GroupControl from './GroupControl';
import LineSetControl from './LineSetControl';
import NodeSetControl from './NodeSetControl';
import ProductionTrendSetControl from './ProductionTrendSetControl';
import SampleSetControl from './SampleSetControl';
import SelectDimensionControl from './SelectDimensionControl';
import SelectPartControl from './SelectPartControl';
import SizeSetControl from './SizeSetControl';
import StatisticParamsSetControl from './StatisticParamsSetControl';
import TextSetControl from './TextSetControl';
import ThresholdSetControl from './ThresholdSetControl';
import TimeTypeSetControl from './TimeTypeSetControl';
import UpLoadButton from './UpLoadButton';
const FormItem = Form.Item;
const CheckboxGroup = Checkbox.Group;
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
        const reportFormItemLayout = {
            labelCol: {span: 8},
            wrapperCol: {span: 15},
        };
        const formItems = this.parseFormConfig();
        return (
            <div className="v-make-report-set">
                <Tabs activeKey={settingTab} onChange={this.handleSwitchSettingTab.bind(this)}>
                    <TabPane key="report" tab={lang.report}>
                        <Form horizontal style={{marginTop: 8}}>
                            <FormItem {...reportFormItemLayout} label={lang.startTime}>
                                <DatePicker />
                            </FormItem>
                            <FormItem {...reportFormItemLayout} label={lang.endTime}>
                                <DatePicker />
                            </FormItem>
                            {/*<FormItem {...reportFormItemLayout} label={lang.paperDirection}>*/}
                                {/*<Select defaultValue={'horizontal'}>*/}
                                    {/*<Option value={'horizontal'}>{lang.horizontalDir}</Option>*/}
                                    {/*<Option value={'vertical'}>{lang.verticalDir}</Option>*/}
                                {/*</Select>*/}
                            {/*</FormItem>*/}
                            <FormItem {...reportFormItemLayout} label={lang.paperType}>
                                <Select defaultValue={'a4'}>
                                    <Option value={'a4'}>A4</Option>
                                    <Option value={'auto'}>{lang.userDefined}</Option>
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
        let imgStyle = null;
        switch (controlType){
            case 'Checkbox':
                currentValue = value.target.checked;
                break;
            case 'DatePicker':
                const format = controlProps.format || "YYYY-MM-DD HH:mm:ss";
                currentValue = value.format(format);
                break;
            case 'Input':
                currentValue = value.target.value;
                break;
            case 'RadioGroup':
                currentValue = value.target.value;
                break;
            case 'UpLoadButton':
                currentValue = value.imgData;
                imgStyle = {
                    width: value.width,
                    height: value.height
                };
                break;
        }
        let values = {
            [id]: currentValue
        };
        if(formValues){
            const {style} = formValues || {};
            values = Object.assign({},formValues,{
                style: style && imgStyle ? Object.assign({},style,imgStyle) : style
            },values);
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
            const value = values[id] === undefined ? controlProps.value : values[id];
            controlProps.value = value;
            const format = controlProps.format || "YYYY-MM-DD HH:mm:ss";
            switch (controlType){
                case 'BaseLineSet':
                    ControlType = BaseLineSetControl;
                    break;
                case 'Checkbox':
                    ControlType = Checkbox;
                    controlProps.checked = value;
                    break;
                case 'CheckboxGroup':
                    ControlType = CheckboxGroup;
                    break;
                case 'DatePicker':
                    ControlType = DatePicker;
                    controlProps.value = value ? moment(value || '',format) : null;
                    break;
                case 'Input':
                    ControlType = Input;
                    break;
                case 'InputNumber':
                    ControlType = InputNumber;
                    break;
                case 'LineSet':
                    ControlType = LineSetControl;
                    break;
                case 'NodeSet':
                    ControlType = NodeSetControl;
                    break;
                case 'ProductionTrendSet':
                    ControlType = ProductionTrendSetControl;
                    break;
                case 'RadioGroup':
                    ControlType = RadioGroup;
                    break;
                case 'SampleSet':
                    ControlType = SampleSetControl;
                    break;
                case 'Select':
                    ControlType = Select;
                    break;
                case 'SelectDimension':
                    ControlType = SelectDimensionControl;
                    break;
                case 'SelectPart':
                    ControlType = SelectPartControl;
                    break;
                case 'SizeSet':
                    ControlType = SizeSetControl;
                    break;
                case 'StatisticParamsSet':
                    ControlType = StatisticParamsSetControl;
                    break;
                case 'TextSet':
                    ControlType = TextSetControl;
                    break;
                case 'ThresholdSet':
                    ControlType = ThresholdSetControl;
                    break;
                case 'TimeTypeSet':
                    ControlType = TimeTypeSetControl;
                    break;
                case 'UpLoadButton':
                    ControlType = UpLoadButton;
                    break;
            }
            if(!ControlType){
                return null;
            }
            if(controlType == 'SizeSet'){
                formItems.push(<ControlType {...controlProps} key={id} onChange={(e) => this.handleListenFormValueChange(e,item)}/>);
                return null;
            }
            if(controlType == 'BaseLineSet'){
                itemGroup.push(<ControlType {...controlProps} key={id} onChange={(e) => this.handleListenFormValueChange(e,item)}/>);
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
                const {value,id,label,childrenControlType,style} = item || {};
                let CurrentComponent = null;
                switch (controlType){
                    case 'RadioGroup':
                        CurrentComponent = RadioButton;
                        if(childrenControlType == 'Radio'){
                            CurrentComponent = Radio;
                        }
                        break;
                    case 'Select':
                        CurrentComponent = Option;
                        break;
                }
                if(!CurrentComponent){
                    return null;
                }
                options.push(<CurrentComponent value={value} key={id || value || index} style={style}>{label}</CurrentComponent>);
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