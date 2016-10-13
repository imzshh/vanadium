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
            ciiStatistics: null,
            paretoData: null,
            displayLine: null,
            targetLineValue: 3,
            isLoading : false
        };
    }

    render() {
        const {lang, userSettings,displayLine} = this.props;
        let paretoSetting = {
            sigmaLine: getUserSettingValue(userSettings, "sigmaLine", 0.2),
            sixSigmaLine: getUserSettingValue(userSettings, "sixSigmaLine", 1.33),
            cpLine: getUserSettingValue(userSettings, "cpLine", 3),
            cpkLine: getUserSettingValue(userSettings, "cpkLine", 3),
            displayLine: getUserSettingValue(userSettings, "displayLine", 5),
            specLine: getUserSettingValue(userSettings, "specLine", 0),
        };
        if(displayLine){
            paretoSetting = {displayLine: displayLine};
        }
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 15,offset: 1}
        };
        const ciiCardTitleHtml = <div>
            {lang.targetLine}:
            <InputNumber min={0} max={100} value={this.state.targetLineValue}
                         onChange={this.onTargetLineValueChanged.bind(this)} step={0.01}/>
        </div>;
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        const exportUrl =`/export/CiiExport?PartId=${partId}&Period=${this.state.period}&TargetLine=${this.state.targetLineValue}&MeasuredAtFrom=${this.state.measuredAtFrom}&MeasuredAtTo=${this.state.measuredAtTo}`;
        const ciiCardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        const chartStyle = {
            height: 'calc((100vh - 310px)/2)',
            minHeight: 200
        };
        return <div>
            <div className='v-left-form'>
                <Card title={lang.reportType}>
                    <div className='v-form-center'>
                        <RadioGroup value={this.state.period} onChange={this.handleRadioChanged.bind(this)}>
                            <RadioButton key="a" value={1}>{lang.hourly}</RadioButton>
                            <RadioButton key="b" value={2}>{lang.daily}</RadioButton>
                            <RadioButton key="c" value={4}>{lang.weekly}</RadioButton>
                            <RadioButton key="d" value={8}>{lang.monthly}</RadioButton>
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
                    <div className="v-query-btn">
                        <Button type="primary" loading={this.state.isLoading} onClick={this.handleQueryCii.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
            </div>
            <div className='v-right-chart'>
                <Card title={ciiCardTitleHtml} extra={ciiCardButtonHtml}>
                    <CiiChart ciiStatistics={this.state.ciiStatistics} lang={lang} animation={false} style={chartStyle}
                              targetLineValue={this.state.targetLineValue}
                              getClickedStatisticBeginTime={this.getClickedStatisticBeginTime.bind(this)}></CiiChart>
                </Card>
                <Card title={lang.paretoChart} style={{marginTop: '8px'}}>
                    <ParetoChart paretoData={this.state.paretoData} style={chartStyle} chartType="SixSigma" paretoSetting={paretoSetting}
                                 orderByDesc="true" lang={lang}></ParetoChart>
                </Card>
            </div>
        </div>
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('ciiPage');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                period: data.period || 1,
                measuredAtFrom: data.measuredAtFrom || undefined,
                measuredAtTo: data.measuredAtTo || undefined,
                targetLineValue: data.targetLineValue || 3
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.handleQueryCii();
    }

    componentWillUpdate(nextProps,nextState){
        if(nextProps.params.partId != this.props.params.partId){
            let {partId} = nextProps.params;
            this.handleQueryCiiData(partId);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getClickedStatisticBeginTime(data) {
        let {partId} = this.props.params;
        let options = {modelId: partId, statisticPeriodType: this.state.period, beginTime: data.name};
        ciiApi.getCiiItemDetail(options).then(({response, body}) => {
            let len = (body.paretoData).length;
            if(this.isMountedFlag){
                this.setState({
                    paretoData: {
                        paretoChartData: {
                            dataPointList: body.paretoData,
                            baseLineValue: 0
                        },
                        totalCount: len
                    },
                    displayLine: data.value
                });
            }
        });
    }

    onTargetLineValueChanged(value) {
        this.setState({
            targetLineValue: value
        });
    }

    handleRadioChanged(e) {
        this.setState({
            period: e.target.value
        });
    }

    handleTimeFromChanged(value,dateStr) {
        this.setState({
            measuredAtFrom: this.formatTime(value,"/")
        });
    }

    handleTimeToChanged(value,dateStr) {
        this.setState({
            measuredAtTo: this.formatTime(value,"/")
        });
    }
    handleQueryCii() {
        const {period,measuredAtFrom,measuredAtTo,targetLineValue} = this.state;
        let data = {
            period: period,
            measuredAtFrom: measuredAtFrom,
            measuredAtTo: measuredAtTo,
            targetLineValue: targetLineValue
        };
        webtop.setLocalStorageItem('ciiPage',JSON.stringify(data));
        let {partId} = this.props.params;
        this.handleQueryCiiData(partId);
    }

    handleQueryCiiData(modelId) {
        if (this.state.isLoading) {return false;}
        const {lang}=this.props;
        if (!this.state.measuredAtFrom || !this.state.measuredAtTo) {
            message.error(lang.inputTimeFirst);
            return;
        }
        this.setState({isLoading : true});
        let options = this._handleQuery(modelId);
        ciiApi.getCiiReport(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    ciiStatistics: body.statistics,
                    isLoading : false
                });
            }
        });
    }

    _handleQuery(modelId) {
        let options = {statisticPeriodType: this.state.period, modelId: modelId};
        if (this.state.measuredAtFrom) {
            options.timeFrom = this.state.measuredAtFrom;
        }

        if (this.state.measuredAtTo) {
            options.timeTo = this.state.measuredAtTo;
        }
        return options;
    }
    formatTime(time,symbol){
        if(time && time.constructor === Date) {
            let year = time.getFullYear();
            let month = time.getMonth() + 1 >= 10 ? time.getMonth() + 1 : '0' + (time.getMonth() + 1);
            let day = time.getDate() >= 10 ? time.getDate() : '0' + time.getDate();
            let hour = time.getHours() >= 10 ? time.getHours() : '0' + time.getHours();
            let minute = time.getMinutes() >= 10 ? time.getMinutes() : '0' + time.getMinutes();
            let second = time.getSeconds() >= 10 ? time.getSeconds() : '0' + time.getSeconds();
            if(symbol){
                return year + symbol + month + symbol + day + ' ' + hour + ':' + minute + ':' + second;
            }
            return year + '/' + month + '/' + day + ' ' + hour + ':' + minute + ':' + second;
        }
        return time;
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
        'dimensions',
        'userSettings',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'getModelDetailRequest',
    ]
});
