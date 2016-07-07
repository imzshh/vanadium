/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import * as typeUtility from '../utilities/typeUtility';
import ParetoChart from '../components/ParetoChart';
import ParetoSettingModal from '../components/ParetoSettingModal';
import  SamplesSettingCard from  '../components/SamplesSettingCard';
import  SortTypeSettingCard from  '../components/SortTypeSettingCard';
import  StatisticTypeSettingCard from  '../components/StatisticTypeSettingCard';
import ExportAction from '../actions/exportActions';
import * as ParetoApi from '../apis/paretoApi';

import {
    Row,
    Col,
    Card,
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

class ParetoPage extends Component {

    constructor() {
        super();
        this.state = {
            visible: false,
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            chartType: 'Average',
            orderByDesc: true,
            paretoData: null
        };
    }

    render() {
        const {lang, userSettings} = this.props;
        const {sampleFormData, chartType,orderByDesc} = this.state;
        let data = {
            chartType: chartType,
            orderByDesc: orderByDesc
        };
        let paretoSetting = {
            avgLine: getUserSettingValue(userSettings, "avgLine", 1),
            rangeLine: getUserSettingValue(userSettings, "rangeLine", 2),
            sigmaLine: getUserSettingValue(userSettings, "sigmaLine", 0.2),
            sixSigmaLine: getUserSettingValue(userSettings, "sixSigmaLine", 1.33),
            cpLine: getUserSettingValue(userSettings, "cpLine", 3),
            cpkLine: getUserSettingValue(userSettings, "cpkLine", 3),
            displayline: getUserSettingValue(userSettings, "displayline", 5),
            specline: getUserSettingValue(userSettings, "specline", 0),
        };

        return <div className='v-chart-container'>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <StatisticTypeSettingCard data={data} onChange={this.getStatisticTypeValue.bind(this)}></StatisticTypeSettingCard>
                    <SortTypeSettingCard data={data} onChange={this.getSortTypeValue.bind(this)}></SortTypeSettingCard>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.handleQueryParetoData.bind(this)}>{lang.query}</Button>
                        <Button onClick={this.handleShowModal.bind(this)}>{lang.set}</Button>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-export-btn'>
                        <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <Card title={lang.paretoChart}>
                        <ParetoChart paretoData={this.state.paretoData} chartType={data.chartType}
                                     paretoSetting={paretoSetting} lang={lang} animation={false}
                                     orderByDesc={data.orderByDesc}></ParetoChart>
                    </Card>
                </div>
            <ParetoSettingModal paretoSettingModalVisible={this.state.visible}
                                paretoSetting={paretoSetting} lang={lang}
                                handleShowModal={this.handleShowModal.bind(this)}></ParetoSettingModal>
        </div>
    }

    componentWillMount(){
        let sampleFormData = webtop.getLocalStorageItem('sampleSetting');
        let data = webtop.getLocalStorageItem('paretoPage');
        if(sampleFormData){
            sampleFormData = webtop.jsonParse(sampleFormData);
            this.setState({
                sampleFormData: sampleFormData
            });
        }
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                chartType: data.chartType,
                orderByDesc: data.orderByDesc
            });
        }
    }

    componentDidMount(){
        let options = this.setRequestAgrs(this.props,this.state);
        if(options){
            this.getParetoData(options);
        }
    }

    componentWillUpdate(nextProps,nextStates) {
        let isUpdate = nextProps.userSettings != this.props.userSettings ||
                nextProps.params.partId != this.props.params.partId ||
                nextStates.chartType != this.state.chartType ||
                nextStates.orderByDesc != this.state.orderByDesc;
        if(isUpdate){
            let options = this.setRequestAgrs(nextProps,nextStates);
            if(options){
                this.getParetoData(options);
            }
        }
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleShowModal() {
        this.setState({
            visible: !this.state.visible
        });
    }

    handleExportPdf() {
        let options = this.setRequestAgrs(this.props,this.state);
        if(options){
            ExportAction('paretoReport', options);
        }
    }

    getStatisticTypeValue(e) {
        const {orderByDesc} = this.state;
        this.setState({
            chartType: e.target.value
        });
        let data = {
            chartType: e.target.value,
            orderByDesc: orderByDesc
        };
        webtop.setLocalStorageItem('paretoPage',JSON.stringify(data));
    }

    getSortTypeValue(e) {
        const {chartType} = this.state;
        this.setState({
            orderByDesc: e.target.value
        });
        let data = {
            chartType: chartType,
            orderByDesc: e.target.value
        };
        webtop.setLocalStorageItem('paretoPage',JSON.stringify(data));
    }

    handleQueryParetoData() {
        let options = this.setRequestAgrs(this.props,this.state);
        if(options){
            this.getParetoData(options);
        }
    }

    getParetoData(options){
        ParetoApi.getParetoData(options).then(({response, body}) => {
            this.setState({
                paretoData: {
                    paretoChartData: body.paretoChartData,
                    totalCount: body.totalCount
                }
            });
        });
    }

    setRequestAgrs(nowProps,nowState) {
        const {partId} = nowProps.params;
        const {userSettings,lang} = nowProps;
        if(!partId || isNaN(parseInt(partId))){
            message.error(lang.noSelectedpart);
            return;
        }
        const {sampleFormData} = this.state;
        const {chartType,orderByDesc} = nowState;
        let options = {
            measuredAtFrom: sampleFormData.timeFrom,
            measuredAtTo: sampleFormData.timeTo,
            codes: sampleFormData.codes,
            limit: sampleFormData.limit,
            orderByDesc: orderByDesc,
            calcModel: chartType,
            modelId: partId
        };

        let paretoSetting = {
            avgLine: getUserSettingValue(userSettings, "avgLine", 1),
            rangeLine: getUserSettingValue(userSettings, "rangeLine", 2),
            sigmaLine: getUserSettingValue(userSettings, "sigmaLine", 0.2),
            sixSigmaLine: getUserSettingValue(userSettings, "sixSigmaLine", 1.33),
            cpLine: getUserSettingValue(userSettings, "cpLine", 3),
            cpkLine: getUserSettingValue(userSettings, "cpkLine", 3),
            displayline: getUserSettingValue(userSettings, "displayline", 5),
            specline: getUserSettingValue(userSettings, "specline", 0),
        };
        options.avgLine = paretoSetting.avgLine;
        options.rangeLine = paretoSetting.rangeLine;
        options.sigmaLine = paretoSetting.sigmaLine;
        options.sixSigmaLine = paretoSetting.sixSigmaLine;
        options.cpLine = paretoSetting.cpLine;
        options.cpkLine = paretoSetting.cpkLine;
        options.displayline = paretoSetting.displayline;
        options.specline = paretoSetting.specline;
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: ParetoPage,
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
        'listUserSettingRequest',
    ]
});
