/**
 * Created by jianglei on 2016/4/27.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import HistogramChart from '../components/HistogramChart';

import * as histogramApi from '../apis/histogramApi';

import { Row, Col } from 'antd';

class HistogramPage extends Component {
    constructor() {
        super();
        this.state = {
            histogramData: null,
        };
    }

    render() {
        const { histogramData } = this.state;

        return (
            <div>
                <Row>
                    <Col span="24">
                        <HistogramChart chartData={histogramData} />
                    </Col>
                </Row>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedHistogramChartFlag = true;
        this.handleQueryHistogramData();
    }

    componentWillUnmount() {
        this.isMountedHistogramChartFlag = false;
    }

    handleQueryHistogramData() {
        const { location } = this.props;
        const { dimensionId, limit, codes, timeFrom, timeTo } = (location && location.query) || {};
        let options = {
            dimensionId: dimensionId,
            limit: limit,
            codes: codes,
            timeFrom: timeFrom,
            timeTo: timeTo,
        };
        histogramApi
            .getHistogramData(options)
            .then(({ response, body }) => {
                if (this.isMountedHistogramChartFlag) {
                    this.setState({
                        histogramData: body.histogram,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedHistogramChartFlag) {
                    this.props.setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: HistogramPage,
    stateProps: [],
    actionProps: ['setError'],
});
