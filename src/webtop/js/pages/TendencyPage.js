import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts'
import * as reduxUtility from '../utilities/reduxUtility';
import {Row, Col, Collapse, Form, Input, DatePicker, Tree, Button, InputNumber, Radio} from 'antd';
const Panel = Collapse.Panel;
const FormItem = Form.Item;
const RangePicker = DatePicker.RangePicker;
const TreeNode = Tree.TreeNode;
const RadioGroup = Radio.Group;

class TendencyPage extends Component {
    render() {
        const {currentUser, regionFeatures, appState, groups} = this.props;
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
            keys.push(key);
            treeNodes.push(<TreeNode title={regionname} key={key}>{featureNodes}</TreeNode>);
        });
        return (
            <div>
                <Row>
                    <Col span="6">
                        <Collapse defaultActiveKey={['1','2']}>
                            <Panel header='选择样本' key='1'>
                                <Form horizontal>
                                    <FormItem label='选择时间：' labelCol={{ span: 6 }}>
                                        <RangePicker showTime format='yyyy/MM/dd HH:mm:ss' style={{ width: 150 }}/>
                                    </FormItem>
                                    <FormItem label='车身号：' labelCol={{ span: 6 }}>
                                        <Input placeholder="车身号" style={{ width: 150 }}/>
                                        <Button type="primary">...</Button>
                                    </FormItem>
                                    <FormItem label='最近：' labelCol={{ span: 6 }}>
                                        <InputNumber min={1} max={100} defaultValue={50}/>个样本
                                    </FormItem>
                                    <Row>
                                        <Col span="6" offset="6">
                                            <Button type="primary" style={{ width: 150 }}>查询</Button>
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
                                <Col span="6">
                                    <FormItem label="图表类型">
                                        <RadioGroup>
                                            <Radio key="a">折线图</Radio>
                                            <Radio key="b">柱状图</Radio>
                                        </RadioGroup>
                                    </FormItem>
                                </Col>
                                <Col span="6">
                                    <FormItem label="显示值">
                                        <RadioGroup>
                                            <Radio key="a">偏差值</Radio>
                                            <Radio key="b">实测值</Radio>
                                        </RadioGroup>
                                    </FormItem>
                                </Col>
                                <Col span="6">
                                    <FormItem label="其他">
                                        <RadioGroup>
                                            <Radio key="a">折线图</Radio>
                                            <Radio key="b">柱状图</Radio>
                                        </RadioGroup>
                                    </FormItem>
                                </Col>
                            </Form>
                            <Col span="6">
                                <Button type="primary">导出</Button><Button type="primary">发起流程</Button>
                            </Col>
                        </Row>
                        <Row>
                            <Col span="24">
                                <div ref="container" style={{height:600}}>abc</div>
                            </Col>
                        </Row>
                        <Row></Row>
                    </Col>
                </Row>
            </div>
        )
    }

    componentDidMount() {
        var myChart = echarts.init(this.refs.container);
        myChart.setOption({
            title: {text: 'ECharts 入门示例'},
            tooltip: {},
            xAxis: {
                data: ["衬衫", "羊毛衫", "雪纺衫", "裤子", "高跟鞋", "袜子"]
            },
            yAxis: {},
            series: [{
                name: '销量',
                type: 'bar',
                data: [5, 20, 36, 10, 10, 20]
            }]
        });
    }

    handleFeatureSelect(key) {
        this.props.changeAppState({featureCurrentNode: key});
    }

    componentWillReceiveProps(newProps) {
        const newAppState = newProps.appState;
        const oldAppState = this.props.appState;
        if (newAppState.catalogTreeCurrentNode != oldAppState.catalogTreeCurrentNode) {
            let node = newAppState.catalogTreeCurrentNode.toString();
            if (node && node.split('-').length > 0 && (node.split('-')[0] == 'region' || node.split('-')[0] == 'part')) {
                let type = node.split('-')[0];
                let id = node.split('-')[1];
                this.props.listRegionFeaturesRequest(type, id);
            }
        }
        if (newAppState.featureCurrentNode != oldAppState.featureCurrentNode) {
            let node = newAppState.featureCurrentNode.toString();
            if (node && node.split('-').length > 0 && (node.split('-')[0] == 'feature')) {
                let type = node.split('-')[0];
                let id = node.split('-')[1];
                var options = {dimensionId: id, timeFrom: null, timeTo: null, limit: null};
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
