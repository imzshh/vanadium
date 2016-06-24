/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import CiiChart from '../components/CiiChart';
import * as ciiApi from  '../apis/ciiApi';
import ExportAction from '../actions/exportActions';
import * as typeUtility from '../utilities/typeUtility';
import ParetoChart from '../components/ParetoChart';

import {
    Row,
    Col,
    Collapse,
    Form,
    Input,
    Card,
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
const RadioGroup = Radio.Group;
function getUserSettingValue(userSettings, settingName, defaultValue) {
    const setting = userSettings.getById(settingName);
    if (!setting) {
        return defaultValue;
    }

    const value = setting.get('value');
    if (typeUtility.isUndefined(value)) {
        return defaultValue;
    }
    return value;
}

class CIIPage extends Component {
    render() {
        const {lang, userSettings} = this.props;
        let paretoSetting = {
            sigmaLine: getUserSettingValue(userSettings, "sigmaLine", 0.2),
            sixSigmaLine: getUserSettingValue(userSettings, "sixSigmaLine", 1.33),
            cpLine: getUserSettingValue(userSettings, "cpLine", 3),
            cpkLine: getUserSettingValue(userSettings, "cpkLine", 3),
            displayline: getUserSettingValue(userSettings, "displayline", 5),
            specline: getUserSettingValue(userSettings, "specline", 0),
        };
        return <div className='v-chart-container'>
            <div className='v-left-form'>
                <Card title={lang.reportType}>
                    <div className='v-form-center'>
                        <RadioGroup defaultValue={this.state.period} value={this.state.period}
                                    onChange={this.handleRadioChanged.bind(this)}>
                            <Radio key="a" value={1}>{lang.hourly}</Radio>
                            <Radio key="b" value={2}>{lang.daily}</Radio>
                            <Radio key="c" value={3}>{lang.weekly}</Radio>
                            <Radio key="d" value={4}>{lang.monthly}</Radio>
                        </RadioGroup>
                    </div>
                </Card>
                <Card title={lang.timeScope}>
                    <div className='v-form-center'>
                        {lang.startTime}:<DatePicker showTime format='yyyy/MM/dd HH:mm:ss'
                                                   onChange={this.handleTimeFromChanged.bind(this)}
                                                   defaultValue={this.state.measuredAtFrom}/><br/>
                       {lang.endTime}:<DatePicker showTime format='yyyy/MM/dd HH:mm:ss' style={{ marginTop: 5 }}
                                        onChange={this.handleTimeToChanged.bind(this)}
                                        defaultValue={this.state.measuredAtTo}/>
                    </div>
                </Card>
                <div className='v-btn'>
                    <Button type="primary" onClick={this.handleQueryCii.bind(this)}>{lang.query}</Button>
                    <Button onClick={this.showModal.bind(this)}>{lang.targetLine}</Button>
                    <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                </div>
            </div>
            <div className='v-right-chart'>
                <Card>
                    <ParetoChart paretoData={this.state.paretoData} chartType="SixSigma" paretoSetting={paretoSetting}
                                 orderByDesc="true"></ParetoChart>
                </Card>
                <Card>
                    <CiiChart ciiData={this.state.ciiData} lang={lang}
                              targetLineValue={this.state.targetLineValue}
                              getClickedStatisticBeginTime={this.getClickedStatisticBeginTime.bind(this)}></CiiChart>
                </Card>
                <Modal title={lang.targetLine} visible={this.state.targetLineVisible}
                       onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                    <InputNumber min={0} max={100} defaultValue={this.state.targetLineValue}
                                 onChange={this.onTargetLineValueChanged.bind(this)}/>
                </Modal>
            </div>
        </div>
    }

    getClickedStatisticBeginTime(beginTime) {
        let {partId} = this.props.params;
        let options = {partId: partId, period: this.state.period, beginTime: beginTime};
        ciiApi.getCiiItemData(options).then(({response, body}) => {
            this.setState({paretoData: {dataPointList: body.paretoData, baseLineValue: 0}});
        });
    }


    onTargetLineValueChanged(value) {
        this.setState({
            targetLineValue: value
        });
    }

    showModal() {
        this.setState({
            targetLineVisible: true
        });
    }

    handleOk() {
        this.setState({
            targetLineVisible: false
        });
    }

    handleCancel(e) {
        this.setState({
            targetLineVisible: false
        });
    }

    handleExportPdf() {
        let {partId} = this.props.params;
        let options = this._handleQuery(partId);
        ExportAction('ciiReport', options);
    }

    handleRadioChanged(e) {
        this.setState({period: e.target.value}, ()=> {
            this.handleQueryCii();
        });
    }

    handleTimeFromChanged(value) {
        this.setState({measuredAtFrom: value});
    }

    handleTimeToChanged(value) {
        this.setState({measuredAtTo: value});
    }

    constructor() {
        super();
        this.state = {
            measuredAtFrom: null,
            measuredAtTo: null,
            period: 1,
            ciiData: null,
            paretoData: null,
            targetLineValue: 3,
            targetLineVisible: false,
        };
    }

    handleQueryCii() {
        let {partId} = this.props.params;
        this.handleQueryCiiData(partId);
    }

    handleQueryCiiData(modelId) {
        const {lang}=this.props;
        if (!this.state.measuredAtFrom || !this.state.measuredAtTo) {
            message.error(lang.inputTimeFirst);
            return;
        }
        let options = this._handleQuery(modelId);
        ciiApi.getCiiData(options).then(({response, body}) => {
            this.setState({ciiData: body.ciiStatistics});
        });
    }

    _handleQuery(modelId) {
        let options = {period: this.state.period, partId: modelId};
        if (this.state.measuredAtFrom) {
            options.measuredAtFrom = this.state.measuredAtFrom.toDateString();
        }

        if (this.state.measuredAtTo) {
            options.measuredAtTo = this.state.measuredAtTo.toDateString();
        }
        return options;
    }

    componentWillReceiveProps(nextProps) {
        let {partId} = this.props.params;
        this.handleQueryCiiData(partId);
    }
}

export default reduxUtility.connectComponent({
    component: CIIPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'lang',
        'models',
        'features',
        'regions',
        'userSettings',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'getModelDetailRequest',
    ]
});
