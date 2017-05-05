/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,DatePicker,Checkbox,Input,Select,Radio,Slider,Form,InputNumber,Tabs} from 'antd';
import BaseLineSetControl from './BaseLineSetControl';
import GroupControl from './GroupControl';
import LineSetControl from './LineSetControl';
import NodeSetControl from './NodeSetControl';
import ProductionTrendSetControl from './ProductionTrendSetControl';
import FormSetControl from './FormSetControl';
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
const createForm = Form.create;
const CheckboxGroup = Checkbox.Group;
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const Option = Select.Option;
const TabPane = Tabs.TabPane;
import moment from 'moment';

class ReportParamsSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            settingTab: 'component',
        };
    }

    render(){
        const {lang,reportFormItems,queryFormItems,pageFormItems,state} = this.props;
        const {settingTab} = this.state;
        const componentFormItems = this.parseFormConfig();
        return (
            <div className="v-report-set-content">
                <Tabs activeKey={settingTab} onChange={this.handleSwitchSettingTab.bind(this)}>
                    <TabPane key="report" tab={lang.report}>
                        <FormSetControl state={state} formItems={reportFormItems} queryFormItems={queryFormItems} level="report"
                                        onChange={this.handleReportFormChange.bind(this)}/>
                    </TabPane>
                    <TabPane key="page" tab={lang.page}>
                        <FormSetControl state={state} formItems={pageFormItems} reportFormItems={reportFormItems}
                                        queryFormItems={queryFormItems} level="page"
                                        onChange={this.handlePageFormChange.bind(this)}/>
                    </TabPane>
                    <TabPane key="component" tab={lang.component}>
                        <Form horizontal>
                            {componentFormItems}
                        </Form>
                    </TabPane>
                </Tabs>
            </div>
        )
    }

    handlePageFormChange(formItems){
        const {onPageChange} = this.props;
        onPageChange && onPageChange(formItems);
    }

    handleReportFormChange(formItems){
        const {onReportChange} = this.props;
        onReportChange && onReportChange(formItems);
    }

    handleSwitchSettingTab(key){
        this.setState({
            settingTab: key
        });
    }

    /*------------------------------- 监听设置表单值的变更 start -------------------------------*/
    handleListenFormValueChange(value,item){
        const {formValues,onChange} = this.props;
        const {controlType,controlProps,id} = item || {};
        let currentValue = value;
        let imgStyle = null;
        let values = {};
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
            case 'SizeSet':
                values = value;
                break;
            case 'UpLoadButton':
                currentValue = value.imgData;
                imgStyle = {
                    width: value.width,
                    height: value.height
                };
                break;
        }
        if(controlType != 'SizeSet'){
            values[id] = currentValue;
        }
        if(formValues){
            values = Object.assign({},formValues,values);
            if(imgStyle){
                values = Object.assign({},values,imgStyle)
            }
        }
        onChange && onChange(values);
    }
    /*------------------------------- 监听设置表单值的变更 end -------------------------------*/

    /*------------------------------- 设置表单项 start -------------------------------*/
    parseFormConfig(){
        const {formConfig,formValues,lang,state} = this.props;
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
            let isLoadControlFlag = true;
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
                    isLoadControlFlag = state == 'view' ? false : true;
                    break;
                case 'Input':
                    ControlType = Input;
                    isLoadControlFlag = state == 'view' ? false : true;
                    break;
                case 'InputNumber':
                    ControlType = InputNumber;
                    isLoadControlFlag = state == 'view' ? false : true;
                    break;
                case 'LineSet':
                    ControlType = LineSetControl;
                    break;
                case 'NodeSet':
                    ControlType = NodeSetControl;
                    break;
                case 'ProductionTrendSet':
                    ControlType = ProductionTrendSetControl;
                    isLoadControlFlag = state == 'view' ? false : true;
                    break;
                case 'RadioGroup':
                    ControlType = RadioGroup;
                    break;
                case 'SampleSet':
                    ControlType = SampleSetControl;
                    isLoadControlFlag = state == 'view' ? false : true;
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
                    isLoadControlFlag = state == 'view' ? false : true;
                    break;
                case 'StatisticParamsSet':
                    ControlType = StatisticParamsSetControl;
                    isLoadControlFlag = state == 'view' ? false : true;
                    break;
                case 'TextSet':
                    ControlType = TextSetControl;
                    break;
                case 'ThresholdSet':
                    ControlType = ThresholdSetControl;
                    isLoadControlFlag = state == 'view' ? false : true;
                    break;
                case 'TimeTypeSet':
                    ControlType = TimeTypeSetControl;
                    isLoadControlFlag = state == 'view' ? false : true;
                    break;
                case 'UpLoadButton':
                    ControlType = UpLoadButton;
                    isLoadControlFlag = state == 'view' ? false : true;
                    break;
            }
            if(!ControlType || !isLoadControlFlag){
                return null;
            }
            if(controlType == 'SizeSet'){
                const {top,left,width,height} = values || {};
                controlProps.value = {
                    top: top,
                    left: left,
                    width: width,
                    height: height
                };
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
    /*------------------------------- 设置表单项 end -------------------------------*/

    /*------------------------------- 设置表单项的子元素 start -------------------------------*/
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
    /*------------------------------- 设置表单项的子元素 end -------------------------------*/
}

export default reduxUtility.connectComponent({
    component: ReportParamsSetBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});