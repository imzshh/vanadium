/**
 * Created by benyue.liu on 2017/5/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon,Modal,DatePicker,Select,Slider,Switch,Form,Input,InputNumber,message} from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;

class AddFormItemModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            label: '',
            name: '',
            valueSource: 'specified',
            controlType: 'string',
            sourceFieldName: '',
            editableInViewMode: false
        };
    }

    render(){
        const {visible,lang,level,reportAttributes,pageAttributes} = this.props;
        const {label,name,valueSource,controlType,editableInViewMode,sourceFieldName} = this.state;
        const formItemLayout = {
            labelCol: {span: 6},
            wrapperCol: {span: 16},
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
        }
        const controlTypeList = [{
            name: lang.color,
            value: 'color'
        },{
            name: lang.dateType,
            value: 'dateTime'
        },{
            name: lang.number,
            value: 'number'
        },{
            name: lang.stringType,
            value: 'string'
        }];
        let sourceFieldNameList = null;
        let sourceFieldNameLabel = lang.fieldName;
        if(valueSource == 'reportAttribute'){
            sourceFieldNameList = reportAttributes;
            sourceFieldNameLabel = lang.report;
        }else if(valueSource == 'pageAttribute'){
            sourceFieldNameList = pageAttributes;
            sourceFieldNameLabel = lang.page;
        }else if(valueSource == 'queryString'){
            sourceFieldNameLabel = lang.queryString;
        }
        return (
            <Modal visible={visible} title={lang.formItem} onOk={this.handleSureFormItemSet.bind(this)} onCancel={this.handleCancelModal.bind(this)}>
                <Form horizontal style={{marginTop: 8}}>
                    <FormItem {...formItemLayout} label={lang.title} required={true}>
                        <Input value={label} onChange={this.handleLabelChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.fieldName} required={true}>
                        <Input value={name} onChange={this.handleNameChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.valueType} required={true}>
                        <Select value={controlType} onChange={this.handleControlTypeChange.bind(this)}>
                            {
                                controlTypeList && controlTypeList.map((item,index) => {
                                    return <Option value={item.value} key={index}>{item.name}</Option>;
                                })
                            }
                        </Select>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.valueSource} required={true}>
                        <Select value={valueSource} onChange={this.handleValueSourceChange.bind(this)}>
                            {
                                valueSourceList && valueSourceList.map((item,index) => {
                                    return <Option value={item.value} key={index}>{item.name}</Option>;
                                })
                            }
                        </Select>
                    </FormItem>
                    <FormItem {...formItemLayout} label={sourceFieldNameLabel} required={true}>
                        {
                            !valueSource || valueSource == 'queryString' || valueSource == 'specified' ?
                                <Input value={sourceFieldName} onChange={this.handleSourceFieldNameInputChange.bind(this)}/> :
                                <Select value={sourceFieldName} onChange={this.handleSourceFieldNameSelectChange.bind(this)}>
                                    {
                                        sourceFieldNameList && sourceFieldNameList.map((item,index) => {
                                            if(item.controlType == controlType){
                                                return <Option value={item.name} key={index}>{item.label}</Option>;
                                            }
                                        })
                                    }
                                </Select>
                        }
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.editableInViewMode} required={true}>
                        <Switch checked={editableInViewMode} onChange={this.handleEditableInViewModeChange.bind(this)} />
                    </FormItem>
                </Form>
            </Modal>
        )
    }

    handleSureFormItemSet(){
        const {onSure,lang,formItems} = this.props;
        const {label,name,valueSource,controlType,editableInViewMode} = this.state;
        const values = {label,name,valueSource,controlType,editableInViewMode};
        if(!label){
            message.error(lang.titleNotNull);
            return false;
        }
        if(!name){
            message.error(lang.fieldNameNotNull);
            return false;
        }
        let isExistName = false;
        formItems && formItems.forEach(item => {
            if(item.name == name){
                isExistName = true;
            }
        });
        if(isExistName){
            message.error(lang.existField);
            return false;
        }
        onSure && onSure(values);
    }

    handleCancelModal(){
        const {onCancel} = this.props;
        onCancel && onCancel();
    }

    handleLabelChange(e){
        this.setState({
            label: e.target.value
        });
    }

    handleNameChange(e){
        this.setState({
            name: e.target.value
        });
    }

    handleSourceFieldNameInputChange(e){
        this.setState({
            sourceFieldName: e.target.value
        });
    }

    handleSourceFieldNameSelectChange(value){
        this.setState({
            sourceFieldName: value
        });
    }

    handleControlTypeChange(value){
        this.setState({
            controlType: value
        });
    }

    handleValueSourceChange(value){
        this.setState({
            valueSource: value
        });
    }

    handleEditableInViewModeChange(checked){
        this.setState({
            editableInViewMode: checked
        });
    }
}

export default reduxUtility.connectComponent({
    component: AddFormItemModal,
    stateProps: [
        'lang'
    ],
    actionProps: []
});