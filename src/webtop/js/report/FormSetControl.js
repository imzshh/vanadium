/**
 * Created by benyue.liu on 2017/4/28.
 */
import React, {Component} from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon,DatePicker,Modal,Select,Button,Radio,Checkbox,Slider,Form,Input,InputNumber} from 'antd';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const Option = Select.Option;
const confirm = Modal.confirm;
import moment from 'moment';
import AddFormItemModal from './AddFormItemModal';
import BaseLineSetControl from './BaseLineSetControl';
import GroupControl from './GroupControl';
import FontFamilySelect from './FontFamilySelect';
import FontSizeSelect from './FontSizeSelect';
import InputColor from './InputColor';
import QueryModeSetControl from './QueryModeSetControl';
import SelectDimension from './SelectDimensionControl';
import SelectPart from './SelectPartControl';
import SelectRegionControl from './SelectRegionControl';
import SelectStatisticParamsControl from './SelectStatisticParamsControl';
import SettingFeaturesControl from './SettingFeaturesControl';
import UpLoadButton from './UpLoadButton';
import VCheckBox from './VCheckBox';

class FormSetControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            formItemModalVisible: false,
            showSureButton: false,
            AddFormItemModal: Form.create()(AddFormItemModal),
            currentFormItem: null,
            currentFormItems: null,
        };
    }

    render(){
        const {lang,state,reportFormItems,pageFormItems,level,isGroup,dataSource,params} = this.props;
        const {formItemModalVisible,AddFormItemModal,currentFormItem,currentFormItems,showSureButton} = this.state;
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
            name: lang.manualSetting,
            value: 'specified'
        },{
            name: lang.urlParams,
            value: 'queryString'
        },{
            name: lang.pageAttribute,
            value: 'pageAttribute'
        },{
            name: lang.reportAttribute,
            value: 'reportAttribute'
        }];
        if(level == 'report'){
            valueSourceList = [{
                name: lang.manualSetting,
                value: 'specified'
            },{
                name: lang.urlParams,
                value: 'queryString'
            }];
        }else if(level == 'page' || level == 'dataSource'){
            valueSourceList = [{
                name: lang.manualSetting,
                value: 'specified'
            },{
                name: lang.urlParams,
                value: 'queryString'
            },{
                name: lang.reportAttribute,
                value: 'reportAttribute'
            }];
        }
        const formatValue = 'YYYY-MM-DD HH:mm:ss';
        const itemGroupObj = {};
        let dataSourceValue = null,collectionSelectType;
        currentFormItems && Object.keys(currentFormItems).forEach((key,i) => {
            const formItem = currentFormItems[key];
            let items = [],itemCroup = itemGroupObj['group_'+formItem.groupId];
            if(itemCroup){
                items = itemCroup.items;
            }
            let {label,value,name,controlType,controlProps,valueSource,sourceFieldName,editableInViewMode,
                controlChildren,controlBefore,controlAfter,sourceFieldValueType,disableEditAttribute} = formItem || {};
            let ComponentType = null;
            let componentProps = {
                value: value,
                onChange: (e) => this.handleListenFormItemChange(e,formItem)
            };
            if(controlProps){
                componentProps = Object.assign(componentProps,controlProps);
            }
            if(name == 'DataSourceName' && dataSource){
                dataSource.forEach(dataSourceItem => {
                    if(dataSourceItem.name == value){
                        dataSourceValue = dataSourceItem.data;
                    }
                });
            }
            if(name == 'CollectionSelectType' && dataSourceValue){
                collectionSelectType = value;
            }
            if(name == 'FieldName' && dataSourceValue){
                const keysOfFields = this.getKeysOfFields(dataSourceValue,collectionSelectType);
                controlChildren = [];
                keysOfFields.forEach(key => {
                    controlChildren.push({
                        name: key,
                        value: key
                    });
                });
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
                case 'settingFeatures':
                    ComponentType = SettingFeaturesControl;
                    let partId = currentFormItems.partId && currentFormItems.partId.value;
                    componentProps.params = params || {};
                    if(partId){
                        componentProps.params.partId = partId;
                    }
                    break;
                case 'slider':
                    ComponentType = Slider;
                    break;
                case 'statisticParams':
                    ComponentType = SelectStatisticParamsControl;
                    break;
                case 'string':
                    ComponentType = Input;
                    break;
                case 'value':
                    ComponentType = Input;
                    break;
                case 'vCheckbox':
                    ComponentType = VCheckBox;
                    break;
            }
            if(!ComponentType){
                return null;
            }
            if(state != 'view' || editableInViewMode){
                let editFormItemLayout = itemLayout,editFormItemLabel = '';
                if(state == 'view' || !valueSource){
                    editFormItemLayout = formItemLayout;
                    editFormItemLabel = label;
                }else{
                    items.push(<FormItem {...formItemLayout} label={label} key={'valueSource'+ i}>
                        <Select value={valueSource} onChange={(e) => this.handleListenFormItemChange(e,formItem,'valueSource')}>
                            {
                                valueSourceList.map((item,index) => {
                                    return <Option value={item.value} key={index}>{item.name}</Option>;
                                })
                            }
                        </Select>
                    </FormItem>);
                }
                let itemComponent = children && children.length ?
                    <ComponentType {...componentProps}>{children}</ComponentType> : <ComponentType {...componentProps}/>;
                if(valueSource != 'specified' && valueSource != 'queryString'){
                    const selectOptions = [];
                    let relationFormItems = null;
                    if(valueSource == 'reportAttribute'){
                        relationFormItems = reportFormItems;
                    }else if(valueSource == 'pageAttribute'){
                        relationFormItems = pageFormItems;
                    }
                    relationFormItems && Object.keys(relationFormItems).forEach(itemKey => {
                        const item = relationFormItems[itemKey];
                        if((item.controlType == controlType || (controlType == 'value' && sourceFieldValueType == item.sourceFieldValueType))){
                            selectOptions.push(<Option value={item.name} key={item.name}>{item.label}</Option>);
                        }
                    });
                    itemComponent = <Select value={sourceFieldName} onChange={(e) => this.handleListenFormItemChange(e,formItem,'sourceFieldName')}>{selectOptions}</Select>;
                }else if(valueSource == 'queryString' && state != 'view'){
                    itemComponent = <Input value={sourceFieldName} onChange={(e) => this.handleListenFormItemChange(e,formItem,'sourceFieldName')}/>;
                }
                items.push(<FormItem {...editFormItemLayout} label={editFormItemLabel} key={i}>
                    {controlBefore}
                    {itemComponent}
                    {controlAfter}
                    {
                        (level == 'report' || level == 'page') && state != 'view' && !disableEditAttribute && valueSource ?
                            <div>
                                <span className="v-report-delete-btn" onClick={() => this.handleEditFormItem(formItem)}><Icon type="edit" /></span>
                                <span className="v-report-delete-btn" onClick={() => this.handleDeleteFormItem(formItem)}><Icon type="close-circle-o" /></span>
                            </div> : ''
                    }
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
        let formLayoutClassName = 'v-attributes-form-init';
        if(showSureButton){
            formLayoutClassName = '';
        }
        return (
            <div className={formLayoutClassName}>
                <div className="v-attribute-component-form-content">
                    <Form horizontal style={{marginTop: isGroup ? 0 : 8}}>
                        {groups}
                        {
                            (level == 'report' || level == 'page') && state != 'view' ?
                                <FormItem {...addBtnLayout}>
                                    <Button type="dashed"  className="v-report-form-button" onClick={this.handleOpenAddFormItemModal.bind(this)}>
                                        <Icon type="plus"/>
                                    </Button>
                                </FormItem> : ''
                        }
                        <AddFormItemModal visible={formItemModalVisible} level={level} formItems={currentFormItems} item={currentFormItem}
                                          reportAttributes={reportFormItems} pageAttributes={pageFormItems}
                                          onSure={this.handleSureAddFormItem.bind(this)}
                                          onCancel={this.handleCancelFormItemModal.bind(this)}/>
                    </Form>
                </div>
                <div className="v-attribute-component-btn">
                    <div className="v-toolbar">
                        <Button onClick={this.handleSureFormSetting.bind(this)}>{lang.ok}</Button>
                    </div>
                </div>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        const {formItems,formType} = this.props;
        if(nextProps.formItems != formItems){
            this.setState({
                currentFormItems: nextProps.formItems
            });
        }
        if(nextProps.formType != formType){
            this.setState({
                showSureButton: false
            });
        }
    }

    handleSureFormSetting(){
        this.setState({
            showSureButton: false
        },() => {
            const {onChange,level} = this.props;
            const {currentFormItems} = this.state;
            if(level == 'component'){
                const formItems = {};
                currentFormItems && Object.keys(currentFormItems).forEach(key => {
                    const {valueSource,sourceFieldName,value,name} = currentFormItems[key];
                    if(valueSource == "specified"){
                        formItems[key] = {valueSource,value,name}
                    }else{
                        formItems[key] = {valueSource,sourceFieldName,name}
                    }
                });
                onChange && onChange(formItems);
            }else{
                onChange && onChange(currentFormItems);
            }
        });
    }

    getKeysOfFields(data,index){
        const dataType = objectUtility.getDataType(data);
        let keys = [];
        switch (dataType){
            case 'array':
                let arrayItem = null;
                if(index == 'First'){
                    arrayItem = data[0];
                }else if(index == 'Last'){
                    arrayItem = data[data.length - 1];
                }else{

                }
                arrayItem && (keys = Object.keys(arrayItem));
                break;
            case 'object':
                keys = Object.keys(data);
                break;
        }
        return keys;
    }

    handleOpenAddFormItemModal(){
        this.setState({
            formItemModalVisible: true,
            AddFormItemModal: Form.create()(AddFormItemModal)
        });
    }

    handleSureAddFormItem(items){
        this.setState({
            formItemModalVisible: false,
            currentFormItem: null
        },() => {
            this.setState({
                showSureButton: true,
                currentFormItems: items
            });
        });
    }

    handleEditFormItem(formItem){
        this.setState({
            currentFormItem: formItem,
            showSureButton: true,
            AddFormItemModal: Form.create()(AddFormItemModal),
            formItemModalVisible: true
        });
    }

    handleDeleteFormItem(formItem){
        const {formItems,lang} = this.props;
        confirm({
            title: lang.sureDeleteFormItem(formItem.label),
            onOk: () => {
                const attributes = [];
                formItems && Object.keys(formItems).forEach(key => {
                    const item = formItems[key];
                    if(formItem.name != key){
                        attributes[key] = item;
                    }
                });
                this.setState({
                    showSureButton: true,
                    currentFormItems: attributes
                });
            },
            onCancel() {},
        });
    }

    handleCancelFormItemModal(){
        this.setState({
            formItemModalVisible: false,
            currentFormItem: null
        });
    }

    handleListenFormItemChange(data,item,type){
        const {currentFormItems} = this.state;
        const {name,valueSource,value,controlType,controlProps} = item || {};
        const {originalSize} = controlProps || {};
        const newFormItems = {};
        let itemValue = data;
        if(!type || type == 'value'){
            itemValue = this.parseFormItemValue(data,item);
        }
        currentFormItems && Object.keys(currentFormItems).forEach(key => {
            const formItem = currentFormItems[key];
            const itemObj = {
                name: formItem.name,
                valueSource: formItem.valueSource
            };
            if(name == formItem.name){
                if(type == 'sourceFieldName'){
                    itemObj.sourceFieldName = itemValue;
                    if(valueSource == 'queryString'){
                        itemObj.sourceFieldName = data.target.value;
                    }
                }else if(type == 'valueSource'){
                    itemObj.valueSource = itemValue;
                    itemObj.sourceFieldName = '';
                }else if(!type || type == 'value'){
                    itemObj.value = itemValue;
                }
            }else{
                if(formItem.sourceFieldName){
                    itemObj.sourceFieldName = formItem.sourceFieldName;
                }else{
                    itemObj.value = formItem.value;
                }
            }
            if((controlType == 'image' && originalSize) || controlType == 'settingFeatures'){
                const {height,width} = data || {};
                if(formItem.name == 'height' && height){
                    itemObj.value = height;
                }
                if(formItem.name == 'width' && width){
                    itemObj.value = width;
                }
            }
            newFormItems[key] = Object.assign({},formItem,itemObj);
        });
        this.setState({
            showSureButton: true,
            currentFormItems: newFormItems
        });
    }

    parseFormItemValue(value,item){
        const {controlType,controlProps} = item;
        const defaultFormat = 'YYYY-MM-DD HH:mm:ss';
        switch (controlType){
            case 'checkbox':
                value = value.target.checked;
                break;
            case 'dateTime':
                value = value.format(controlProps.format || defaultFormat);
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
}

FormSetControl = Form.create()(FormSetControl);

export default reduxUtility.connectComponent({
    component: FormSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});