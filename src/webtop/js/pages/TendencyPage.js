import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts'
import * as reduxUtility from '../utilities/reduxUtility';
import {Router, Route, IndexRoute, Link, IndexLink, browserHistory} from 'react-router'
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
    Modal,
    Select, message
} from 'antd';
import TendencyMetricChart from '../components/TendencyMetricsChart';
import TendencyMetricGrid from '../components/TendencyMetricsGrid';
import FeatureTree from  '../components/FeatureTree';
import ExportAction from '../actions/exportActions';

const Panel = Collapse.Panel;
const RangePicker = DatePicker.RangePicker;
const RadioGroup = Radio.Group;
const Option = Select.Option;

class TendencyPage extends Component {
    render() {
        const {regionFeatures, appState, groups, tendencyMetrics, codes, lang, models, regions} = this.props;
        let metrics = [], statistics = [];
        if (tendencyMetrics && tendencyMetrics.length) {
            metrics = tendencyMetrics[0];
            statistics = tendencyMetrics[1];
        }

        let featuresOfModel;
        let regionsOfModel;

        const {partCatalogCurrentNode} = appState;
        if (partCatalogCurrentNode) {
            let modelId;
            if (partCatalogCurrentNode.type === 'part') {
                modelId = partCatalogCurrentNode.id;
            } else if (partCatalogCurrentNode.type === 'region') {
                let region = regions.getById(partCatalogCurrentNode.id);
                if (region) {
                    modelId = region.get('modelId');
                }
            }

            let model = models.getById(modelId);
            if (model) {
                featuresOfModel = model.get('features');
                regionsOfModel = model.get('regions');
            }
        }


        return (
            <div >
                <Row>
                    <Col span="6">
                        <Collapse defaultActiveKey={['1','2']}>
                            <Panel header={lang.samplesSelect} key='1'>
                                <Row>
                                    <Col span="6">
                                        {lang.timeSelect}</Col>
                                    <Col span="6"><RangePicker showTime format='yyyy/MM/dd HH:mm:ss'
                                                               size="small"
                                                               style={{ width: 150 }}
                                                               defaultValue={[this.state.timeFrom,this.state.timeTo]}
                                                               onChange={this.handleDateChanged.bind(this)}/>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span="6">
                                        {lang.code}</Col>
                                    <Col><Input style={{ width: 150 }}
                                                 size="small"
                                                 onChange={this.handleCodesChanged.bind(this)} />
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span="6">
                                        {lang.samplesLast}</Col>
                                    <Col><InputNumber min={1} max={100}
                                                      defaultValue={50}
                                                      value={this.state.limit}
                                                      size="small"
                                                      onChange={this.handleNumChanged.bind(this)}/>{lang.samplesEnd}
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span="6" offset="6">
                                        <br/>
                                        <Button type="primary" style={{ width: 150 }}
                                                onClick={this.handleDataQuery.bind(this)}>{lang.query}</Button>
                                    </Col>
                                </Row>
                            </Panel>
                            <Panel header={lang.pointSelect} key='2'>
                                <FeatureTree lang={lang}
                                             regionFeatures={regionFeatures}
                                             regions={regionsOfModel}
                                             features={featuresOfModel}
                                             onCurrentNodeChanged={this.handleFeatureSelect.bind(this)}></FeatureTree>
                            </Panel>
                        </Collapse>
                    </Col>
                    <Col span="18">
                        <Row><Col><br/></Col></Row>
                        <Row>
                            <Col span="2">&nbsp;</Col>
                            <Col span="6">
                                {lang.chartType}:
                                <RadioGroup value={this.state.chartType}
                                            onChange={this.handleChartTypeChanged.bind(this)}>
                                    <Radio key="line" value='line'>{lang.line}</Radio>
                                    <Radio key="bar" value='bar'>{lang.bar}</Radio>
                                </RadioGroup>
                            </Col>
                            <Col span="6">
                                {lang.showValue}:
                                <RadioGroup value={this.state.valueType}
                                            onChange={this.handleValueTypeChanged.bind(this)}>
                                    <Radio key="a" value='deviation'>{lang.deviation}</Radio>
                                    <Radio key="b" value='measured'>{lang.measured}</Radio>
                                </RadioGroup>
                            </Col>
                            <Col span="6">
                                {lang.others}:
                                <label>
                                    <Checkbox defaultChecked={this.state.isShowNullValue}
                                              onChange={this.handleShowNullValueChanged.bind(this)}/> {lang.isShowNullValue}
                                </label>
                            </Col>
                            <Col span="4">
                                <Button type="primary" onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <TendencyMetricChart
                                    metrics={metrics} chartType={this.state.chartType} valueType={this.state.valueType}
                                    lang={lang}
                                    isShowNullValue={this.state.isShowNullValue}></TendencyMetricChart>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <TendencyMetricGrid
                                    statistics={statistics} valueType={this.state.valueType}
                                    lang={lang}></TendencyMetricGrid>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </div>
        )
    }

    handleDataQuery() {
        const appState = this.props.appState;
        if (!appState.featureCurrentNode) {
            message.error('请先选择测点!');
            return;
        }
        let options = this._handleQuery(appState);
        if (!options || !options.dimensionId) {
            return;
        }
        this.props.listTendencyMetricsReqeuest(options);
    }

    _handleQuery(appState) {
        let node = appState.featureCurrentNode.toString();
        if (node && node.split('_').length > 0 && (node.split('_')[0] == 'dimension')) {
            let options = this._handleQueryOption(node);
            return options;
        }
    }

    _handleQueryOption(node) {
        let type = node.split('_')[0];
        let id = node.split('_')[1];
        let options = {
            dimensionId: id,
            limit: this.state.limit,
            codes: this.state.codes,
        };
        if (this.state.timeFrom && this.state.timeTo) {
            options.timeFrom = this.state.timeFrom.toDateString();
            options.timeTo = this.state.timeTo.toDateString();
        }
        return options;
    }

    handleNumChanged(limit) {
        this.setState({limit: limit});
    }

    handleDateChanged([_timeFrom,timeTo]) {
        this.setState({timeFrom: _timeFrom});
        this.setState({timeTo: timeTo});
    }

    handleChartTypeChanged(e) {
        this.setState({chartType: e.target.value});
    }

    handleValueTypeChanged(e) {
        this.setState({valueType: e.target.value});
    }

    handleShowNullValueChanged(e) {
        this.setState({isShowNullValue: e.target.checked});
    }

    handleCodesChanged(value) {
        this.setState({codes: value});
    }

    constructor() {
        super();
        this.state = {
            timeFrom: null,
            timeTo: null,
            limit: 50,
            chartType: 'line',
            isShowNullValue: false,
            valueType: 'deviation',
            isShowCodeModal: false,
            codes: '',
        };
    }

    handleFeatureSelect(key) {
        this.props.changeAppState({featureCurrentNode: key});
    }

    handleExportPdf() {
        const appState = this.props.appState;
        if (!appState.featureCurrentNode) {
            message.error('请先选择测点!');
            return;
        }
        let options = this._handleQuery(appState);
        ExportAction('tendencyReport', options);
    }

    componentWillReceiveProps(nextProps) {
        const {partCatalogCurrentNode} = nextProps.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }

        const {models} = nextProps;
        let modelId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            const regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }

        const model = models.getById(modelId);
        const features = model.get('features');
        if (!features) {
            this.props.getModelDetailRequest({modelId});
        }

        return;

        if (newAppState.featureCurrentNode && newAppState.featureCurrentNode != oldAppState.featureCurrentNode) {
            let options = this._handleQuery(newAppState);
            this.props.listTendencyMetricsReqeuest(options);
        }
    }
}

TendencyPage.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: TendencyPage,
    stateProps: [
        'appState',
        'groups',
        'regionFeatures',
        'lang',
        'tendencyMetrics',
        'models',
        'features',
        'regions',
    ],
    actionProps: [
        'changeAppState',
        'getModelDetailRequest',
        'listGroupsRequest',
        'listRegionFeaturesRequest',
        'listTendencyMetricsReqeuest',
    ]
});
