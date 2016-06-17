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
        return <div>
            <Row>
                <Col span="6">
                    <RadioGroup defaultValue={this.state.period} value={this.state.period}
                                onChange={this.handleRadioChanged.bind(this)}>
                        <Radio key="a" value={1}>{lang.hourly}</Radio>
                        <Radio key="b" value={2}>{lang.daily}</Radio>
                        <Radio key="c" value={3}>{lang.weekly}</Radio>
                        <Radio key="d" value={4}>{lang.monthly}</Radio>
                    </RadioGroup>
                </Col>
                <Col span="6">
                    <DatePicker showTime format='yyyy/MM/dd HH:mm:ss' style={{ width: 150 }} size="small"
                                onChange={this.handleTimeFromChanged.bind(this)}
                                defaultValue={this.state.measuredAtFrom}/>
                    <DatePicker showTime format='yyyy/MM/dd HH:mm:ss' style={{ width: 150 }} size="small"
                                onChange={this.handleTimeToChanged.bind(this)}
                                defaultValue={this.state.measuredAtTo}/></Col>

                <Col span="6"> </Col>
                <Col span="6">
                    <Button type="primary" onClick={this.handleQueryCii.bind(this)}>{lang.query}</Button>
                    <Button type="primary" onClick={this.showModal.bind(this)}>{lang.targetLine}</Button>
                    <Button type="primary" onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                </Col>
            </Row>
            <Row>
                <Col span="24">
                    <ParetoChart paretoData={this.state.paretoData} chartType="SixSigma" paretoSetting={paretoSetting}
                                 orderByDesc="true"></ParetoChart>
                </Col>
            </Row>
            <Row>
                <Col span="24">
                    <CiiChart ciiData={this.state.ciiData} lang={lang}
                              targetLineValue={this.state.targetLineValue}
                              getClickedStatisticBeginTime={this.getClickedStatisticBeginTime.bind(this)}></CiiChart>
                </Col>
            </Row>
            <Modal title={lang.targetLine} visible={this.state.targetLineVisible}
                   onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                <InputNumber min={0} max={100} defaultValue={this.state.targetLineValue}
                             onChange={this.onTargetLineValueChanged.bind(this)}/>
            </Modal>
        </div>
    }

    getClickedStatisticBeginTime(beginTime) {
        //const {partCatalogCurrentNode, featureCurrentNode} = this.props.appState;
        //if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
        //    return;
        //}
        //const {models, regions} = this.props;
        //let modelId, regionId = null;
        //if (partCatalogCurrentNode.type === 'part') {
        //    modelId = partCatalogCurrentNode.id;
        //} else if (partCatalogCurrentNode.type == 'region') {
        //    regionId = partCatalogCurrentNode.id;
        //    const region = regions.getById(regionId);
        //    modelId = region.get('modelId');
        //}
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
        //const {partCatalogCurrentNode, featureCurrentNode} = this.props.appState;
        //if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
        //    return;
        //}
        //const {models, regions} = this.props;
        //let modelId, regionId = null;
        //if (partCatalogCurrentNode.type === 'part') {
        //    modelId = partCatalogCurrentNode.id;
        //} else if (partCatalogCurrentNode.type == 'region') {
        //    regionId = partCatalogCurrentNode.id;
        //    const region = regions.getById(regionId);
        //    modelId = region.get('modelId');
        //}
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
        //const {partCatalogCurrentNode, featureCurrentNode} = this.props.appState;
        //if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
        //    return;
        //}
        //const {models, regions} = this.props;
        //let modelId, regionId = null;
        //if (partCatalogCurrentNode.type === 'part') {
        //    modelId = partCatalogCurrentNode.id;
        //} else if (partCatalogCurrentNode.type == 'region') {
        //    regionId = partCatalogCurrentNode.id;
        //    const region = regions.getById(regionId);
        //    modelId = region.get('modelId');
        //}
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
        //const {partCatalogCurrentNode, featureCurrentNode} = nextProps.appState;
        //if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
        //    return;
        //}
        //const {models, regions} = nextProps;
        //let modelId, regionId = null;
        //if (partCatalogCurrentNode.type === 'part') {
        //    modelId = partCatalogCurrentNode.id;
        //} else if (partCatalogCurrentNode.type == 'region') {
        //    regionId = partCatalogCurrentNode.id;
        //    const region = regions.getById(regionId);
        //    modelId = region.get('modelId');
        //}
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
