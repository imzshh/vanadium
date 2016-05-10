/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import HistogramChart from '../components/HistogramChart';
import  QueryForm from  '../components/QueryForm';
import * as typeUtility from '../utilities/typeUtility';
import  FeatureTree from '../components/FeatureTree';
import * as histogramApi from  '../apis/histogramApi';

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
    message,
    Modal
} from 'antd';
const Panel = Collapse.Panel;

class HistogramPage extends Component {
    render() {
        const {lang}=this.prpos;
        return <div>
            <Row>
                <Col span="24">
                    <HistogramChart histogramData={this.state.histogramData} lang={lang}></HistogramChart>
                </Col>
            </Row>
        </div>
    }

    constructor() {
        super();
        this.state = {
            measuredAtFrom: null,
            measuredAtTo: null,
            limit: 50,
            codes: '',
            histogramData: null,
        };
    }

    handleQueryHistogramData() {
        const {location}=this.props;
        let options = {
            dimensionId: location.query.dimensionId,
            limit: location.query.limit,
            codes: location.query.codes
        };
        if (this.state.measuredAtFrom) {
            options.measuredAtFrom = location.query.measuredAtFrom;
        }

        if (this.state.measuredAtTo) {
            options.measuredAtTo = location.query.measuredAtTo;
        }
        let histogramData = histogramApi.getHistogramData(options).then(({response, body}) => {
            this.setState({histogramData: body.values});
        });
    }

    componentWillMount() {
        let histogramData = this.handleQueryHistogramData();
        this.setState({histogramData: histogramData});
    }
}

export default reduxUtility.connectComponent({
    component: HistogramPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'lang',
        'models',
        'features',
        'regions',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'getModelDetailRequest',
    ]
});
