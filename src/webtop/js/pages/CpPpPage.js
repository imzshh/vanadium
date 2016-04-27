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
    Checkbox,
    Select, message
} from 'antd';
import CpPpReportChart from '../components/cpPpReportChart';
import ExportAction from '../actions/exportActions';

const Panel = Collapse.Panel;
const RadioGroup = Radio.Group;
const TreeNode = Tree.TreeNode;

class CpPpPage extends Component {
    render() {
        const {currentUser, appState, lang, reportChartData} = this.props;
        return (
            <div >
                <Row>
                    <Col span="6">
                        <Collapse defaultActiveKey={['1','2','3','4']}>
                            <Panel header={lang.reportTimeTypeSelect} key='1'>
                                <RadioGroup defaultValue='2' onChange={this.handlePeriodChanged.bind(this)}
                                            value={this.state.period}>
                                    <Radio key="daily" value='2'>{lang.dailyReport}</Radio>
                                    <Radio key="weekly" value='4'>{lang.weeklyReport}</Radio>
                                    <Radio key="monthly" value='8'>{lang.monthlyReport}</Radio>
                                    <Radio key="any" value='16'>{lang.anyTime}</Radio>
                                </RadioGroup>
                            </Panel>
                            <Panel header={lang.timeAndShowFormatter} key='2'>
                                <Row><Col span="6">{lang.startTime}</Col><Col span="18">
                                    <DatePicker size="small"
                                                value={this.state.timeFrom}
                                                onChange={this.handleReportTimeFromChanged.bind(this)}/></Col></Row>
                                <Row><Col span="6">{lang.endTime}</Col><Col span="18">
                                    <DatePicker size="small" disabled={this.state.disabledTimeTo}
                                                value={this.state.timeTo}
                                                onChange={this.handleReportTimeToChanged.bind(this)}/></Col></Row>
                                <Row><Col span="6">{lang.showType}</Col>
                                    <Col span="18">
                                        <Select defaultValue="1" style={{width:120}} size="small"
                                                disabled={this.state.disabledDuritionType}
                                                onChange={this.handleDuritionTypeChanged.bind(this)}
                                                value={this.state.duritionType}>
                                            <Option value="1">{lang.hourly}</Option>
                                            <Option value="2">{lang.daily}</Option>
                                            <Option value="4">{lang.weekly}</Option>
                                            <Option value="8">{lang.monthly}</Option>
                                        </Select>
                                    </Col>
                                </Row>
                                <Row><Col span="6">{lang.showFormatter}</Col>
                                    <Col span="18">
                                        <Select defaultValue="0" style={{width:120}} size="small"
                                                onChange={this.handleDisplayTypeChanged.bind(this)}
                                                value={this.state.displayType}>
                                            <Option value="0">{lang.showNumber}</Option>
                                            <Option value="1">{lang.showPercentage}</Option>
                                        </Select>
                                    </Col></Row>
                            </Panel>
                            <Panel header={lang.paramSelect} key='3'>
                                <RadioGroup defaultValue="0" onChange={this.handleReportIndexesChanged.bind(this)}
                                            value={this.state.reportIndexes}>
                                    <Radio key="cp" value='0'>CP</Radio>
                                    <Radio key="cpk" value='1'>CPK</Radio>
                                    <Radio key="pp" value='2'>PP</Radio>
                                    <Radio key="ppk" value='3'>PPK</Radio>
                                </RadioGroup>
                            </Panel>
                            <Panel header={lang.directionSelect} key='4'>
                                <Tree showLine multiple checkable defaultExpandedKeys={['x-y-z']}
                                      defaultCheckedKeys={['x-y-z']}
                                      onCheck={this.handleDirectionCheckedChanged.bind(this)}>
                                    <TreeNode title={lang.all} key="x-y-z">
                                        <TreeNode title="X" key="x"></TreeNode>
                                        <TreeNode title="Y" key="y"></TreeNode>
                                        <TreeNode title="Z" key="z"></TreeNode>
                                    </TreeNode>
                                </Tree>
                            </Panel>
                        </Collapse>
                        <Row>
                            <Col span="12"><Button type="primary"
                                                   onClick={this.handleQueryClick.bind(this)}
                                                   style={{ width: 120 }}>{lang.query}</Button></Col>
                            <Col span="12"><Button type="primary" style={{ width: 120 }}
                                                   onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button></Col>
                        </Row>

                    </Col>
                    <Col span="18">
                        <CpPpReportChart reportChartData={reportChartData}
                                         reportIndexes={this.state.reportIndexes}
                                         displayType={this.state.displayType} lang={lang}></CpPpReportChart>
                    </Col>
                </Row>
            </div>
        )
    }

    handlePeriodChanged(e) {
        if (e.target.value == 16) {
            this.setState({disabledDuritionType: false});
            this.setState({disabledTimeTo: false});
        } else {
            this.setState({disabledDuritionType: true});
            this.setState({disabledTimeTo: true});
        }
        this.setState({period: e.target.value});
    }

    handleReportTimeFromChanged(value) {
        this.setState({timeFrom: value});
    }

    handleReportTimeToChanged(value) {
        this.setState({timeTo: value});
    }

    handleDuritionTypeChanged(value) {
        this.setState({duritionType: value});
    }

    handleDisplayTypeChanged(value) {
        this.setState({displayType: value});
    }

    handleReportIndexesChanged(e) {
        this.setState({reportIndexes: e.target.value});
    }

    handleDirectionCheckedChanged(checkedKeys) {
        this.setState({directionSelected: checkedKeys});
    }

    handleQueryClick() {
        const {appState, lang} = this.props;
        if (!appState.catalogTreeCurrentNode) {
            message.error(lang.selectLeftNode);
            return;
        }
        let options = this._handleQuery(appState);
        this.props.listCpPpReportReqeuest(options);
    }

    handleExportPdf() {
        const appState = this.props.appState;
        if (!appState.catalogTreeCurrentNode) {
            message.error('请先选择左侧目录树!');
            return;
        }
        let options = this._handleQuery(appState);
        ExportAction('cpPpReport', options);
    }

    _handleQuery(appState) {
        let node = appState.catalogTreeCurrentNode.toString();
        if (node && node.split('-').length > 0) {
            let options = this._handleQueryOption(node);
            return options;
        }
    }

    _handleQueryOption(node) {
        let type = node.split('-')[0];
        let id = node.split('-')[1];
        let options = {
            duritionType: this.state.duritionType,
            period: this.state.period,
            displayType: this.state.displayType,
            reportIndexes: this.state.reportIndexes,
            directionSelected: this.state.directionSelected,
        };
        if (this.state.timeFrom && this.state.timeTo) {
            options.timeFrom = this.state.timeFrom.toDateString();
            options.timeTo = this.state.timeTo.toDateString();
        }
        if (type == 'part') {
            Object.assign(options, {partId: id});
        } else if (type == 'region') {
            Object.assign(options, {regionId: id});
        }
        return options;
    }

    constructor() {
        super();
        this.state = {
            timeFrom: new Date('2015/8/7'),
            timeTo: new Date('2016/2/1'),
            period: '2',
            duritionType: '1',
            displayType: '0',
            reportIndexes: '0',
            directionSelected: ['x-y-z'],
            disabledDuritionType: true,
            disabledTimeTo: true,
        };
    }
}

CpPpPage.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CpPpPage,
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