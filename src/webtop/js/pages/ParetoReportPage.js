/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import ParetoChart from '../components/ParetoChart';
import * as ParetoApi from '../apis/paretoApi';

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
    Modal,
} from 'antd';

class ParetoPage extends Component {
    render() {
        const {lang, location} = this.props;
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px',
        };

        let paretoSetting = {
            sigmaLine: location.query.sigmaLine,
            sixSigmaLine: location.query.sixSigmaLine,
            cpLine: location.query.cpLine,
            cpkLine: location.query.cpkLine,
            displayline: location.query.displayline,
            specline: location.query.specline,
        };

        console.log(this.state.paretoData);
        return <div>
            <Row>
                <Col span="24">
                    <ParetoChart paretoData={this.state.paretoData} chartType={this.state.chartType}
                                 paretoSetting={paretoSetting} lang={lang}
                                 orderByDesc={this.state.orderByDesc}></ParetoChart>
                </Col>
            </Row>
        </div>
    }

    constructor() {
        super();
        this.state = {
            chartType: 'Average',
            visible: false,
            orderByDesc: true,
            measuredAtFrom: null,
            measuredAtTo: null,
            limit: 50,
            codes: '',
            paretoData: null,
        };
    }

    componentWillMount() {
        const {models, regions, appState, userSettings} = this.props;
        const {lang, location} = this.props;
        let options = {
            limit: location.query.limit,
            orderByDesc: location.query.orderByDesc,
            calcModel: location.query.calcModel
        };
        if (location.query.measuredAtFrom) {
            options.measuredAtFrom = location.query.measuredAtFrom.toDateString();
        }

        if (location.query.measuredAtTo) {
            options.measuredAtTo = location.query.measuredAtTo.toDateString();
        }

        if (location.query.modelId) {
            options.modelId = location.query.modelId;
        }

        if (location.query.modelId) {
            options.regionId = location.query.regionId;
        }

        options.sigmaLine = location.query.sigmaLine;
        options.sixSigmaLine = location.query.sixSigmaLine;
        options.cpLine = location.query.cpLine;
        options.cpkLine = location.query.cpkLine;
        options.displayline = location.query.displayline;
        let paretoData = ParetoApi.getParetoData(options).then(({response, body}) => {
            this.setState({paretoData: {paretoChartData: body.paretoChartData, totalCount: body.totalCount}});
        });
    }
}
module.exports = ParetoPage;