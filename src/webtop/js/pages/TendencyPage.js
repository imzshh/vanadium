import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row, Col, Collapse, Form, Input, DatePicker, Tree, Button, InputNumber} from 'antd';
const Panel = Collapse.Panel;
const FormItem = Form.Item;
const RangePicker = DatePicker.RangePicker;
const TreeNode = Tree.TreeNode;

class TendencyPage extends Component {
    render() {
        const {currentUser, listRegionFeatures, appState, groups} = this.props;

        const loop = listRegionFeatures => {
            console.log(listRegionFeatures.count());
            if (!listRegionFeatures || !listRegionFeatures.count()) {
                return null;
            }
            let nodes = [];
            listRegionFeatures.forEach(regionFeatures => {
                const regionname = regionFeatures.get('region').get('name');
                const featues = regionFeatures.get('featues');
                console.log(regionFeatures);
                const key = 'region-' + regionname;
                nodes.push(<TreeNode title={regionname} key={key}></TreeNode>);
            });
            return nodes;
        };
        const treeNodes = loop(listRegionFeatures);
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
                                <Tree>
                                    {treeNodes}
                                </Tree>
                            </Panel>
                        </Collapse>
                    </Col>
                    <Col span="18"></Col>
                </Row>
            </div>
        )
    }

    componentWillReceiveProps(newProps) {
        const newAppState = newProps.appState;
        if (newAppState != null && newAppState.catalogTreeCurrentNode != null) {
            let node = newAppState.catalogTreeCurrentNode.toString();
            if (node && node.split('-').length > 0 && (node.split('-')[0] == 'region' || node.split('-')[0] == 'part')) {
                let type = node.split('-')[0];
                let id = node.split('-')[1];
                this.props.listFeaturesByRegionIdRequest(type, id);
            }
        }
    }

    componentWillMount() {
        const {currentUser, listRegionFeatures, appState} = this.props;
        if (appState != null && appState.catalogTreeCurrentNode != null) {
            var node = appState.catalogTreeCurrentNode.toString();
            if (!listRegionFeatures.count() && node) {
                if (node && node.split('-').length > 0 && (node.split('-')[0] == 'region' || node.split('-')[0] == 'part')) {
                    let type = node.split('-')[0];
                    let id = node.split('-')[1];
                    this.props.listFeaturesByRegionIdRequest(type, id);
                }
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
        'listRegionFeatures',
        'lang',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listGroupsRequest',
        'listFeaturesByRegionIdRequest',
    ]
});
