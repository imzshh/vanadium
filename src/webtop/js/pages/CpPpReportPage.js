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

const Panel = Collapse.Panel;
const RadioGroup = Radio.Group;
const TreeNode = Tree.TreeNode;

class CpPpPage extends Component {
    render() {
        const {currentUser, appState, lang, reportChartData} = this.props;
        return (
            <div >
                <Row>
                    <Col span="24">
                        <CpPpReportChart reportChartData={reportChartData}
                                         reportIndexes={this.state.reportIndexes}
                                         displayType={this.state.displayType} lang={lang}></CpPpReportChart>
                    </Col>
                </Row>
            </div>
        )
    }

    componentWillMount() {
        const {lang, location} = this.props;
        let options = {
            duritionType: location.query.duritionType,
            period: location.query.period,
            displayType: location.query.displayType,
            reportIndexes: location.query.reportIndexes,
            directionSelected: location.query.directionSelected,
        };
        if (location.query.partId) {
            options.partId = location.query.partId;
        }
        if (location.query.regionId) {
            options.regionId = location.query.regionId;
        }
        if (location.query.timeFrom && location.query.timeTo) {
            options.timeFrom = location.query.timeFrom;
            options.timeTo = location.query.timeTo;
        }
        this.props.listCpPpReportReqeuest(options);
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