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
import QueryModeSetControl from './QueryModeSetControl';
import SelectDimension from './SelectDimensionControl';
import SelectPart from './SelectPartControl';
import SelectRegionControl from './SelectRegionControl';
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
        const {lang,state,formItems,reportFormItems,queryFormItems,pageFormItems,level,isGroup} = this.props;
        const {formItemModalVisible,AddFormItemModal} = this.state;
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
            name: lang.urlParamsSetting,
            value: 'queryString'
        },{
            name: lang.reportLevelSetting,
            value: 'reportAttribute'
        },{
            name: lang.pageLevelSetting,
            value: 'pageAttribute'
        },{
            name: lang.manualSetting,
            value: 'specified'
        }];
        if(level == 'report'){
            valueSourceList = [{
                name: lang.urlParamsSetting,
                value: 'queryString'
            },{
                name: lang.manualSetting,
                value: 'specified'
            }];
        }else if(level == 'page'){
            valueSourceList = [{
                name: lang.urlParamsSetting,
                value: 'queryString'
            },{
                name: lang.reportLevelSetting,
                value: 'reportAttribute'
            },{
                name: lang.manualSetting,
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
            const {label,value,controlType,controlProps,valueSource,sourceFieldName,editableInViewMode,
                controlChildren,controlBefore,controlAfter,disableRelate} = formItem || {};
            let ComponentType = null;
            let componentProps = {
                value: value,
                onChange: (e) => this.handleListenFormItemChange(e,formItem)
            };
            if(controlProps){
                componentProps = Object.assign(componentProps,controlProps);
            }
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
                    componentProps.value = value ? moment(value || '',componentProps.format || formatValue) : null;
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
                    break;
                case 'part':
                    ComponentType = SelectPart;
                    break;
                case 'region':
                    ComponentType = SelectRegionControl;
                    break;
                case 'queryModeSet':
                    ComponentType = QueryModeSetControl;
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
            if(!(state == 'view' && !editableInViewMode)){
                !disableRelate && items.push(<FormItem {...formItemLayout} label={label} key={'valueSource'+ index}>
                            <Select value={valueSource} onChange={(e) => this.handleListenFormItemChange(e,formItem,'valueSource')}>
                                {
                                    valueSourceList.map((item,index) => {
                                        return <Option value={item.value} key={index}>{item.name}</Option>;
                                    })
                                }
                      </Select>
                </FormItem>);
                let itemComponent = children && children.length ?
                    <ComponentType {...componentProps}>{children}</ComponentType> : <ComponentType {...componentProps}/>;
                if(valueSource && valueSource != 'specified'){
                    const selectOptions = [];
                    let relationFormItems = null;
                    if(valueSource == 'reportAttribute'){
                        relationFormItems = reportFormItems;
                    }else if(valueSource == 'queryString'){
                        relationFormItems = queryFormItems;
                    }else if(valueSource == 'pageAttribute'){
                        relationFormItems = pageFormItems;
                    }
                    relationFormItems && relationFormItems.map(item => {
                        if(item.controlType == controlType && item.value){
                            selectOptions.push(<Option value={item.name} key={item.name}>{item.label}</Option>);
                        }
                    });
                    itemComponent = <Select value={sourceFieldName} onChange={(e) => this.handleListenFormItemChange(e,formItem,'sourceFieldName')}>{selectOptions}</Select>;
                }
                let editFormItemLayout = itemLayout,editFormItemLabel = '';
                if(disableRelate){
                    editFormItemLayout = formItemLayout;
                    editFormItemLabel = label;
                }
                items.push(<FormItem {...editFormItemLayout} label={editFormItemLabel} key={index}>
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

    handleListenFormItemChange(data,item,type){
        const {formItems,onChange} = this.props;
        const {name,valueSource,value,controlType} = item || {};
        const itemList = formItems ? [].concat(formItems) : [];
        let itemValue = data;
        if(!type || type == 'value'){
            itemValue = this.parseFormItemValue(data,item);
        }
        itemList.forEach(formItem => {
            if(controlType == 'image'){
                const {height,width} = data || {};
                if(formItem.name == 'height' && height){
                    formItem.value = height;
                }
                if(formItem.name == 'width' && width){
                    formItem.value = width;
                }
            }
            if(name == formItem.name){
                if(type == 'sourceFieldName'){
                    formItem.sourceFieldName = itemValue;
                    formItem.value = this.getSourceFieldValue(valueSource,itemValue) || value;
                }else if(type == 'valueSource'){
                    formItem.valueSource = itemValue;
                }else if(!type || type == 'value'){
                    formItem.value = itemValue;
                }
            }
        });
        onChange && onChange(itemList);
    }

    parseFormItemValue(value,item){
        const {controlType,componentProps} = item;
        const defaultFormat = '';
        switch (controlType){
            case 'checkbox':
                value = value.target.checked;
                break;
            case 'dateTime':
                value = value.format(componentProps.format || defaultFormat);
                break;
            case 'image':
                value = value.imgData;
                break;
            case 'radio':
                value = value.target.value;
                break;
            case 'radioGroup':
                value = value.target.value;
                break;
            case 'string':
                value = value.target.value;
                break;
        }
        return value;
    }

    getSourceFieldValue(valueSource,sourceFieldName){
        const {reportFormItems,queryFormItems,pageFormItems} = this.props;
        let relationFormItems = null,fieldValue = '';
        if(valueSource == 'reportAttribute'){
            relationFormItems = reportFormItems;
        }else if(valueSource == 'pageAttribute'){
            relationFormItems = pageFormItems;
        }else if(valueSource == 'queryString'){
            relationFormItems = queryFormItems;
        }
        relationFormItems && relationFormItems.forEach(item => {
            if(item.name == sourceFieldName){
                fieldValue = item.value;
            }
        });
        return fieldValue;
    }
}

FormSetControl = Form.create()(FormSetControl);

export default reduxUtility.connectComponent({
    component: FormSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});