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
import TendencyMetricChart from '../components/tendencyMetricsChart';
import TendencyMetricGrid from '../components/tendencyMetricsGrid';

const Panel = Collapse.Panel;
const FormItem = Form.Item;
const RangePicker = DatePicker.RangePicker;
const TreeNode = Tree.TreeNode;
const RadioGroup = Radio.Group;
const Option = Select.Option;

class TendencyPage extends Component {
    render() {
        const {currentUser, regionFeatures, appState, groups, tendencyMetrics, codes, lang} = this.props;
        let treeNodes = [], keys = [], children = [], metrics = [], statistics = [];
        if (regionFeatures) {
            regionFeatures[0].forEach(regionFeature => {
                const regionId = regionFeature.get('region').get('id');
                const regionname = regionFeature.get('region').get('name');
                const features = regionFeature.get('features');
                let featureNodes = [];
                features.forEach(feature=> {
                    featureNodes.push(<TreeNode title={feature.get('name')}
                                                key={'feature-' + feature.get('id')}></TreeNode>);
                });
                const key = 'region-' + regionId;
                treeNodes.push(<TreeNode title={regionname} key={key}>{featureNodes}</TreeNode>);
                keys.push(key);
            });
            if (tendencyMetrics && tendencyMetrics.length) {
                metrics = tendencyMetrics[0];
                statistics = tendencyMetrics[1];
            }
            regionFeatures[1].forEach(code=> {
                children.push(<Option key={code}>{code}</Option>);
            });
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
                                    <Col><Select multiple style={{ width: 150 }}
                                                 size="small"
                                                 onChange={this.handleCodesChanged.bind(this)}>{children}</Select>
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
                                <Tree defaultExpandAll expandedKeys={keys}
                                      onSelect={this.handleFeatureSelect.bind(this)}>
                                    {treeNodes}
                                </Tree>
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
                                <Button type="primary">{lang.export}</Button>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <TendencyMetricChart
                                    metrics={metrics} chartType={this.state.chartType} valueType={this.state.valueType}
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
        let node = appState.featureCurrentNode.toString();
        if (node && node.split('-').length > 0 && (node.split('-')[0] == 'feature')) {
            let type = node.split('-')[0];
            let id = node.split('-')[1];
            var options = {
                dimensionId: id,
                timeFrom: this.state.timeFrom.toDateString(),
                timeTo: this.state.timeTo.toDateString(),
                limit: this.state.limit,
                codes: this.state.codes,
            };
            this.props.listTendencyMetricsReqeuest(options);
        }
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
            timeFrom: new Date('2013/3/1'),
            timeTo: new Date('2015/2/1'),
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

    componentWillReceiveProps(newProps) {
        const newAppState = newProps.appState;
        const oldAppState = this.props.appState;
        if (newAppState.catalogTreeCurrentNode && newAppState.catalogTreeCurrentNode != oldAppState.catalogTreeCurrentNode) {
            let node = newAppState.catalogTreeCurrentNode.toString();
            if (node && node.split('-').length > 0 && (node.split('-')[0] == 'region' || node.split('-')[0] == 'part')) {
                let type = node.split('-')[0];
                let id = node.split('-')[1];
                this.props.listRegionFeaturesRequest(type, id);
            }
        }
        if (newAppState.featureCurrentNode && newAppState.featureCurrentNode != oldAppState.featureCurrentNode) {
            let node = newAppState.featureCurrentNode.toString();
            if (node && node.split('-').length > 0 && (node.split('-')[0] == 'feature')) {
                let type = node.split('-')[0];
                let id = node.split('-')[1];
                var options = {
                    dimensionId: id,
                    timeFrom: this.state.timeFrom.toDateString(),
                    timeTo: this.state.timeTo.toDateString(),
                    limit: this.state.limit,
                    codes: this.state.codes,
                };
                this.props.listTendencyMetricsReqeuest(options);
            }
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
