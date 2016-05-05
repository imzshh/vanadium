/**
 * Created by jianglei on 2016-04-28.
 */
import React, {Component} from 'react';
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
    Select,
    message
} from 'antd';
const RangePicker = DatePicker.RangePicker;

class SampleQueryForm extends Component {
    render() {
        const {lang}=this.props;
        let children = [];
        return <div>
            <Row>
                <Col span="6">
                    {lang.startTime}：</Col>
                <Col span="6">
                    <DatePicker showTime format='yyyy/MM/dd HH:mm:ss' style={{ width: 150 }} size="small"
                                onChange={this.handleTimeFromChanged.bind(this)}
                                defaultValue={this.state.timeFrom}/>
                </Col>
            </Row>
            <Row>
                <Col span="6">
                    {lang.endTime}：</Col>
                <Col span="6">
                    <DatePicker showTime format='yyyy/MM/dd HH:mm:ss' style={{ width: 150 }} size="small"
                                onChange={this.handleTimeToChanged.bind(this)}
                                defaultValue={this.state.timeTo}/>
                </Col>
            </Row>
            <Row>
                <Col span="6">
                    {lang.sampleCode}：</Col>
                <Col><Select multiple style={{ width: 150 }}
                             size="small"
                             onChange={this.handleCodesChanged.bind(this)}>{children}</Select>
                </Col>
            </Row>
            <Row>
                <Col span="6">
                    {lang.sampleslatest}：</Col>
                <Col><InputNumber min={1} max={1000}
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
        </div>
    }

    handleCodesChanged(value) {
        this.setState({codes: value});
    }

    handleNumChanged(limit) {
        this.setState({limit: limit});
    }

    handleDataQuery() {
        const {handleDataQuery}=this.props;
        handleDataQuery(this.state.timeFrom, this.state.timeTo, this.state.limit, this.state.codes);
    }

    handleTimeFromChanged(value) {
        this.setState({timeFrom: value});
    }

    handleTimeToChanged(value) {
        this.setState({timeTo: value});
    }

    constructor() {
        super();
        this.state = {
            timeFrom: null,
            timeTo: null,
            limit: 50,
            codes: '',
        };
    }
}
module.exports = SampleQueryForm;