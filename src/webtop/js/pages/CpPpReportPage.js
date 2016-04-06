/**
 * Created by jianglei on 2016/4/5.
 */
import React, {Component, PropTypes} from 'react';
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
    Checkbox, Select
} from 'antd';
import CpPpReportChart from '../components/cpPpReportChart';

const Panel = Collapse.Panel;
const FormItem = Form.Item;
const RadioGroup = Radio.Group;
const TreeNode = Tree.TreeNode;

class CpPpReportPage extends Component {
    render() {
        return (
            <div >
                <Row>
                    <Col span="6">
                        <Collapse defaultActiveKey={['1','2','3','4']}>
                            <Panel header='报表时间类型' key='1'>
                                <RadioGroup defaultValue='2' onChange={this.handleReportTimeTypeChanged.bind(this)}
                                            value={this.state.reportTimeType}>
                                    <Radio key="daily" value='2'>日报表</Radio>
                                    <Radio key="weekly" value='4'>周报表</Radio>
                                    <Radio key="monthly" value='8'>月报表</Radio>
                                    <Radio key="any" value='16'>任意时间</Radio>
                                </RadioGroup>
                            </Panel>
                            <Panel header='时间和显示方式' key='2'>
                                <Row><Col span="6">开始时间</Col><Col span="18">
                                    <DatePicker size="small"
                                                value={this.state.timeFrom}
                                                onChange={this.handleReportTimeFromChanged.bind(this)}/></Col></Row>
                                <Row><Col span="6">结束时间</Col><Col span="18">
                                    <DatePicker size="small"
                                                value={this.state.timeTo}
                                                onChange={this.handleReportTimeToChanged.bind(this)}/></Col></Row>
                                <Row><Col span="6">显示类型</Col>
                                    <Col span="18">
                                        <Select defaultValue="1" style={{width:120}} size="small"
                                                onChange={this.handleShowTypeChanged.bind(this)}
                                                value={this.state.showType}>
                                            <Option value="1">小时</Option>
                                            <Option value="2">天</Option>
                                            <Option value="4">周</Option>
                                            <Option value="8">月</Option>
                                        </Select>
                                    </Col>
                                </Row>
                                <Row><Col span="6">显示方式</Col>
                                    <Col span="18">
                                        <Select defaultValue="0" style={{width:120}} size="small"
                                                onChange={this.handleShowFormatterChanged.bind(this)}
                                                value={this.state.showFormatter}>
                                            <Option value="0">显示数值</Option>
                                            <Option value="1">显示百分比</Option>
                                        </Select>
                                    </Col></Row>
                            </Panel>
                            <Panel header='参数选择' key='3'>
                                <RadioGroup defaultValue="cp" onChange={this.handleParamSelectedChanged.bind(this)}
                                            value={this.state.paramSelected}>
                                    <Radio key="cp" value='cp'>CP</Radio>
                                    <Radio key="cpk" value='cpk'>CPK</Radio>
                                    <Radio key="pp" value='pp'>PP</Radio>
                                    <Radio key="ppk" value='ppk'>PPK</Radio>
                                </RadioGroup>
                            </Panel>
                            <Panel header='方向选择' key='4'>
                                <Tree showLine multiple checkable defaultExpandedKeys={['x-y-z']}
                                      defaultCheckedKeys={['x-y-z']}
                                      onCheck={this.handleDirectionCheckedChanged.bind(this)}>
                                    <TreeNode title="全部" key="x-y-z">
                                        <TreeNode title="X" key="x"></TreeNode>
                                        <TreeNode title="Y" key="y"></TreeNode>
                                        <TreeNode title="Z" key="z"></TreeNode>
                                    </TreeNode>
                                </Tree>
                            </Panel>
                        </Collapse>
                        <Row>
                            <Col span="8"><Button type="primary" onClick={this.handleQueryClick.bind(this)}>查询</Button></Col>
                            <Col span="16"><Button type="primary">导出</Button></Col>
                        </Row>

                    </Col>
                    <Col span="18">
                        <CpPpReportChart></CpPpReportChart>
                    </Col>
                </Row>
            </div>
        )
    }

    handleReportTimeTypeChanged(e) {
        this.setState({reportTimeType: e.target.value});
    }

    handleReportTimeFromChanged(value) {
        this.setState({timeFrom: value});
    }

    handleReportTimeToChanged(value) {
        this.setState({timeTo: value});
    }

    handleShowTypeChanged(value) {
        this.setState({showType: value});
    }

    handleShowFormatterChanged(value) {
        this.setState({showFormatter: value});
    }

    handleParamSelectedChanged(e) {
        this.setState({paramSelected: e.target.value});
    }

    handleDirectionCheckedChanged(checkedKeys) {
        this.directionSelected = checkedKeys;
    }

    handleQueryClick() {
        var options = {
            timeFrom: this.state.timeFrom.toDateString(),
            timeTo: this.state.timeTo.toDateString(),
            reportTimeType: this.state.reportTimeType,
            showType: this.state.showType,
            showFormatter: this.state.showFormatter,
            paramSelected: this.state.paramSelected,
            directionSelected: this.state.directionSelected,
        };
        this.props.listCpPpReportReqeuest(options);
    }

    constructor() {
        super();
        this.state = {
            timeFrom: new Date('2013/3/1'),
            timeTo: new Date('2015/2/1'),
            reportTimeType: '2',
            showType: '1',
            showFormatter: '0',
            paramSelected: 'cp',
            directionSelected: ['x-y-z'],
        };
    }
}

CpPpReportPage.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CpPpReportPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'lang',
        'reportChartData'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listCpPpReportReqeuest'
    ]
});