/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import ParetoChart from '../components/ParetoChart';
import  SamplesSettingModal from  '../components/SamplesSettingModal';
import * as userSettingApi from '../apis/userSettingApi';
import * as typeUtility from '../utilities/typeUtility';
import ParetoSettingModal from '../components/ParetoSettingModal';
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
            chartType: 'Average',
            visible: false,
            orderByDesc: true,
            sampleFormData: null,
            paretoData: null,
            sampleVisible: false
        };
    }

    render() {
        const {lang, userSettings} = this.props;
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px'
        };
        console.log('userSettings',userSettings);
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
                    <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} visible={this.state.sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
                    </Card>
                    <Card title={lang.statisticType}>
                        <RadioGroup value={this.state.chartType} onChange={this.handleChartTypeChanged.bind(this)}>
                            <Radio style={radioStyle} key="average" value='Average'>{lang.average}</Radio>
                            <Radio style={radioStyle} key="range" value='Range'>{lang.range}</Radio>
                            <Radio style={radioStyle} key="sigma" value='Sigma'>{lang.sigma}</Radio>
                            <Radio style={radioStyle} key="6sigma" value='SixSigma'>{lang.sixSigma}</Radio>
                            <Radio style={radioStyle} key="cp" value='CP'>{lang.cpValue}</Radio>
                            <Radio style={radioStyle} key="pp" value='PP'>{lang.ppValue}</Radio>
                            <Radio style={radioStyle} key="cpk" value='CPK'>{lang.cpkValue}</Radio>
                            <Radio style={radioStyle} key="ppk" value='PPK'>{lang.ppkValue}</Radio>
                            <Radio style={radioStyle} key="spec" value='SPEC'>{lang.percentageOfPass}</Radio>
                        </RadioGroup>
                    </Card>
                    <Card title={lang.sortType}>
                        <RadioGroup value={this.state.orderByDesc} onChange={this.handleOrderChanged.bind(this)}>
                            <Radio key="asc" value={true}>{lang.asc}</Radio>
                            <Radio key="desc" value={false}>{lang.desc}</Radio>
                        </RadioGroup>
                    </Card>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.handleShowModal.bind(this)}>{lang.set}</Button>
                        <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card>
                        <ParetoChart paretoData={this.state.paretoData} chartType={this.state.chartType}
                                     paretoSetting={paretoSetting} lang={lang}
                                     orderByDesc={this.state.orderByDesc}></ParetoChart>
                    </Card>
                </div>
            <ParetoSettingModal paretoSettingModalVisible={this.state.visible}
                                paretoSetting={paretoSetting} lang={lang}
                                handleShowModal={this.handleShowModal.bind(this)}></ParetoSettingModal>
        </div>
    }

    componentDidUpdate(nextProps,nextStates) {
        let isUpdate = nextStates.sampleFormData != this.state.sampleFormData ||
            nextStates.chartType != this.state.chartType ||
            nextStates.orderByDesc != this.state.orderByDesc ||
            nextProps.userSettings != this.props.userSettings ||
            nextProps.params.partId != this.props.params.partId;
        if(isUpdate){
            this.handleQueryParetoData();
        }
    }

    handleShowModal() {
        this.setState({
            visible: !this.state.visible
        });
    }

    handleDisplaySampleModal(visible){
        this.setState({
            sampleVisible: visible
        });
    }

    handleClick(){
        this.setState({
            sampleVisible: true
        });
    }

    getFormData(values){
        this.setState({
            sampleFormData: values
        });
    }

    handleExportPdf() {
        let options = this._handleQueryOption();
        ExportAction('paretoReport', options);
    }

    handleChartTypeChanged(e) {
        this.setState({
            chartType: e.target.value
        });
    }

    handleOrderChanged(e) {
        this.setState({
            orderByDesc: e.target.value
        });
    }

    handleQueryParetoData() {
        let options = this._handleQueryOption();
        ParetoApi.getParetoData(options).then(({response, body}) => {
            console.log('body',body);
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
        const {sampleFormData,orderByDesc,chartType} = this.state;
        if(!sampleFormData){
            return;
        }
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
