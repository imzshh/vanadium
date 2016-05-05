/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import ParetoChart from '../components/ParetoChart';
import  QueryForm from  '../components/SampleQueryForm';
import * as userSettingApi from '../apis/userSettingApi';
import * as typeUtility from '../utilities/typeUtility';
import ParetoSettingModal from '../components/ParetoSettingModal';
import ExportAction from '../actions/exportActions';
import * as ParetoApi from '../apis/paretoApi';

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

const Panel = Collapse.Panel;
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
    render() {
        const {lang, userSettings} = this.props;
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px',
        };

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
                    <Collapse defaultActiveKey={['1','2','3','4']}>
                        <Panel header={lang.showFormatter} key='1'>
                            <QueryForm lang={lang} handleDataQuery={this.handleQuery.bind(this)}></QueryForm>
                        </Panel>
                        <Panel header={lang.statisticType} key='2'>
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
                        </Panel>
                        <Panel header={lang.sortType} key='3'>
                            <RadioGroup value={this.state.orderByDesc} onChange={this.handleOrderChanged.bind(this)}>
                                <Radio key="asc" value={true}>{lang.asc}</Radio>
                                <Radio key="desc" value={false}>{lang.desc}</Radio>
                            </RadioGroup>
                        </Panel>
                        <Panel header={lang.others} key='4'>
                            <Button type="primary" style={{ width: 150 }}
                                    onClick={this.handleShowModal.bind(this)}>{lang.set}</Button>
                            <Button type="primary" style={{ width: 150 }}
                                    onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                        </Panel>
                    </Collapse>
                </Col>
                <Col span="18">
                    <ParetoChart paretoData={this.state.paretoData} chartType={this.state.chartType}
                                 paretoSetting={paretoSetting} lang={lang}
                                 orderByDesc={this.state.orderByDesc}></ParetoChart>
                </Col>
            </Row>
            <ParetoSettingModal paretoSettingModalVisible={this.state.visible}
                                paretoSetting={paretoSetting} lang={lang}
                                handleShowModal={this.handleShowModal.bind(this)}></ParetoSettingModal>
        </div>
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.appState != this.props.appState) {
            this.handleQueryParetoData(nextProps);
        }
    }

    handleShowModal() {
        if (this.state.visible == false) {
            this.setState({
                visible: true
            });
        } else {
            this.setState({
                visible: false
            });
        }
    }

    handleExportPdf() {
        const {partCatalogCurrentNode} = this.props.appState;
        const {regions, appState, userSettings, lang} =this.props;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            message.error(lang.selectLeftNode);
            return;
        }
        let options = this._handleQueryOption(regions, appState, userSettings, partCatalogCurrentNode);
        ExportAction('paretoReport', options);
    }

    handleChartTypeChanged(e) {
        this.setState({chartType: e.target.value}, () => {
            this.handleQueryParetoData(this.props);
        });
    }

    handleOrderChanged(e) {
        this.setState({orderByDesc: e.target.value}, () => {
            this.handleQueryParetoData(this.props);
        });
    }

    handleQuery(measuredAtFrom, measuredAtTo, limit, codes) {
        this.setState({
            measuredAtFrom: measuredAtFrom,
            measuredAtTo: measuredAtTo,
            limit: limit,
            codes: codes,
        }, () => {
            this.handleQueryParetoData(this.props);
        });
    }

    constructor() {
        super();
        this.state = {
            chartType: 'Average',
            visible: false,
            orderByDesc: true,
            measuredAtFrom: null,
            measuredAtTo: null,
            limit: 50,
            codes: '',
            paretoData: null,
        };
    }

    handleQueryParetoData(props) {
        const {partCatalogCurrentNode} = props.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }

        const {regions, appState, userSettings} = props;
        let options = this._handleQueryOption(regions, appState, userSettings, partCatalogCurrentNode);
        let paretoData = ParetoApi.getParetoData(options).then(({response, body}) => {
            this.setState({paretoData: {paretoChartData: body.paretoChartData, totalCount: body.totalCount}});
        });
    }

    _handleQueryOption(regions, appState, userSettings, partCatalogCurrentNode) {
        let options = {
            limit: this.state.limit,
            orderByDesc: this.state.orderByDesc,
            calcModel: this.state.chartType
        };
        if (this.state.measuredAtFrom) {
            options.measuredAtFrom = this.state.measuredAtFrom.toDateString();
        }

        if (this.state.measuredAtTo) {
            options.measuredAtTo = this.state.measuredAtTo.toDateString();
        }

        if (partCatalogCurrentNode.type == 'part') {
            options.modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            options.regionId = partCatalogCurrentNode.id;
            let region = regions.getById(options.regionId);
            options.modelId = region.get('modelId');
        }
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


ParetoPage.contextTypes = {
    history: PropTypes.object.isRequired
};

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
