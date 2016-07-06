/**
 * Created by jianglei on 2016-04-28.
 */
import React, {Component} from 'react';
import {
    Row,
    Col,
    Collapse,
    Form,
    Input,
    DatePicker,
    Tree,
    Button,
    InputNumber,
    Radio,
    Table,
    Icon,
    Checkbox,
    Select,
    message,
    Modal,
} from 'antd';
import * as userSettingApi from '../apis/userSettingApi';

const FormItem = Form.Item;
class ParetoSettingModal extends Component {
    render() {
        const {paretoSetting, paretoSettingModalVisible, handleModalShow, form, lang}=this.props;
        const {getFieldProps} = this.props.form;
        let sigmaLine, sixSigmaLine, cpLine, cpkLine, displayline, specline ,avgLine , rangeLine;
        avgLine = getFieldProps('avgLine', {
            initialValue: paretoSetting.avgLine
        });
        rangeLine = getFieldProps('rangeLine', {
            initialValue: paretoSetting.rangeLine
        });
        sigmaLine = getFieldProps('sigmaLine', {
            initialValue: paretoSetting.sigmaLine
        });
        sixSigmaLine = getFieldProps('sixSigmaLine', {
            initialValue: paretoSetting.sixSigmaLine
        });
        cpLine = getFieldProps('cpLine', {
            initialValue: paretoSetting.cpLine
        });
        cpkLine = getFieldProps('cpkLine', {
            initialValue: paretoSetting.cpkLine
        });
        displayline = getFieldProps('displayline', {
            initialValue: paretoSetting.displayline
        });
        specline = getFieldProps('specline', {
            initialValue: paretoSetting.specline
        });
        return <Modal title={lang.set} visible={paretoSettingModalVisible}
                      onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
            <Form horizontal form={form}>
                <FormItem label={lang.average}>
                    <InputNumber style={{ width: 150 }} {...avgLine} step={0.01}/></FormItem>
                <FormItem label={lang.range}>
                    <InputNumber style={{ width: 150 }} {...rangeLine} step={0.01}/></FormItem>
                <FormItem label={lang.sigmaLine}>
                    <InputNumber style={{ width: 150 }} {...sigmaLine} step={0.01}/></FormItem>
                <FormItem label={lang.sixSigmaLine}>
                    <InputNumber style={{ width: 150 }} {...sixSigmaLine} step={0.01}/></FormItem>
                <FormItem label={lang.cpLine}>
                    <InputNumber style={{ width: 150 }} {...cpLine} step={0.01}/></FormItem>
                <FormItem label={lang.cpkLine}>
                    <InputNumber style={{ width: 150 }} {...cpkLine} step={0.01}/></FormItem>
                <FormItem label={lang.displayline}>
                    <InputNumber style={{ width: 150 }} {...displayline} step={0.01}/></FormItem>
                <FormItem label={lang.specline}>
                    <InputNumber style={{ width: 150 }} {...specline} /></FormItem>
            </Form>
        </Modal>
    }

    handleOk() {
        const {handleShowModal, form, lang}=this.props;
        let options = [];
        options.push({key: 'avgLine', value: form.getFieldValue("avgLine")});
        options.push({key: 'rangeLine', value: form.getFieldValue("rangeLine")});
        options.push({key: 'sigmaLine', value: form.getFieldValue("sigmaLine")});
        options.push({key: 'sixSigmaLine', value: form.getFieldValue("sixSigmaLine")});
        options.push({key: 'cpLine', value: form.getFieldValue("cpLine")});
        options.push({key: 'cpkLine', value: form.getFieldValue("cpkLine")});
        options.push({key: 'displayline', value: form.getFieldValue("displayline")});
        options.push({key: 'specline', value: form.getFieldValue("specline")});
        userSettingApi.saveUserSettings({userSettings: options}).then(()=> {
            message.success(lang.saveSuccess);

        });
        handleShowModal();
    }

    handleCancel() {
        const {handleShowModal}=this.props;
        handleShowModal();
    }

    constructor() {
        super();
        this.state = {
            avgLine:0.2,
            rangeLine: 0.2,
            sigmaLine: 0.2,
            sixSigmaLine: 1.33,
            cpLine: 3,
            cpkLine: 3,
            displayline: 5,
            specline: 0,
        };
    }
}
ParetoSettingModal = Form.create()(ParetoSettingModal);
module.exports = ParetoSettingModal;