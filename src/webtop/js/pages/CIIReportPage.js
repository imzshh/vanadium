/**
 * Created by jianglei on 2016/4/27.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import CiiChart from '../components/CiiChart';
import * as ciiApi from '../apis/ciiApi';
import ExportAction from '../actions/exportActions';

import { Row, Col } from 'antd';

class CIIReportPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            ciiData: null,
        };
    }

    render() {
        const { location } = this.props;
        const { targetLineValue } = (location && location.query) || {};
        const { ciiData } = this.state;

        return (
            <div>
                <Row>
                    <Col span="24">
                        <CiiChart chartData={ciiData} chartSet={{ targetLineValue: targetLineValue }} />
                    </Col>
                </Row>
            </div>
        );
    }

    handleExportPdf() {
        let options = this._handleQuery();
        ExportAction('ciiReport', options);
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { location } = this.props;
        const { period, partId, measuredAtFrom, measuredAtTo } = (location && location.query) || {};

        const options = {
            period,
            partId,
            measuredAtFrom,
            measuredAtTo,
        };
        this.ciiStatisticsDataRequest(options);
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    ciiStatisticsDataRequest(options) {
        ciiApi
            .getCiiReport(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        ciiData: body.ciiStatistics,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: CIIReportPage,
    stateProps: [],
    actionProps: ['setError'],
});
