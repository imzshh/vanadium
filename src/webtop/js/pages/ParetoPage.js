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
            data: {
                chartType: 'Average',
                orderByDesc: true
            },
            paretoData: null
        };
    }

    render() {
        const {lang, userSettings} = this.props;
        const {sampleFormData, data} = this.state;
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
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <StatisticTypeSettingCard data={data} onChange={this.getStatisticTypeValue.bind(this)}></StatisticTypeSettingCard>
                    <SortTypeSettingCard data={data} onChange={this.getSortTypeValue.bind(this)}></SortTypeSettingCard>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.handleQueryParetoData.bind(this)}>{lang.query}</Button>
                        <Button onClick={this.handleShowModal.bind(this)}>{lang.set}</Button>
                        <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card>
                        <ParetoChart paretoData={this.state.paretoData} chartType={data.chartType}
                                     paretoSetting={paretoSetting} lang={lang}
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
                data: data
            });
        }
    }

    componentDidMount(){
        this.handleQueryParetoData();
    }

    componentDidUpdate(nextProps,nextStates) {
        let isUpdate = nextProps.userSettings != this.props.userSettings ||
            nextProps.params.partId != this.props.params.partId;
        if(isUpdate){
            this.handleQueryParetoData();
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
        let options = this._handleQueryOption();
        ExportAction('paretoReport', options);
    }

    getStatisticTypeValue(e) {
        let data = this.state.data;
        data.chartType = e.target.value;
        this.setState({
            data: data
        });
        webtop.setLocalStorageItem('paretoPage',JSON.stringify(data));
    }

    getSortTypeValue(e) {
        let data = this.state.data;
        data.orderByDesc = e.target.value;
        this.setState({
            data: data
        });
        webtop.setLocalStorageItem('paretoPage',JSON.stringify(data));
    }

    handleQueryParetoData() {
        let options = this._handleQueryOption();
        ParetoApi.getParetoData(options).then(({response, body}) => {
            this.setState({
                paretoData: {
                    paretoChartData: body.paretoChartData,
                    totalCount: body.totalCount
                }
            });
        });
    }

    _handleQueryOption() {
        const {partId} = this.props.params;
        const {userSettings} = this.props;
        if(!partId || isNaN(parseInt(partId))){
            return;
        }
        const {sampleFormData,data} = this.state;
        if(!sampleFormData || !data){
            return;
        }
        let options = {
            measuredAtFrom: sampleFormData.timeFrom,
            measuredAtTo: sampleFormData.timeTo,
            codes: sampleFormData.codes,
            limit: sampleFormData.limit,
            orderByDesc: data.orderByDesc,
            calcModel: data.chartType,
            modelId: partId
        };

        let paretoSetting = {
            sigmaLine: getUserSettingValue(userSettings, "sigmaLine", 0.2),
            sixSigmaLine: getUserSettingValue(userSettings, "sixSigmaLine", 1.33),
            cpLine: getUserSettingValue(userSettings, "cpLine", 3),
            cpkLine: getUserSettingValue(userSettings, "cpkLine", 3),
            displayline: getUserSettingValue(userSettings, "displayline", 5),
            specline: getUserSettingValue(userSettings, "specline", 0),
        };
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
