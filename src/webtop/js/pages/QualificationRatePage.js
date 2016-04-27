/**
 * Created by jianglei on 2016/4/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import QualificationRateReportChart from '../components/QualificationRateReportChart';
import ExportAction from '../actions/exportActions';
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

const Panel = Collapse.Panel;
const RangePicker = DatePicker.RangePicker;
const RadioGroup = Radio.Group;

class QualificationRatePage extends Component {
    render() {
        const {currentUser, appState, lang, regionFeatures, qualificationRate} = this.props;
        let children = [];
        if (regionFeatures) {
            regionFeatures[1].forEach(code=> {
                children.push(<Option key={code}>{code}</Option>);
            });
        }
        return (
            <div>
                <Row>
                    <Col span="6">
                        <Collapse defaultActiveKey={['1','2','3','4','5']}>
                            <Panel header={lang.showFormatter} key='1'>
                                <RadioGroup defaultValue={this.state.showType} value={this.state.showType}
                                            onChange={this.handleShowTypeChanged.bind(this)}>
                                    <Radio key="number" value="number">{lang.number}</Radio>
                                    <Radio key="percentage" value="percentage">{lang.percentage}</Radio>
                                </RadioGroup>
                            </Panel>
                            <Panel header={lang.selectQueryType} key='2'>
                                <RadioGroup defaultValue={this.state.queryType} onChange=
                                    {this.handleQueryTypeChanged.bind(this)} value={this.state.queryType}>
                                    <Radio key="sample" value='sample'>{lang.queryBySample}</Radio>
                                    <Radio key="region" value='region'
                                           disabled={this.state.queryTypeDisabled}>{lang.queryByRegion}</Radio>
                                    <Radio key="period" value='period'>{lang.queryPeriod} </Radio>
                                </RadioGroup>
                            </Panel>
                            <Panel header={lang.selectProductionTrend} key='3'>
                                <Row>
                                    <Checkbox defaultChecked={this.state.isTrendSelected}
                                              checked={this.state.isTrendSelected}
                                              onChange={this.handleTrendChanged.bind(this)}/> Trend
                                </Row>
                                <Row>
                                    <Checkbox defaultChecked={this.state.isSpecSelected}
                                              checked={this.state.isSpecSelected}
                                              onChange={this.handleSpecChanged.bind(this)}/> Spec
                                </Row>
                                <Row>
                                    <Checkbox defaultChecked={this.state.isRejectSelected}
                                              checked={this.state.isRejectSelected}
                                              onChange={this.handleRejectChanged.bind(this)} disabled/> Reject
                                </Row>
                                <Row>
                                    <Checkbox defaultChecked={this.state.isOutofRejectSelected}
                                              checked={this.state.isOutofRejectSelected}
                                              onChange={this.handleOutofRejectChanged.bind(this)}/> Out Of Reject
                                </Row>
                                <Row>
                                    <Checkbox defaultChecked={this.state.isUndeterminedSelected}
                                              checked={this.state.isUndeterminedSelected}
                                              onChange={this.handleUndeterminedChanged.bind(this)}/> Undetermined
                                </Row>
                            </Panel>
                            <Panel header={lang.queryCondtionBySample} key='4'>
                                <Row>
                                    <Col span="6">{lang.timeSelect}</Col>
                                    <Col><RangePicker showTime format='yyyy/MM/dd HH:mm:ss'
                                                      style={{ width: 160 }}
                                                      defaultValue={[this.state.timeFrom,this.state.timeTo]}
                                                      onChange={this.handleDateChanged.bind(this)} size="small"/>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span="6">{lang.code}:</Col>
                                    <Col><Select multiple style={{ width: 160 }}
                                                 onChange={this.handleCodesChanged.bind(this)}
                                                 size="small">{children}</Select></Col>

                                </Row>
                                <Row>
                                    <Col span="6">{lang.samplesLast}:</Col>
                                    <Col><InputNumber min={1} max={100} size="small"
                                                      defaultValue={50}
                                                      value={this.state.limit}
                                                      onChange={this.handleLimitChanged.bind(this)}/>{lang.samplesEnd}
                                    </Col>
                                </Row>
                            </Panel>
                            <Panel header={lang.queryCondtionByDate} key="5">
                                <Row>
                                    <Col span="6">{lang.dateSelect}:</Col>
                                    <Col><DatePicker size="small" defaultValue={this.state.periodDate}
                                                     value={this.state.periodDate}
                                                     onChange={this.handleDateSelectChanged.bind(this)}/></Col>
                                </Row>
                                <Row >
                                    <Col>
                                        <RadioGroup defaultValue={this.state.period} value={this.state.period}
                                                    onChange={this.handleDateDataSelectChanged.bind(this)}
                                                    size="small">
                                            <Radio key="day" value='2'>{lang.selectCurrentDayData} </Radio>
                                            <Radio key="week" value='4'>{lang.selectCurrentWeekData} </Radio>
                                            <Radio key="month" value='8'>{lang.selectCurrentMonthData} </Radio>
                                        </RadioGroup>
                                    </Col>
                                </Row>
                            </Panel>
                        </Collapse>
                        <div>
                            <Row>
                                <Col span="12">
                                    <Button type="primary" style={{ width: 120 }}
                                            onClick={this.handleDataQuery.bind(this)}>
                                        {lang.query}</Button>
                                </Col>
                                <Col span="12">
                                    <Button type="primary" style={{ width: 120 }}onClick={this.handleExportPdf.bind(this)}>{lang.export}
                                    </Button>
                                </Col>
                            </Row>
                        </div>
                    </Col>
                    <Col span="18">
                        <QualificationRateReportChart
                            qualificationRate={qualificationRate}
                            isTrendSelected={this.state.isTrendSelected}
                            isSpecSelected={this.state.isSpecSelected}
                            isRejectSelected={this.state.isRejectSelected}
                            isOutofRejectSelected={this.state.isOutofRejectSelected}
                            isUndeterminedSelected={this.state.isUndeterminedSelected}
                            showType={this.state.showType}></QualificationRateReportChart>
                    </Col>
                </Row>
            </div>
        )
    }

    constructor() {
        super();
        this.state = {
            timeFrom: null,
            timeTo: null,
            limit: 50,
            codes: '',
            queryType: 'sample',
            isTrendSelected: true,
            isSpecSelected: true,
            isRejectSelected: true,
            isOutofRejectSelected: false,
            isUndeterminedSelected: false,
            period: '2',
            periodDate: new Date('2013/3/1'),
            queryTypeDisabled: true,
            showType: 'number',
        };
    }

    componentWillReceiveProps(newProps) {
        const newAppState = newProps.appState;
        const oldAppState = this.props.appState;
        if (newAppState.catalogTreeCurrentNode && newAppState.catalogTreeCurrentNode !=
            oldAppState.catalogTreeCurrentNode) {
            let node = newAppState.catalogTreeCurrentNode.toString();
            if (node && node.split('-').length > 0 && (node.split('-')[0] == 'region' ||
                node.split('-')[0] == 'part')) {
                let type = node.split('-')[0];
                let id = node.split('-')[1];
                if (type == 'part') {
                    this.setState({
                        queryTypeDisabled: false,
                    });
                } else if (type == 'region') {
                    this.setState({
                        queryTypeDisabled: true,
                    });
                }
                this.props.listRegionFeaturesRequest(type, id);
            }
        }
    }

    handleShowTypeChanged(e) {
        this.setState({
            showType: e.target.value,
        });
    }

    handleQueryTypeChanged(e) {
        this.setState({
            queryType: e.target.value,
        });
    }

    handleTrendChanged(e) {
        this.setState({
            isTrendSelected: e.target.checked,
        });
    }

    handleSpecChanged(e) {
        this.setState({
            isSpecSelected: e.target.checked,
        });
    }

    handleRejectChanged(e) {
        this.setState({
            isRejectSelected: e.target.checked,
        });
    }

    handleOutofRejectChanged(e) {
        this.setState({
            isOutofRejectSelected: e.target.checked,
        });
    }

    handleUndeterminedChanged(e) {
        this.setState({
            isUndeterminedSelected: e.target.checked,
        });
    }

    handleDateSelectChanged(value) {
        this.setState({
            periodDate: value,
        });
    }

    handleDateDataSelectChanged(e) {
        this.setState({
            period: e.target.value,
        });
    }

    handleLimitChanged(limit) {
        this.setState({limit: limit});
    }

    handleDateChanged([_timeFrom,timeTo]) {
        this.setState({timeFrom: _timeFrom});
        this.setState({timeTo: timeTo});
    }

    handleCodesChanged(value) {
        this.setState({codes: value});
    }

    handleExportPdf() {
        const appState = this.props.appState;
        if (!appState.catalogTreeCurrentNode) {
            message.error('请先选择左侧目录树!');
            return;
        }
        let options = this._handleQuery(appState);
        ExportAction('qualificationRateReport', options);
    }

    _handleQuery(appState) {
        let node = appState.catalogTreeCurrentNode.toString();
        if (node && node.split('-').length > 0 && (node.split('-')[0] == 'part' || node.split('-')[0] == 'region')) {
            let options = this._handleQueryOption(node);
            return options;
        }
    }

    _handleQueryOption(node) {
        let type = node.split('-')[0], id = node.split('-')[1], modelId = 0, regionId = 0;
        if (type == 'part')
            modelId = id;
        else if (type == 'region')
            regionId = id;

        var options = {
            queryType: this.state.queryType,
            limit: this.state.limit,
            codes: this.state.codes,
            periodDate: this.state.periodDate.toDateString(),
            period: this.state.period,
            modelId: modelId,
            regionId: regionId,
            isTrendSelected: this.state.isTrendSelected,
            isSpecSelected: this.state.isSpecSelected,
            isRejectSelected: this.state.isRejectSelected,
            isOutofRejectSelected: this.state.isOutofRejectSelected,
            isUndeterminedSelected: this.state.isUndeterminedSelected,
        };
        if (this.state.timeFrom && this.state.timeTo) {
            options.timeFrom = this.state.timeFrom.toDateString();
            options.timeTo = this.state.timeTo.toDateString();
        }
        return options;
    }

    handleDataQuery() {
        const appState = this.props.appState;
        if (!appState.catalogTreeCurrentNode) {
            message.error('请先选择左侧目录树!');
            return;
        }
        let options = this._handleQuery(appState);
        this.props.getQualificationRateRequest(options);
    }
}

QualificationRatePage.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: QualificationRatePage,
    stateProps: [
        'appState',
        'currentUser',
        'regionFeatures',
        'error',
        'lang',
        'qualificationRate'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listRegionFeaturesRequest',
        'getQualificationRateRequest'
    ]
});