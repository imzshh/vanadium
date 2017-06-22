/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import CiiChart from '../components/CiiChart';
import * as ciiApi from  '../apis/ciiApi';
import * as typeUtility from '../utilities/typeUtility';
import ParetoChart from '../components/ParetoChart';
import moment from "moment";

import {
    Form,
    Card,
    DatePicker,
    Button,
    InputNumber,
    Radio,
    Modal,
    message
} from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const FormItem = Form.Item;

function getUserSettingValue(userSettings, settingName, defaultValue) {
    if(!userSettings){
        return null;
    }
    const setting = userSettings[settingName];
    if (!setting) {
        return defaultValue;
    }

    const value = setting.value;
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
            paretoItems: null,
            displayLine: null,
            targetLineValue: 3,
            isLoading : false
        };
    }

    render() {
        const {lang, appState,displayLine,params} = this.props;
        const userSettings = appState.userSettings;
        const {measuredAtFrom,measuredAtTo,targetLineValue,ciiStatistics,period,isLoading,paretoItems} = this.state;
        let paretoSetting = {
            sigmaLine: getUserSettingValue(userSettings, "sigmaLine", 0.2),
            sixSigmaLine: getUserSettingValue(userSettings, "sixSigmaLine", 1.33),
            cpLine: getUserSettingValue(userSettings, "cpLine", 3),
            cpkLine: getUserSettingValue(userSettings, "cpkLine", 3),
            displayLine: getUserSettingValue(userSettings, "displayLine", 5),
            specLine: getUserSettingValue(userSettings, "specLine", 0),
            statisticType: "SixSigma",
            orderByDesc: "true",
            targetLineValue: targetLineValue,
            isShowCii: true
        };
        if(displayLine){
            paretoSetting = {
                displayLine: displayLine,
                targetLineValue: targetLineValue,
                isShowCii: true
            };
        }
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 15}
        };
        const ciiCardTitleHtml = <div>
            {lang.targetLine}:
            <InputNumber min={0} max={100} value={targetLineValue}
                         onChange={this.onTargetLineValueChanged.bind(this)} step={0.01}/>
        </div>;
        let partId = params["partId"] ? params["partId"] : 0;
        const exportUrl =`/export/CiiExport?PartId=${partId}&Period=${period}&TargetLine=${targetLineValue}&MeasuredAtFrom=${measuredAtFrom}&MeasuredAtTo=${measuredAtTo}`;
        const ciiCardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        const chartStyle = {
            height: 'calc((100vh - 310px)/2)',
            minHeight: 200
        };
        const dateFormat = 'YYYY/MM/DD HH:mm:ss';
        return <div>
            <div className='v-left-form'>
                <Card title={lang.reportType}>
                    <div className='v-form-center'>
                        <RadioGroup value={period} onChange={this.handleRadioChanged.bind(this)}>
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
                            <DatePicker showTime format={dateFormat}
                                        onChange={this.handleTimeFromChanged.bind(this)}
                                        value={measuredAtFrom ? moment(measuredAtFrom,dateFormat) : null}/>
                        </FormItem>
                        <FormItem label={lang.endTime} {...formItemLayout}>
                            <DatePicker showTime format={dateFormat}
                                        onChange={this.handleTimeToChanged.bind(this)}
                                        value={measuredAtTo ? moment(measuredAtTo,dateFormat) : null}/>
                        </FormItem>
                    </Form>
                </Card>
                <div className='v-btn'>
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} onClick={this.handleQueryCii.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
            </div>
            <div className='v-right-chart'>
                <Card title={ciiCardTitleHtml} extra={ciiCardButtonHtml}>
                    <CiiChart chartData={ciiStatistics} animation={false} style={chartStyle}
                              chartSet={{targetLineValue: targetLineValue}}
                              getClickedStatisticBeginTime={this.getClickedStatisticBeginTime.bind(this)}/>
                </Card>
                <Card title={lang.paretoChart} style={{marginTop: '8px'}}>
                    <ParetoChart chartData={paretoItems} style={chartStyle} chartSet={paretoSetting}/>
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

    componentDidUpdate(nextProps,nextState){
        const {partId} = this.props.params;
        if(nextProps.params.partId != partId){
            this.handleQueryCiiData(partId);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getClickedStatisticBeginTime(data) {
        let {partId} = this.props.params;
        let options = {
            modelId: partId,
            statisticPeriodType: this.state.period,
            beginTime: data.name
        };
        ciiApi.getCiiItemDetail(options).then(({response, body}) => {
            let len = (body.paretoItems).length;
            if(this.isMountedFlag){
                this.setState({
                    paretoItems: body.paretoItems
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
            measuredAtFrom: dateStr
        });
    }

    handleTimeToChanged(value,dateStr) {
        this.setState({
            measuredAtTo: dateStr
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
        if(!options.timeFrom || !options.timeTo){
            return;
        }
        ciiApi.getCiiReport(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    ciiStatistics: body.statistics,
                    paretoItems: null,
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
}

export default reduxUtility.connectComponent({
    component: CIIPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'lang',
        'models',
        'features',
        'dimensions'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'getModelDetailRequest',
    ]
});
