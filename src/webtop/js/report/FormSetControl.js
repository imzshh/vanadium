/**
 * Created by benyue.liu on 2017/4/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon,DatePicker,Select,Button,Slider,Form,Input,InputNumber} from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;
import moment from 'moment';
import AddFormItemModal from './AddFormItemModal';

class FormSetControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            formItemModalVisible: false,
            AddFormItemModal: Form.create()(AddFormItemModal)
        };
    }

    render(){
        const {lang,state,formItems,reportFormItems,queryFormItems,level} = this.props;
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
            name: lang.report,
            value: 'reportAttribute'
        },{
            name: lang.page,
            value: 'pageAttribute'
        },{
            name: lang.specified,
            value: 'specified'
        },{
            name: lang.queryString,
            value: 'queryString'
        }];
        if(level == 'report'){
            valueSourceList = [{
                name: lang.specified,
                value: 'specified'
            },{
                name: lang.queryString,
                value: 'queryString'
            }];
        }else if(level == 'page'){
            valueSourceList = [{
                name: lang.report,
                value: 'reportAttribute'
            },{
                name: lang.specified,
                value: 'specified'
            },{
                name: lang.queryString,
                value: 'queryString'
            }];
        }
        const formatValue = 'YYYY-MM-DD HH:mm:ss';
        const items = [];
        formItems && formItems.forEach((formItem,index) => {
            const {label,name,value,controlType,valueSource,sourceFieldName,editableInViewMode} = formItem || {};
            let ComponentType = null;
            let componentProps = {};
            let initValue = value;
            let layout = itemLayout;
            let formItemLabel = '';
            switch (controlType){
                case 'dateTime':
                    ComponentType = DatePicker;
                    initValue = value ? moment(value || '',formatValue) : null;
                    componentProps.showTime = true;
                    componentProps.format = formatValue;
                    break;
                case 'number':
                    ComponentType = InputNumber;
                    initValue = value ? value + '' : value;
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
            }else{
                layout = formItemLayout;
                formItemLabel = label;
            }
            let itemComponent = getFieldDecorator(name,{initialValue: initValue})(<ComponentType {...componentProps}/>);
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
                itemComponent = getFieldDecorator(`relation&&${name}`,{initialValue: initValue})(<Select>{selectOptions}</Select>);
            }
            items.push(<FormItem {...layout} label={formItemLabel} key={index}>
                {itemComponent}
            </FormItem>);
        });
        return (
            <Form horizontal style={{marginTop: 8}}>
                {items}
                <FormItem {...addBtnLayout}>
                    <Button type="dashed"  className="v-report-form-button" onClick={this.handleOpenAddFormItemModal.bind(this)}>
                        <Icon type="plus"/>
                    </Button>
                </FormItem>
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
        let itemValue = null;
        Object.keys(fieldValue).forEach(field => {
            itemValue = fieldValue[field];
        });
        const {name,value} = itemValue || {};
        const items = formItems ? [].concat(formItems) : [];
        items && items.forEach(item => {
            const names = name && name.split('&&');
            if(names.length == 1){
                if(item.name == name){
                    item.value = value;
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