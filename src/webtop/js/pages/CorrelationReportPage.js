/**
 * Created by jianglei on 2016/4/27.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import CorrelationArrangementGrid from '../components/CorrelationArrangementGrid';
import * as correlationApi from '../apis/correlationApi';

import { Row, Col } from 'antd';

class CorrelationPage extends Component {
    constructor() {
        super();
        this.state = {
            correlationArrangements: null,
        };
    }

    render() {
        const { lang } = this.props;
        return (
            <div>
                <Row>
                    <Col span="24">
                        <CorrelationArrangementGrid correlationArrangements={this.state.correlationArrangements} />
                    </Col>
                </Row>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        let options = this._handleQuery();
        correlationApi
            .getCorrelationData(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        correlationArrangements: body.correlationArrangements,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    _handleQuery() {
        const { location } = this.props;
        const { partId, limit, codes, measuredAtFrom, measuredAtTo, topN, greatThan, isPositive, name } = (location && location.query) || {};
        return {
            partId: partId,
            topN: topN,
            greatThan: greatThan,
            limit: limit,
            codes: codes,
            name: name,
            measuredAtFrom: measuredAtFrom,
            measuredAtTo: measuredAtTo,
            isPositive: isPositive,
        };
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationPage,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
