/**
 * Created by benyue.liu on 2017/5/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon,DatePicker,Select,Button,Slider,Form,Input,InputNumber} from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;
import moment from 'moment';
import AddFormItemModal from './AddFormItemModal';

class ReportPageFormSetControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            formItemModalVisible: false
        };
    }

    render(){
        const {lang,state,formItems} = this.props;
        const {formItemModalVisible} = this.state;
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
        const formatValue = 'YYYY-MM-DD HH:mm:ss';
        const items = [];
        formItems && formItems.forEach((formItem,index) => {
            const {label,name,value,controlType,valueSource,editableInViewMode} = formItem || {};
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
                currentValueSource = this.props.form.getFieldValue(`valueSource-${name}`);
                items.push(<FormItem {...formItemLayout} label={label} key={'valueSource'+ index}>
                    {
                        getFieldDecorator(`valueSource-${name}`,{initialValue: valueSource})(
                            <Select>
                                <Option value={'specified'}>{lang.specified}</Option>
                                <Option value={'queryString'}>{lang.queryString}</Option>
                            </Select>
                        )
                    }
                </FormItem>);
            }else{
                layout = formItemLayout;
                formItemLabel = label;
            }
            let itemComponent = <ComponentType {...componentProps}/>;
            if(currentValueSource && currentValueSource != 'specified'){
                const selectOptions = [];
                let relationValueFlag = true;
                formItems && formItems.map(item => {
                    if(item.controlType == controlType && item.value){
                        if(relationValueFlag){
                            initValue = value;
                            relationValueFlag = false;
                        }
                        selectOptions.push(<Option value={item.value} key={item.name}>{item.label}</Option>);
                    }
                });
                itemComponent = <Select>{selectOptions}</Select>;
            }
            items.push(<FormItem {...layout} label={formItemLabel} key={index}>
                {getFieldDecorator(name,{initialValue: initValue})(itemComponent)}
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
                <AddFormItemModal visible={formItemModalVisible} level="report"
                                  onSure={this.handleSureAddFormItem.bind(this)}
                                  onCancel={this.handleCancelFormItemModal.bind(this)}/>
            </Form>
        )
    }

    handleOpenAddFormItemModal(){
        this.setState({
            formItemModalVisible: true
        });
    }

    handleSureAddFormItem(values){
        const {formItems} = this.state;
        const items = formItems ? [].concat(formItems) : [];
        items.push(values);
        this.setState({
            formItems: items,
            formItemModalVisible: false
        });
    }

    handleCancelFormItemModal(){
        this.setState({
            formItemModalVisible: false
        });
    }
}

ReportPageFormSetControl = Form.create({
    onFieldsChange(props,fieldValue){
        props.onChange && props.onChange(fieldValue)
    }
})(ReportPageFormSetControl);

export default reduxUtility.connectComponent({
    component: ReportPageFormSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});