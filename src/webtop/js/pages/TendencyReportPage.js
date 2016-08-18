import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts'
import * as reduxUtility from '../utilities/reduxUtility';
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
    Select
} from 'antd';
import TendencyMetricChart from '../components/TendencyMetricsChart';
import TendencyMetricGrid from '../components/TendencyMetricsGrid';

const RadioGroup = Radio.Group;
const Option = Select.Option;

class TendencyReportPage extends Component {
    render() {
        const {currentUser, tendencyMetrics, lang} = this.props;
        let children = [], statistics = [];
        if(tendencyMetrics.dimensions){
            statistics = this.trimStatisticsData(tendencyMetrics.dimensions);
        }
        return (
            <div >
                <Row>
                    <Col span="24">
                        <Row><Col><br/></Col></Row>
                        <Row>
                            <Col span="2">&nbsp;</Col>
                            <Col span="8">
                                {lang.chartType}:
                                <RadioGroup value={this.state.chartType}
                                            onChange={this.handleChartTypeChanged.bind(this)}>
                                    <Radio key="line" value='line'>{lang.line}</Radio>
                                    <Radio key="bar" value='bar'>{lang.bar}</Radio>
                                </RadioGroup>
                            </Col>
                            <Col span="8">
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
                        </Row>
                        <Row>
                            <Col>
                                <TendencyMetricChart
                                    metricSet={tendencyMetrics} chartType={this.state.chartType} valueType={this.state.valueType}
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

    trimStatisticsData(dimensions){
        let statistics = [];
        if(dimensions){
            dimensions.forEach(dimension => {
                let statistic = dimension.statistic,key;
                let obj = {
                    key: dimension.id,
                    name: dimension.name
                };
                for(key in statistic){
                    let value = (statistic[''+ key]).toFixed(2);
                    if(key == 'percentageInSpec'){
                        value = value + '%';
                    }else if(key == 'amount'){
                        value = statistic[''+ key];
                    }
                    obj[''+ key] = value;
                }
                statistics.push(obj);
            });
        }
        return statistics;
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

    componentWillMount() {
        const {location} = this.props;
        var options = {
            dimensionId: location.query.dimensionId,
            limit: location.query.limit,
            codes: location.query.codes,
        };
        if (location.query.timeFrom && location.query.timeTo) {
            options.timeFrom = location.query.timeFrom.toDateString();
            options.timeTo = location.query.timeTo.toDateString();
        }
        this.props.listTendencyMetricsReqeuest(options);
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
}

export default reduxUtility.connectComponent({
    component: TendencyReportPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'regionFeatures',
        'lang',
        'tendencyMetrics',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listGroupsRequest',
        'listRegionFeaturesRequest',
        'listTendencyMetricsReqeuest',
    ]
});
