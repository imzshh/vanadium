/**
 * Created by jianglei on 2016/4/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import QualificationRateReportChart from '../components/QualificationRateReportChart';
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

class QualificationRateReportPage extends Component {
    render() {
        const {currentUser, appState, lang, regionFeatures} = this.props;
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
                        <Collapse defaultActiveKey={['1','2','3','4']}>
                            <Panel header="选择查询方式" key='1'>
                                <RadioGroup defaultValue={this.state.queryType} onChange=
                                    {this.handleQueryTypeChanged.bind(this)}
                                            value={this.state.queryType}>
                                    <Radio key="sample" value='sample'>按样本查询</Radio>
                                    <Radio key="region" value='region'>按区域查询</Radio>
                                    <Radio key="period" value='period'>按时间查询 </Radio>
                                </RadioGroup>
                            </Panel>
                            <Panel header="选择产品公差" key='2'>
                                <label>
                                    <Checkbox defaultChecked={this.state.isTrendSelected}
                                              onChange={this.handleTrendChanged.bind(this)}/> Trend
                                    <Checkbox defaultChecked={this.state.isSpecSelected}
                                              onChange={this.handleSpecChanged.bind(this)}/> Spec
                                    <Checkbox defaultChecked={this.state.isRejectSelected}
                                              onChange={this.handleRejectChanged.bind(this)}/> Reject
                                    <Checkbox defaultChecked={this.state.isOutofRejectSelected}
                                              onChange={this.handleOutofRejectChanged.bind(this)}/> Out Of Reject
                                    <Checkbox defaultChecked={this.state.isUndeterminedSelected}
                                              onChange={this.handleUndeterminedChanged.bind(this)}/> Undetermined
                                </label>
                            </Panel>
                            <Panel header="样本查询条件" key='3'>
                                <Row>
                                    <Col span="6">{lang.timeSelect}</Col>
                                    <Col><RangePicker showTime format='yyyy/MM/dd HH:mm:ss'
                                                      style={{ width: 150 }}
                                                      defaultValue={[this.state.timeFrom,this.state.timeTo]}
                                                      onChange={this.handleDateChanged.bind(this)} size="small"/>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span="6">{lang.code}:</Col>
                                    <Col><Select multiple style={{ width: 150 }}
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
                            <Panel header="时间查询条件" key="4">
                                <Row>
                                    <Col span="6">选择日期:</Col>
                                    <Col><DatePicker size="small" defaultValue={this.state.date}
                                                     onChange={this.handleDateSelectChanged.bind(this)}/></Col>
                                </Row>
                                <Row >
                                    <Col>
                                        <RadioGroup defaultValue={this.state.dateData} value={this.state.dateData}
                                                    onChange={this.handleDateDataSelectChanged.bind(this)}
                                                    size="small">
                                            <Radio key="day" value='day'>选择日期当天的数据 </Radio>
                                            <Radio key="week" value='week'>选择日期当周的数据 </Radio>
                                            <Radio key="month" value='month'>选择日期当月的数据 </Radio>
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
                                    <Button type="primary" style={{ width: 120 }}>导出
                                    </Button>
                                </Col>
                            </Row>
                        </div>
                    </Col>
                    <Col span="18">
                        <QualificationRateReportChart></QualificationRateReportChart>
                    </Col>
                </Row>
            </div>
        )
    }

    constructor() {
        super();
        this.state = {
            timeFrom: new Date('2013/3/1'),
            timeTo: new Date('2015/2/1'),
            limit: 50,
            codes: '',
            queryType: 'sample',
            isTrendSelected: true,
            isSpecSelected: true,
            isRejectSelected: true,
            isOutofRejectSelected: false,
            isUndeterminedSelected: false,
            dateData: 'day',
            date: new Date('2013/3/1'),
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
                this.props.listRegionFeaturesRequest(type, id);
            }
        }
    }

    handleQueryTypeChanged(e) {
        this.setState({
            queryType: e.target.value,
        });
    }

    handleTrendChanged() {

    }

    handleSpecChanged() {

    }

    handleRejectChanged() {

    }

    handleOutofRejectChanged() {

    }

    handleUndeterminedChanged() {

    }

    handleDateSelectChanged(e) {
        this.setState({
            date: e.target.value,
        });
    }

    handleDateDataSelectChanged(e) {
        this.setState({
            dateData: e.target.value,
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
                codes: this.state.codes
            };
        }
    }
}

QualificationRateReportPage.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: QualificationRateReportPage,
    stateProps: [
        'appState',
        'currentUser',
        'regionFeatures',
        'error',
        'lang',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listRegionFeaturesRequest'
    ]
});