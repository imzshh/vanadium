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
    message
} from 'antd';

class ParetoSettingModal extends Component {
    render() {
        const {paretoSetting, paretoSettingModalVisible, handleModalShow}=this.props;
        return <Modal title="设定" visible={paretoSettingModalVisible}
                      onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
            <Row>
                <Col span="6">标准差基准线：</Col>
                <Col span="12"><InputNumber style={{ width: 150 }} value={paretoSetting.sigmaLine} step={0.01}/></Col>
            </Row>
            <Row>
                <Col span="6">6Sigma基准线：</Col>
                <Col span="12"><InputNumber style={{ width: 150 }} value={paretoSetting.sixSigmaLine}
                                            step={0.01}/></Col>
            </Row>
            <Row>
                <Col span="6">CP值基准线：</Col>
                <Col span="12"><InputNumber style={{ width: 150 }} value={paretoSetting.cpLine} step={0.01}/></Col>
            </Row>
            <Row>
                <Col span="6">CPK值基准线：</Col>
                <Col span="12"><InputNumber style={{ width: 150 }} value={paretoSetting.cpkLine} step={0.01}/></Col>
            </Row>
            <Row>
                <Col span="6">分隔直线设定：</Col>
                <Col span="12"><InputNumber style={{ width: 150 }} value={paretoSetting.displayline}
                                            step={0.01}/></Col>
            </Row>
            <Row>
                <Col span="6">合格率设定：</Col>
                <Col span="12"><InputNumber style={{ width: 150 }} value={paretoSetting.specline}/></Col>
            </Row>
        </Modal>;
    }

    handleOk() {
        const {handleModalShow}=this.props;
        handleModalShow(false);

        let options = [];
        options.push({key: 'sigmaLine', value: this.state.sigmaLine});
        options.push({key: 'sixSigmaLine', value: this.state.sixSigmaLine});
        options.push({key: 'cpLine', value: this.state.cpLine});
        options.push({key: 'cpkLine', value: this.state.cpkLine});
        options.push({key: 'displayline', value: this.state.displayline});
        options.push({key: 'specline', value: this.state.specline});
        userSettingApi.saveUserSettings({userSettings: options});
    }

    handleCancel() {
        const {handleModalShow}=this.props;
        handleModalShow(false);
    }

    constructor() {
        super();
        this.state = {
            sigmaLine: 0.2,
            sixSigmaLine: 1.33,
            cpLine: 3,
            cpkLine: 3,
            displayline: 5,
            specline: 0,
        };
    }
}
module.exports = ParetoSettingModal;