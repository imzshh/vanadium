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
                    <Col span="24">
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

    componentWillMount() {
        const {lang, location} = this.props;
        var options = {
            queryType: location.query.queryType,
            limit: location.query.limit,
            codes: location.query.codes,
            periodDate: location.query.periodDate,
            period: location.query.period,
            modelId: location.query.modelId,
            regionId: location.query.regionId,
            isTrendSelected: location.query.isTrendSelected,
            isSpecSelected: location.query.isSpecSelected,
            isRejectSelected: location.query.isRejectSelected,
            isOutofRejectSelected: location.query.isOutofRejectSelected,
            isUndeterminedSelected: location.query.isUndeterminedSelected,
        };
        if (location.query.timeFrom && location.query.timeTo) {
            options.timeFrom = location.query.timeFrom.toDateString();
            options.timeTo = location.query.timeTo.toDateString();
        }
        this.props.getQualificationRateRequest(options);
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
        'qualificationRate'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listRegionFeaturesRequest',
        'getQualificationRateRequest'
    ]
});