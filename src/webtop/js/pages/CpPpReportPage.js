/**
 * Created by jianglei on 2016/4/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {
    Row,
    Col,
    Collapse,
    Tree,
    Radio
} from 'antd';
import CpPpReportChart from '../components/CpPpReportChart';

const Panel = Collapse.Panel;
const RadioGroup = Radio.Group;
const TreeNode = Tree.TreeNode;

class CpPpPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            timeFrom: new Date('2015/8/7'),
            timeTo: new Date('2016/2/1'),
            periodType: 2,
            ranges: [],
            chartType: 'percentage',
            functionName: 'Cp',
            directionSelected: ['X','Y','Z'],
            isLabel: true,
            showType: 1,
            sixSigmaSpec: 1,
            sixSigmaReject: 1.33,
            showXAxis: true,
            chartsData: null,
            subChartsData: null,
        };
    }

    render() {
        const {currentUser, appState, lang, reportChartData} = this.props;
        const {isLabel,subChartsData,chartsData,chartType,showType,sixSigmaSpec,sixSigmaReject,
            showXAxis,functionName} = this.state;
        const chartSet = {
            isLabel: isLabel,
            showFormatter: chartType,
            showType,
            sixSigmaSpec,
            sixSigmaReject,
            showXAxis,
            reportStatType: functionName
        };
        return (
            <div >
                <Row>
                    <Col span="24">
                        <CpPpReportChart chartData={chartsData} subChartData={subChartsData} chartSet={chartSet} />
                    </Col>
                </Row>
            </div>
        )
    }

    componentWillMount() {
        const {lang, location} = this.props;
        const {partId,regionId} = this.props.params;
        let options = {
            functionName: location.query.functionName,
            periodType: location.query.periodType,
            ranges: location.query.ranges,
            dimensionCategories: location.query.dimensionCategories,
            timeFrom: location.query.timeFrom,
            timeTo: location.query.timeTo,
            chartType: location.query.chartType
        };
        if (partId) {
            options.partId = partId;
        }
        if (regionId) {
            options.regionId = regionId;
        }
        this.props.listCpPpReportReqeuest(options);
    }
}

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