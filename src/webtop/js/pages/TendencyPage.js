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
    Checkbox
} from 'antd';
import TendencyMetricChartPage from '../components/tendencyMetricsChart';
import TendencyMetricGridPage from '../components/tendencyMetricsGrid';

const Panel = Collapse.Panel;
const FormItem = Form.Item;
const RangePicker = DatePicker.RangePicker;
const TreeNode = Tree.TreeNode;
const RadioGroup = Radio.Group;

class TendencyPage extends Component {
    render() {
        const {currentUser, regionFeatures, appState, groups, tendencyMetrics} = this.props;
        var treeNodes = [], keys = [];
        regionFeatures.forEach(regionFeature => {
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
        var metrics = [], statistics = [];
        if (tendencyMetrics && tendencyMetrics.length) {
            metrics = tendencyMetrics[0];
            statistics = tendencyMetrics[1];
        }
        return (
            <div >
                <Row>
                    <Col span="6">
                        <Collapse defaultActiveKey={['1','2']}>
                            <Panel header='选择样本' key='1'>
                                <Form horizontal>
                                    <FormItem label='选择时间：' labelCol={{ span: 6 }}>
                                        <RangePicker showTime format='yyyy/MM/dd HH:mm:ss' style={{ width: 190 }}
                                                     defaultValue={[this.timeFrom,this.timeTo]}
                                                     onChange={this.handleDateChanged.bind(this)}/>
                                    </FormItem>
                                    <FormItem label='车身号：' labelCol={{ span: 6 }}>
                                        <Input placeholder="车身号" style={{ width: 150 }} defaultValue={this.num}/>
                                        <Button type="primary">...</Button>
                                    </FormItem>
                                    <FormItem label='最近：' labelCol={{ span: 6 }}>
                                        <InputNumber min={1} max={100}
                                                     defaultValue={50}
                                                     value={this.limit}
                                                     onChange={this.handleNumChanged.bind(this)}/>个样本
                                    </FormItem>
                                    <Row>
                                        <Col span="6" offset="6">
                                            <Button type="primary" style={{ width: 150 }}
                                                    onclick={this.handleDataQuery.bind(this)}>查询</Button>
                                        </Col>
                                    </Row>
                                </Form>
                            </Panel>
                            <Panel header='选择测点' key='2'>
                                <Tree defaultExpandAll expandedKeys={keys}
                                      onSelect={this.handleFeatureSelect.bind(this)}>
                                    {treeNodes}
                                </Tree>
                            </Panel>
                        </Collapse>
                    </Col>
                    <Col span="18">
                        <Row>
                            <Form>
                                <Col span="6">{this.showType}
                                    <FormItem label="图表类型">
                                        <RadioGroup value={this.state.chartType}
                                                    onChange={this.handleChartTypeChanged.bind(this)}>
                                            <Radio key="line" value='line'>折线图</Radio>
                                            <Radio key="bar" value='bar'>柱状图</Radio>
                                        </RadioGroup>
                                    </FormItem>
                                </Col>
                                <Col span="6">
                                    <FormItem label="显示值">
                                        <RadioGroup value={this.state.valueType}
                                                    onChange={this.handleValueTypeChanged.bind(this)}>
                                            <Radio key="a" value='deviation'>偏差值</Radio>
                                            <Radio key="b" value='measured'>实测值</Radio>
                                        </RadioGroup>
                                    </FormItem>
                                </Col>
                                <Col span="6">
                                    <FormItem label="其他">
                                        <label>
                                            <Checkbox defaultChecked={this.state.showNullValue}
                                                      onChange={this.handleShowNullValueChanged.bind(this)}/> 是否显示空值样本
                                        </label>
                                    </FormItem>
                                </Col>
                            </Form>
                            <Col span="6">
                                <Button type="primary">导出</Button>
                            </Col>
                        </Row>
                        <Row>
                            <Col span="24">
                                <TendencyMetricChartPage
                                    metrics={metrics} chartType={this.state.chartType} valueType={this.state.valueType}
                                    showNullValue={this.state.showNullValue}></TendencyMetricChartPage>
                            </Col>
                        </Row>
                        <Row>
                            <Col span="24">
                                <TendencyMetricGridPage
                                    statistics={statistics} valueType={this.state.valueType}></TendencyMetricGridPage>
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
                timeFrom: this.timeFrom.toDateString(),
                timeTo: this.timeTo.toDateString(),
                limit: this.limit
            };
            this.props.listTendencyMetricsReqeuest(options);
        }
    }

    handleNumChanged(limit) {
        this.limit = limit;
    }

    handleDateChanged([timeForm,timeTo]) {
        this.timeTo = timeTo;
        this.timeFrom = timeForm;
    }

    handleChartTypeChanged(e) {
        this.setState({chartType: e.target.value});
    }

    handleValueTypeChanged(e) {
        this.setState({valueType: e.target.value});
    }

    handleShowNullValueChanged(e) {
        this.setState({showNullValue: e.target.value});
    }

    constructor() {
        super();
        this.timeFrom = new Date('2013/3/1');
        this.timeTo = new Date('2015/2/1');
        this.limit = 50;
        this.num = null;
        this.state = {
            chartType: 'line',
            showNullValue: false,
            valueType: 'deviation'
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
                    timeFrom: this.timeFrom.toDateString(),
                    timeTo: this.timeTo.toDateString(),
                    limit: this.limit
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
