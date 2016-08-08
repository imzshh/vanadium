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
        const {paretoSetting, paretoSettingModalVisible, chartType, form, lang}=this.props;
        const {getFieldProps} = this.props.form;
        let formHtml = '';
        if(chartType == 'Average'){
            const avgLine = getFieldProps('avgLine', {
                initialValue: paretoSetting.avgLine
            });
            formHtml = <FormItem label={lang.average}>
                <InputNumber style={{ width: 150 }} {...avgLine} step={0.01}/></FormItem>;
        }else if(chartType == 'Range'){
            const rangeLine = getFieldProps('rangeLine', {
                initialValue: paretoSetting.rangeLine
            });
            formHtml = <FormItem label={lang.range}>
                    <InputNumber style={{ width: 150 }} {...rangeLine} step={0.01}/></FormItem>;
                
        }else if(chartType == 'Sigma'){
            const sigmaLine = getFieldProps('sigmaLine', {
                initialValue: paretoSetting.sigmaLine
            });
            formHtml = <FormItem label={lang.sigmaLine}>
                <InputNumber style={{ width: 150 }} {...sigmaLine} step={0.01}/></FormItem>;
        }else if(chartType == 'SixSigma'){
            const sixSigmaLine = getFieldProps('sixSigmaLine', {
                initialValue: paretoSetting.sixSigmaLine
            });
            formHtml = <FormItem label={lang.sixSigmaLine}>
                    <InputNumber style={{ width: 150 }} {...sixSigmaLine} step={0.01}/></FormItem>;
        }else if(chartType == 'CP'){
            const cpLine = getFieldProps('cpLine', {
                initialValue: paretoSetting.cpLine
            });
            formHtml = <FormItem label={lang.cpLine}>
                <InputNumber style={{ width: 150 }} {...cpLine} step={0.01}/></FormItem>;
        }else if(chartType == 'CPK'){
            const cpkLine = getFieldProps('cpkLine', {
                initialValue: paretoSetting.cpkLine
            });
            formHtml = <FormItem label={lang.cpkLine}>
                <InputNumber style={{ width: 150 }} {...cpkLine} step={0.01}/></FormItem>;
        }else if(chartType == 'SPEC'){
            const specline = getFieldProps('specline', {
                initialValue: paretoSetting.specline
            });
            formHtml = <FormItem label={lang.specline} >
                <InputNumber style={{ width: 150 }} {...specline} /></FormItem>;
        }
        
        return <Modal title={lang.set} visible={paretoSettingModalVisible}
                      onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
            <Form horizontal form={form}>
                {formHtml}
            </Form>
        </Modal>
    }

    handleOk() {
        const {handleShowModal, form, lang,paretoSetting}=this.props;
        let options = [];
        options.push({key: 'avgLine', value: form.getFieldValue("avgLine")});
        options.push({key: 'rangeLine', value: form.getFieldValue("rangeLine")});
        options.push({key: 'sigmaLine', value: form.getFieldValue("sigmaLine")});
        options.push({key: 'sixSigmaLine', value: form.getFieldValue("sixSigmaLine")});
        options.push({key: 'cpLine', value: form.getFieldValue("cpLine")});
        options.push({key: 'cpkLine', value: form.getFieldValue("cpkLine")});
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
            specline: 0,
        };
    }
}
ParetoSettingModal = Form.create()(ParetoSettingModal);
module.exports = ParetoSettingModal;