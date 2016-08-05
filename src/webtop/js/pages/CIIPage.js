/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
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
const RadioButton = Radio.Button;
const FormItem = Form.Item;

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

    constructor() {
        super();
        this.state = {
            measuredAtFrom: undefined,
            measuredAtTo: undefined,
            period: 1,
            ciiData: null,
            paretoData: null,
            targetLineValue: 3,
            targetLineVisible: false,
        };
    }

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
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 15,offset: 1}
        };
        const ciiCardButtonHtml = <a onClick={this.handleExportPdf.bind(this)}>{lang.export}</a>;
        const paretoCardButtonHtml = <a>{lang.export}</a>;
        return <div>
            <div className='v-left-form'>
                <Card title={lang.reportType}>
                    <div className='v-form-center'>
                        <RadioGroup value={this.state.period} onChange={this.handleRadioChanged.bind(this)}>
                            <RadioButton key="a" value={1}>{lang.hourly}</RadioButton>
                            <RadioButton key="b" value={2}>{lang.daily}</RadioButton>
                            <RadioButton key="c" value={3}>{lang.weekly}</RadioButton>
                            <RadioButton key="d" value={4}>{lang.monthly}</RadioButton>
                        </RadioGroup>
                    </div>
                </Card>
                <Card title={lang.timeScope}>
                    <Form horizontal>
                        <FormItem label={lang.startTime} {...formItemLayout}>
                            <DatePicker showTime format='yyyy/MM/dd HH:mm:ss'
                                        onChange={this.handleTimeFromChanged.bind(this)}
                                        value={this.state.measuredAtFrom}/>
                        </FormItem>
                        <FormItem label={lang.endTime} {...formItemLayout}>
                            <DatePicker showTime format='yyyy/MM/dd HH:mm:ss'
                                        onChange={this.handleTimeToChanged.bind(this)}
                                        value={this.state.measuredAtTo}/>
                        </FormItem>
                    </Form>
                </Card>
                <div className='v-btn'>
                    <Button type="primary" onClick={this.handleQueryCii.bind(this)}>{lang.query}</Button>
                    <Button onClick={this.showModal.bind(this)}>{lang.targetLine}</Button>
                </div>
            </div>
            <div className='v-right-chart'>
                <Card title={lang.ciiReport} extra={ciiCardButtonHtml}>
                    <CiiChart ciiData={this.state.ciiData} lang={lang} animation={false}
                              targetLineValue={this.state.targetLineValue}
                              getClickedStatisticBeginTime={this.getClickedStatisticBeginTime.bind(this)}></CiiChart>
                </Card>
                <Card title={lang.paretoChart} extra={paretoCardButtonHtml}>
                    <ParetoChart paretoData={this.state.paretoData} chartType="SixSigma" paretoSetting={paretoSetting}
                                 orderByDesc="true"></ParetoChart>
                </Card>
                <Modal title={lang.targetLine} visible={this.state.targetLineVisible}
                       onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                    <InputNumber min={0} max={100} defaultValue={this.state.targetLineValue}
                                 onChange={this.onTargetLineValueChanged.bind(this)}/>
                </Modal>
            </div>
        </div>
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('ciiPage');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                period: data.period,
                measuredAtFrom: data.measuredAtFrom,
                measuredAtTo: data.measuredAtTo
            });
        }
    }

    componentDidMount(){
        this.handleQueryCii();
    }

    componentWillUpdate(nextProps,nextState){
        if(nextProps.params.partId != this.props.params.partId){
            let {partId} = nextProps.params;
            this.handleQueryCiiData(partId);
        }
    }

    getClickedStatisticBeginTime(beginTime) {
        let {partId} = this.props.params;
        let options = {partId: partId, period: this.state.period, beginTime: beginTime};
        ciiApi.getCiiItemData(options).then(({response, body}) => {
            let len = (body.paretoData).length;
            this.setState({
                paretoData: {
                    paretoChartData: {
                        dataPointList: body.paretoData,
                        baseLineValue: 0
                    },
                    totalCount: len
                }
            });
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
        const {measuredAtFrom,measuredAtTo} = this.state;
        this.setState({period: e.target.value});
        let data = {
            period: e.target.value,
            measuredAtFrom: measuredAtFrom,
            measuredAtTo: measuredAtTo
        };
        webtop.setLocalStorageItem('ciiPage',JSON.stringify(data));
    }

    handleTimeFromChanged(value,dateStr) {
        const {period,measuredAtTo} = this.state;
        this.setState({measuredAtFrom: dateStr});
        let data = {
            period: period,
            measuredAtFrom: dateStr,
            measuredAtTo: measuredAtTo
        };
        webtop.setLocalStorageItem('ciiPage',JSON.stringify(data));
    }

    handleTimeToChanged(value,dateStr) {
        const {period,measuredAtFrom} = this.state;
        this.setState({measuredAtTo: dateStr});
        let data = {
            period: period,
            measuredAtFrom: measuredAtFrom,
            measuredAtTo: dateStr
        };
        webtop.setLocalStorageItem('ciiPage',JSON.stringify(data));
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
            options.measuredAtFrom = this.state.measuredAtFrom;
        }

        if (this.state.measuredAtTo) {
            options.measuredAtTo = this.state.measuredAtTo;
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
