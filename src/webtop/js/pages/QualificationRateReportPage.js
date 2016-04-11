/**
 * Created by jianglei on 2016/4/11.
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

const Panel = Collapse.Panel;
const FormItem = Form.Item;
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
                        <Collapse defaultActiveKey={['1','2','3']}>
                            <Panel header="选择查询方式" key='1'>
                                <RadioGroup defaultValue='2' onChange={this.handleQueryTypeChanged.bind(this)}
                                            value={this.state.period}>
                                    <Radio key="sample" value='sample'>按样本查询</Radio>
                                    <Radio key="region" value='region'>按区域查询</Radio>
                                    <Radio key="datetime" value='datetime'>按时间查询</Radio>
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
                                </label>
                            </Panel>
                            <Panel header="样本查询条件" key='3'>
                                <Form horizontal>
                                    <FormItem label={lang.timeSelect} labelCol={{ span: 6 }}>
                                        <RangePicker showTime format='yyyy/MM/dd HH:mm:ss' style={{ width: 190 }}
                                                     defaultValue={[this.state.timeFrom,this.state.timeTo]}
                                                     onChange={this.handleDateChanged.bind(this)}/>
                                    </FormItem>
                                    <FormItem label={lang.code} labelCol={{ span: 6 }}>
                                        <Select multiple style={{ width: 190 }}
                                                onChange={this.handleCodesChanged.bind(this)}>{children}</Select>
                                    </FormItem>
                                    <FormItem label={lang.samplesLast} labelCol={{ span: 6 }}>
                                        <InputNumber min={1} max={100}
                                                     defaultValue={50}
                                                     value={this.state.limit}
                                                     onChange={this.handleLimitChanged.bind(this)}/>{lang.samplesEnd}
                                    </FormItem>
                                    <Row>
                                        <Col span="6" offset="6">
                                            <Button type="primary" style={{ width: 150 }}
                                                    onClick={this.handleDataQuery.bind(this)}>{lang.query}</Button>
                                        </Col>
                                    </Row>
                                </Form>
                            </Panel>
                        </Collapse>
                        <div>
                            <Row>
                                <Col span="6" offset="6">
                                    <Button type="primary" style={{ width: 150 }}>导出</Button>
                                </Col>
                            </Row>
                        </div>
                    </Col>
                    <Col span="18"></Col>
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
        };
    }

    handleQueryTypeChanged() {

    }

    handleTrendChanged() {

    }

    handleSpecChanged() {

    }

    handleRejectChanged() {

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
                codes: this.state.codes,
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
    ]
});