/**
 * Created by benyue.liu on 2017/4/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon,DatePicker,Select,Button,Radio,Checkbox,Slider,Form,Input,InputNumber} from 'antd';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const Option = Select.Option;
import moment from 'moment';
import AddFormItemModal from './AddFormItemModal';
import BaseLineSetControl from './BaseLineSetControl';
import GroupControl from './GroupControl';
import FontFamilySelect from './FontFamilySelect';
import FontSizeSelect from './FontSizeSelect';
import FontStyleSelect from './FontStyleSelect';
import InputColor from './InputColor';
import SelectDimension from './SelectDimensionControl';
import SelectPart from './SelectPartControl';
import UpLoadButton from './UpLoadButton';

class FormSetControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            formItemModalVisible: false,
            AddFormItemModal: Form.create()(AddFormItemModal)
        };
    }

    render(){
        const {lang,state,formItems,reportFormItems,queryFormItems,level,isGroup} = this.props;
        const {formItemModalVisible,AddFormItemModal} = this.state;
        const {getFieldDecorator} = this.props.form;
        const formItemLayout = {
            labelCol: {span: 6},
            wrapperCol: {span: 17},
        };
        const itemLayout = {
            wrapperCol: {span: 17,offset: 6}
        };
        const addBtnLayout = {
            wrapperCol: {span: 22,offset: 1}
        };
        let valueSourceList = [{
            name: lang.queryString,
            value: 'queryString'
        },{
            name: lang.report,
            value: 'reportAttribute'
        },{
            name: lang.page,
            value: 'pageAttribute'
        },{
            name: lang.specified,
            value: 'specified'
        }];
        if(level == 'report'){
            valueSourceList = [{
                name: lang.queryString,
                value: 'queryString'
            },{
                name: lang.specified,
                value: 'specified'
            }];
        }else if(level == 'page'){
            valueSourceList = [{
                name: lang.queryString,
                value: 'queryString'
            },{
                name: lang.report,
                value: 'reportAttribute'
            },{
                name: lang.specified,
                value: 'specified'
            }];
        }
        const formatValue = 'YYYY-MM-DD HH:mm:ss';
        const itemGroupObj = {};
        formItems && formItems.forEach((formItem,index) => {
            let items = [],itemCroup = itemGroupObj['group_'+formItem.groupId];
            if(itemCroup){
                items = itemCroup.items;
            }
            const {label,name,value,controlType,controlProps,valueSource,sourceFieldName,editableInViewMode,
                controlChildren,controlBefore,controlAfter} = formItem || {};
            let ComponentType = null;
            let componentProps = {};
            if(controlProps){
                componentProps = Object.assign(componentProps,controlProps);
            }
            let initValue = value;
            let children = [];
            switch (controlType){
                case 'baseLineSet':
                    ComponentType = BaseLineSetControl;
                    break;
                case 'checkbox':
                    ComponentType = Checkbox;
                    componentProps.checked = value;
                    break;
                case 'color':
                    ComponentType = InputColor;
                    break;
                case 'dateTime':
                    ComponentType = DatePicker;
                    initValue = value ? moment(value || '',componentProps.format || formatValue) : null;
                    break;
                case 'dimension':
                    ComponentType = SelectDimension;
                    break;
                case 'fontFamilySelect':
                    ComponentType = FontFamilySelect;
                    break;
                case 'fontSizeSelect':
                    ComponentType = FontSizeSelect;
                    break;
                case 'fontStyleSelect':
                    ComponentType = FontStyleSelect;
                    break;
                case 'image':
                    ComponentType = UpLoadButton;
                    break;
                case 'number':
                    ComponentType = InputNumber;
                    initValue = value ? value + '' : value;
                    break;
                case 'part':
                    ComponentType = SelectPart;
                    break;
                case 'radio':
                    ComponentType = RadioGroup;
                    controlChildren && controlChildren.forEach((item,index) => {
                        children.push(<Radio value={item.value} key={index} style={{display: 'block'}}>{item.name}</Radio>);
                    });
                    break;
                case 'radioGroup':
                    ComponentType = RadioGroup;
                    controlChildren && controlChildren.forEach((item,index) => {
                        children.push(<RadioButton value={item.value} key={index}>{item.name}</RadioButton>);
                    });
                    break;
                case 'select':
                    ComponentType = Select;
                    controlChildren && controlChildren.forEach((item,index) => {
                        children.push(<Option value={item.value} key={index}>{item.name}</Option>);
                    });
                    break;
                case 'slider':
                    ComponentType = Slider;
                    break;
                case 'string':
                    ComponentType = Input;
                    break;
            }
            if(!ComponentType){
                return null;
            }
            let currentValueSource = null;
            if(!(state == 'view' && !editableInViewMode)){
                currentValueSource = this.props.form.getFieldValue(`valueSource&&${name}`);
                items.push(<FormItem {...formItemLayout} label={label} key={'valueSource'+ index}>
                    {
                        getFieldDecorator(`valueSource&&${name}`,{initialValue: valueSource})(
                            <Select>
                                {
                                    valueSourceList.map((item,index) => {
                                        return <Option value={item.value} key={index}>{item.name}</Option>;
                                    })
                                }
                            </Select>
                        )
                    }
                </FormItem>);
                let itemComponent = getFieldDecorator(name,{initialValue: initValue})(children && children.length ?
                    <ComponentType {...componentProps}>{children}</ComponentType> : <ComponentType {...componentProps}/>);
                if(currentValueSource && currentValueSource != 'specified'){
                    const selectOptions = [];
                    let relationValue;
                    let relationFormItems = null;
                    if(currentValueSource == 'reportAttribute'){
                        relationFormItems = reportFormItems;
                    }else if(currentValueSource == 'queryString'){
                        relationFormItems = queryFormItems;
                    }
                    relationFormItems && relationFormItems.map(item => {
                        if(item.controlType == controlType && item.value){
                            if(value && item.name == sourceFieldName){
                                relationValue = `${item.name}&&${value}`;
                            }
                            selectOptions.push(<Option value={`${item.name}&&${item.value}`} key={item.name}>{item.label}</Option>);
                        }
                    });
                    itemComponent = getFieldDecorator(`relation&&${name}`,{initialValue: relationValue})(<Select>{selectOptions}</Select>);
                }
                items.push(<FormItem {...itemLayout} key={index}>
                    {controlBefore}
                    {itemComponent}
                    {controlAfter}
                </FormItem>);
                itemGroupObj['group_'+formItem.groupId] = {
                    name: formItem.groupName,
                    items: items
                };
            }
        });
        let groups = [];
        Object.keys(itemGroupObj).forEach((key,index) => {
            const {name,items} = itemGroupObj[key] || {};
            if(isGroup){
                groups.push(<GroupControl title={name} key={index}>{items}</GroupControl>)
            }else{
                groups = [].concat(groups,items);
            }
        });
        return (
            <Form horizontal style={{marginTop: isGroup ? 0 : 8}}>
                {groups}
                {
                    level != 'component' && state != 'view' ?
                        <FormItem {...addBtnLayout}>
                            <Button type="dashed"  className="v-report-form-button" onClick={this.handleOpenAddFormItemModal.bind(this)}>
                                <Icon type="plus"/>
                            </Button>
                        </FormItem> : ''
                }
                <AddFormItemModal visible={formItemModalVisible} level={level} formItems={formItems}
                                  onSure={this.handleSureAddFormItem.bind(this)}
                                  onCancel={this.handleCancelFormItemModal.bind(this)}/>
            </Form>
        )
    }

    handleOpenAddFormItemModal(){
        this.setState({
            formItemModalVisible: true,
            AddFormItemModal: Form.create()(AddFormItemModal)
        });
    }

    handleSureAddFormItem(values){
        const {formItems,onChange} = this.props;
        const items = formItems ? [].concat(formItems) : [];
        items.push(values);
        this.setState({
            formItemModalVisible: false
        },() => {
            onChange && onChange(items);
        });
    }

    handleCancelFormItemModal(){
        this.setState({
            formItemModalVisible: false
        });
    }
}

FormSetControl = Form.create({
    onFieldsChange(props,fieldValue){
        const {formItems,onChange} = props;
        console.log('fieldValue',fieldValue);
        let itemValue = null;
        Object.keys(fieldValue).forEach(field => {
            itemValue = fieldValue[field];
        });
        let {name,value} = itemValue || {};
        if(value && typeof value.format === 'function'){
            value = value.format('YYYY-MM-DD HH:mm:ss');
        }
        const items = formItems ? [].concat(formItems) : [];
        items && items.forEach(item => {
            const names = name && name.split('&&');
            if(names.length == 1){
                if(name == 'imageData'){
                    const {imgData,width,height} = value || {};
                    if(item.name == name){
                        item.value = imgData;
                    }else if(item.name == 'width'){
                        item.value = width;
                    }else if(item.name == 'height'){
                        item.value = height;
                    }
                }else{
                    if(item.name == name){
                        item.value = value;
                    }
                }
            }else if(names.length == 2){
                if(names[0] == 'valueSource' && item.name == names[1]){
                    item.valueSource = value;
                }else if(names[0] == 'relation' && item.name == names[1]){
                    const values = value && value.split('&&');
                    if(values && values.length){
                        item.sourceFieldName = values[0];
                        item.value = values[1];
                    }
                }
            }
        });
        onChange && onChange(items)
    }
})(FormSetControl);

export default reduxUtility.connectComponent({
    component: FormSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});