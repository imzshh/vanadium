/**
 * Created by Administrator on 2016-7-22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Form,InputNumber,Checkbox,Modal} from 'antd';

const FormItem = Form.Item;

class RefreshSetModal extends Component {

    render(){
        const {lang,visible,isAuto,second} = this.props;
        const formItemLayout = {
            labelCol: { span: 9 },
            wrapperCol: { span: 14}
        };
        const { getFieldDecorator } = this.props.form;
        return (
            <Modal maskClosable={false} title={lang.refreshSet} visible={visible} onOk={this.handleSureFormSettingValue.bind(this)} onCancel={this.handleHideModal.bind(this)}>
                <Form horizontal>
                    <FormItem {...formItemLayout} label={lang.autoRefresh}>
                        {getFieldDecorator('isAuto',{valuePropName: 'checked',initialValue: isAuto})(<Checkbox></Checkbox>)}
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.refreshTimeInterval}>
                        {getFieldDecorator('second',{initialValue: second})(<InputNumber min={0} ></InputNumber>)}
                    </FormItem>
                </Form>
            </Modal>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {visible,isAuto,second} = this.props;
        return visible != nextProps.visible ||
            isAuto != nextProps.isAuto ||
            second != nextProps.second;
    }

    handleSureFormSettingValue(){
        if(this.props.onChange){
            this.props.form.validateFields((errors, values) => {
                this.props.onChange(values);
            });
        }
        if(this.props.onIsShowModal){
            this.props.onIsShowModal(false);
        }
    }

    handleHideModal(){
        if(this.props.onIsShowModal){
            this.props.onIsShowModal(false);
        }
    }
}

RefreshSetModal = Form.create()(RefreshSetModal);

export default reduxUtility.connectComponent({
    component: RefreshSetModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});