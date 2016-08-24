/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import CorrelationArrangementGrid from '../components/CorrelationArrangementGrid';
import * as correlationApi from '../apis/correlationApi';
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

class CorrelationPage extends Component {
    render() {
        const {lang} = this.props;
        return <div>
            <Row>
                <Col span="24">
                    <CorrelationArrangementGrid correlationArrangements={this.state.correlationArrangements}></CorrelationArrangementGrid>
                </Col>
            </Row>
        </div>
    }

    componentWillMount() {
        let options = this._handleQuery();
        let correlationData = correlationApi.getCorrelationData(options).then(({response, body}) => {
            this.setState({correlationArrangements: body.correlationArrangements});
        });
    }

    _handleQuery() {
        const {location}=this.props;
        let options = {
            partId: location.query.partId,
            limit: location.query.limit,
            codes: location.query.codes,
        };
        if (location.query.measuredAtFrom) {
            options.measuredAtFrom = location.query.measuredAtFrom;
        }
        if (location.query.measuredAtTo) {
            options.measuredAtTo = location.query.measuredAtTo;
        }
        if (location.query.topN) {
            options.topN = location.query.topN;
        }
        if (location.query.greatThan) {
            options.greatThan = location.query.greatThan;
        }
        options.isPositive = location.query.isPositive;
        if (location.query.name) {
            options.name = location.query.name;
        }
        return options;
    }

    constructor() {
        super();
        this.state = {
            partId: 0,
            measuredAtFrom: null,
            measuredAtTo: null,
            limit: 50,
            codes: '',
            correlationData: null,
            topNChecked: true,
            topN: 3,
            greatThan: 0.5,
            greatThanChecked: false,
            queryFormVisible: false,
            isPositive: false,
            name: null,
        };
    }
}

export
default
reduxUtility
    .connectComponent({
        component: CorrelationPage,
        stateProps: [
            'appState',
            'currentUser',
            'error',
            'groups',
            'lang',
            'models',
            'dimensions',
            'regions',
        ],
        actionProps: [
            'changeAppState',
            'clearError',
            'getModelDetailRequest',
        ]
    });
